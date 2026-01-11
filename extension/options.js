// Options page script
document.addEventListener('DOMContentLoaded', async () => {
  // Tab navigation
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      
      navBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(t => t.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(`${targetTab}Tab`).classList.add('active');
      
      if (targetTab === 'dashboard') {
        loadDashboard();
      }
    });
  });

  // Load saved filters
  const savedFilters = await chrome.storage.local.get('filters');
  if (savedFilters.filters) {
    const filters = savedFilters.filters;
    document.getElementById('keywords').value = filters.keywords || '';
    document.getElementById('location').value = filters.location || '';
    document.getElementById('jobType').value = filters.jobType || '';
    document.getElementById('experienceLevel').value = filters.experienceLevel || '';
    document.getElementById('maxApplications').value = filters.maxApplications || 10;
    document.getElementById('delayBetweenApplications').value = filters.delayBetweenApplications || 5;
  }

  // Form submission
  document.getElementById('filtersForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const filters = {
      keywords: document.getElementById('keywords').value.trim(),
      location: document.getElementById('location').value.trim(),
      jobType: document.getElementById('jobType').value,
      experienceLevel: document.getElementById('experienceLevel').value,
      maxApplications: parseInt(document.getElementById('maxApplications').value) || 10,
      delayBetweenApplications: parseInt(document.getElementById('delayBetweenApplications').value) || 5
    };

    await chrome.storage.local.set({ filters });
    
    alert('Filters saved successfully!');
  });

  // Reset filters
  document.getElementById('resetFilters').addEventListener('click', () => {
    document.getElementById('filtersForm').reset();
    chrome.storage.local.remove('filters');
    alert('Filters reset!');
  });

  // Dashboard actions
  document.getElementById('exportBtn').addEventListener('click', exportData);
  document.getElementById('clearBtn').addEventListener('click', clearData);

  // Helper function to escape HTML
  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  async function loadDashboard() {
    const data = await chrome.storage.local.get('stats');
    const stats = data.stats || { appliedJobs: [] };
    const jobs = stats.appliedJobs || [];

    // Update stats
    const today = new Date().toDateString();
    const todayCount = jobs.filter(job => new Date(job.date).toDateString() === today).length;
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekCount = jobs.filter(job => new Date(job.date) >= weekAgo).length;

    document.getElementById('totalStat').textContent = jobs.length;
    document.getElementById('todayStat').textContent = todayCount;
    document.getElementById('weekStat').textContent = weekCount;
    document.getElementById('successStat').textContent = '100%'; // Can be enhanced with actual success tracking

    // Display jobs
    const jobsList = document.getElementById('jobsList');
    if (jobs.length === 0) {
      jobsList.innerHTML = '<p class="empty-state">No applications yet. Start auto-applying to see your jobs here!</p>';
    } else {
      jobsList.innerHTML = jobs
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .map(job => {
          const title = escapeHtml(job.title || 'Job Application');
          const company = escapeHtml(job.company || 'Unknown Company');
          const date = new Date(job.date).toLocaleString();
          const url = job.url ? escapeHtml(job.url) : '#';
          
          return `
            <div class="job-item">
              <div class="job-title">${title}</div>
              <div class="job-company">${company}</div>
              <div class="job-date">Applied: ${date}</div>
              ${job.url ? `<div class="job-url"><a href="${url}" target="_blank" rel="noopener noreferrer">View Job →</a></div>` : ''}
            </div>
          `;
        }).join('');
    }
  }

  async function exportData() {
    const data = await chrome.storage.local.get('stats');
    const stats = data.stats || { appliedJobs: [] };
    
    const blob = new Blob([JSON.stringify(stats, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `linkedin-applications-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function clearData() {
    if (confirm('Are you sure you want to clear all application data? This cannot be undone.')) {
      await chrome.storage.local.set({ stats: { appliedJobs: [] } });
      loadDashboard();
      alert('All data cleared!');
    }
  }
});

