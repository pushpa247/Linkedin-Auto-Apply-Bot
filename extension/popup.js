document.addEventListener("DOMContentLoaded", async () => {
  const appliedTodayEl = document.getElementById("appliedToday");
  const totalAppliedEl = document.getElementById("totalApplied");
  const startBtn = document.getElementById("startBtn");
  const stopBtn = document.getElementById("stopBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const configureBtn = document.getElementById("configureBtn");
  const dashboardBtn = document.getElementById("dashboardBtn");
  const statusIndicator = document.getElementById("statusIndicator");
  const statusText = document.getElementById("statusText");
  const settingsDisplay = document.getElementById("settingsDisplay");

  // Load stats from Chrome storage
  async function loadStats() {
    try {
      const data = await chrome.storage.local.get('stats');
      const stats = data.stats || { appliedJobs: [] };
      const jobs = stats.appliedJobs || [];

      // Calculate today's count
      const today = new Date().toDateString();
      const todayCount = jobs.filter(job => new Date(job.date).toDateString() === today).length;

      appliedTodayEl.textContent = todayCount;
      totalAppliedEl.textContent = jobs.length;
    } catch (err) {
      console.error("Failed to load stats", err);
    }
  }

  // Load current settings
  async function loadSettings() {
    try {
      const data = await chrome.storage.local.get('filters');
      const filters = data.filters || {};
      
      if (Object.keys(filters).length > 0) {
        settingsDisplay.innerHTML = `
          <p><strong>Keywords:</strong> ${filters.keywords || 'Any'}</p>
          <p><strong>Location:</strong> ${filters.location || 'Any'}</p>
          <p><strong>Max Applications:</strong> ${filters.maxApplications || 10}</p>
          <p><strong>Delay:</strong> ${filters.delayBetweenApplications || 5}s</p>
        `;
      } else {
        settingsDisplay.innerHTML = '<p>Click "Configure Filters" to set up</p>';
      }
    } catch (err) {
      console.error("Failed to load settings", err);
    }
  }

  // Update status UI
  async function updateStatus() {
    try {
      const data = await chrome.storage.local.get(['isRunning', 'isPaused']);
      const isRunning = data.isRunning || false;
      const isPaused = data.isPaused || false;

      if (isRunning && !isPaused) {
        statusIndicator.className = 'status-indicator';
        statusText.textContent = 'Running';
        startBtn.disabled = true;
        stopBtn.disabled = false;
        pauseBtn.disabled = false;
        pauseBtn.textContent = 'Pause';
      } else if (isPaused && isRunning) {
        statusIndicator.className = 'status-indicator paused';
        statusText.textContent = 'Paused';
        startBtn.disabled = true;
        stopBtn.disabled = false;
        pauseBtn.disabled = false;
        pauseBtn.textContent = 'Resume';
      } else {
        statusIndicator.className = 'status-indicator stopped';
        statusText.textContent = 'Ready';
        startBtn.disabled = false;
        stopBtn.disabled = true;
        pauseBtn.disabled = true;
        pauseBtn.textContent = 'Pause';
      }
    } catch (err) {
      console.error("Failed to update status", err);
    }
  }

  // Send message to content script
  async function sendMessageToContentScript(action) {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.url || !tab.url.includes('linkedin.com')) {
        alert('Please navigate to LinkedIn first (https://www.linkedin.com/jobs)');
        return false;
      }
      
      try {
        await chrome.tabs.sendMessage(tab.id, { action });
        return true;
      } catch (err) {
        // Content script not loaded - user needs to refresh the page
        // This is expected if they just navigated to LinkedIn
        if (err.message && err.message.includes('Receiving end does not exist')) {
          alert('Please refresh the LinkedIn page and try again. The extension needs to load on the page first.');
        } else {
          console.error("Failed to send message to content script", err);
          alert('Error: Please refresh the LinkedIn page and try again');
        }
        return false;
      }
    } catch (err) {
      console.error("Failed to query tabs", err);
      return false;
    }
  }

  // Start auto apply
  startBtn.addEventListener("click", async () => {
    const success = await sendMessageToContentScript('start');
    if (success) {
      await chrome.storage.local.set({ isRunning: true, isPaused: false });
      await updateStatus();
    }
  });

  // Stop auto apply
  stopBtn.addEventListener("click", async () => {
    const success = await sendMessageToContentScript('stop');
    if (success) {
      await chrome.storage.local.set({ isRunning: false, isPaused: false });
      await updateStatus();
      await loadStats();
    }
  });

  // Pause/Resume auto apply
  pauseBtn.addEventListener("click", async () => {
    const data = await chrome.storage.local.get(['isRunning', 'isPaused']);
    const isRunning = data.isRunning || false;
    const isPaused = data.isPaused || false;
    
    if (!isRunning) return;
    
    if (isPaused) {
      // Resume
      const success = await sendMessageToContentScript('resume');
      if (success) {
        await chrome.storage.local.set({ isPaused: false });
        await updateStatus();
      }
    } else {
      // Pause
      const success = await sendMessageToContentScript('pause');
      if (success) {
        await chrome.storage.local.set({ isPaused: true });
        await updateStatus();
      }
    }
  });

  // Configure filters
  configureBtn.addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  // View dashboard
  dashboardBtn.addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  // Initial load
  await loadStats();
  await loadSettings();
  await updateStatus();

  // Refresh stats periodically
  setInterval(loadStats, 2000);
});
