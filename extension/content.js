// Content script for LinkedIn automation
let isRunning = false;
let isPaused = false;
let appliedCount = 0;
let filters = null;

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'start') {
    startAutoApply();
    sendResponse({ status: 'started' });
  } else if (message.action === 'stop') {
    stopAutoApply();
    sendResponse({ status: 'stopped' });
  } else if (message.action === 'pause') {
    isPaused = true;
    sendResponse({ status: 'paused' });
  } else if (message.action === 'resume') {
    isPaused = false;
    sendResponse({ status: 'resumed' });
  }
  return true;
});

// Initialize - load state and filters
async function init() {
  const state = await chrome.storage.local.get(['isRunning', 'isPaused', 'filters']);
  isRunning = state.isRunning || false;
  isPaused = state.isPaused || false;
  filters = state.filters || null;

  if (isRunning && !isPaused) {
    startAutoApply();
  }
}

async function startAutoApply() {
  isRunning = true;
  isPaused = false;
  
  // Save state
  await chrome.storage.local.set({ isRunning: true, isPaused: false });
  
  // Load filters
  const data = await chrome.storage.local.get('filters');
  filters = data.filters || {
    keywords: '',
    location: '',
    jobType: '',
    experienceLevel: '',
    maxApplications: 10,
    delayBetweenApplications: 5
  };

  appliedCount = 0;
  applyToJobs();
}

async function stopAutoApply() {
  isRunning = false;
  isPaused = false;
  await chrome.storage.local.set({ isRunning: false, isPaused: false });
}

async function applyToJobs() {
  while (isRunning && appliedCount < (filters.maxApplications || 10)) {
    if (isPaused) {
      await sleep(1000);
      continue;
    }

    try {
      // Check if we're on a LinkedIn jobs page
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/jobs') && !currentPath.includes('/job/')) {
        console.log('Not on LinkedIn jobs page. Waiting...');
        await sleep(5000);
        continue;
      }

      // Wait for page to load - use more flexible selector
      const jobsContainer = await waitForElement('.jobs-search-results-list, .scaffold-layout__list-container, [data-job-id]', 5000).catch(() => null);
      
      if (!jobsContainer) {
        console.log('Jobs container not found. Page may still be loading or structure changed.');
        await sleep(3000);
        continue;
      }
      
      // Get all job cards
      const jobCards = document.querySelectorAll('.job-card-container, .jobs-search-results__list-item');
      
      if (jobCards.length === 0) {
        console.log('No job cards found. Scrolling to load more...');
        window.scrollTo(0, document.body.scrollHeight);
        await sleep(3000);
        continue;
      }

      let applied = false;
      
      // Try to find and apply to jobs
      for (const card of Array.from(jobCards)) {
        if (!isRunning || isPaused) break;
        
        try {
          // Scroll card into view
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          await sleep(1000);
          
          // Click on the job card to open details
          card.click();
          await sleep(2000);
          
          // Check if Easy Apply button exists
          const easyApplyButton = await waitForElement(
            'button[data-control-name="jobdetails_topcard_inapply"], button.jobs-apply-button, button[aria-label*="Easy Apply"], button[aria-label*="Apply"]',
            3000
          ).catch(() => null);
          
          if (easyApplyButton) {
            easyApplyButton.click();
            await sleep(2000);
            
            // Handle application form
            const submitted = await handleApplicationForm();
            
            if (submitted) {
              applied = true;
              appliedCount++;
              
              // Save applied job
              const jobTitle = document.querySelector('.jobs-details-top-card__job-title, h1')?.textContent?.trim() || 'Unknown';
              const companyName = document.querySelector('.jobs-details-top-card__company-name a, .jobs-details-top-card__company-name')?.textContent?.trim() || 'Unknown';
              const jobUrl = window.location.href;
              
              await saveAppliedJob({
                title: jobTitle,
                company: companyName,
                url: jobUrl,
                date: new Date().toISOString()
              });
              
              console.log(`Applied to: ${jobTitle} at ${companyName}`);
            }
            
            // Close modal if still open
            const closeButton = document.querySelector('button[aria-label="Dismiss"], button[data-control-name="overlay_close_converted_apply"]');
            if (closeButton) {
              closeButton.click();
              await sleep(1000);
            }
          }
          
          // Wait before next application
          if (applied) {
            await sleep((filters.delayBetweenApplications || 5) * 1000);
          }
          
        } catch (error) {
          console.error('Error processing job card:', error);
          continue;
        }
      }
      
      // Scroll down to load more jobs
      if (!applied) {
        window.scrollTo(0, document.body.scrollHeight);
        await sleep(3000);
      }
      
    } catch (error) {
      // Silently handle expected errors (element not found)
      const errorMsg = error?.message || error?.toString() || '';
      const isExpectedError = errorMsg.includes('not found within') || 
                              (errorMsg.includes('Element') && errorMsg.includes('not found'));
      
      if (!isExpectedError) {
        // Only log unexpected errors
        console.error('Unexpected error in applyToJobs:', error);
      } else {
        // Expected error - just wait and continue (don't log)
        // The element might not be found if page structure changed or page is still loading
      }
      await sleep(5000);
    }
  }
  
  if (appliedCount >= (filters.maxApplications || 10)) {
    console.log('Reached maximum applications limit');
    await stopAutoApply();
  }
  
  if (!isRunning) {
    console.log('Auto-apply stopped');
  }
}

async function handleApplicationForm() {
  try {
    // Wait for modal to appear
    await sleep(2000);
    
    // Check if form has required fields that need input
    // For now, try to submit if there's a submit button
    const submitButton = await waitForElement(
      'button[aria-label*="Submit"], button[data-control-name="submit_unify"], button.jobs-s-apply__application-button',
      3000
    ).catch(() => null);
    
    if (submitButton && !submitButton.disabled) {
      // Check for required fields
      const requiredFields = document.querySelectorAll('input[required], textarea[required], select[required]');
      let hasEmptyRequired = false;
      
      for (const field of Array.from(requiredFields)) {
        if (!field.value || field.value.trim() === '') {
          hasEmptyRequired = true;
          break;
        }
      }
      
      // Only submit if no required fields are empty
      if (!hasEmptyRequired) {
        submitButton.click();
        await sleep(2000);
        
        // Check for success message or next step
        const successIndicator = document.querySelector('.artdeco-inline-feedback, .jobs-s-apply__application-feedback');
        return true;
      }
    }
    
    return false;
  } catch (error) {
    console.error('Error handling application form:', error);
    return false;
  }
}

async function saveAppliedJob(jobData) {
  const data = await chrome.storage.local.get('stats');
  const stats = data.stats || { appliedJobs: [] };
  
  stats.appliedJobs = stats.appliedJobs || [];
  stats.appliedJobs.push(jobData);
  
  await chrome.storage.local.set({ stats });
  
  // Notify background/popup of update
  chrome.runtime.sendMessage({ action: 'jobApplied', job: jobData });
}

// Utility functions
function waitForElement(selector, timeout = 5000) {
  return new Promise((resolve, reject) => {
    // Try multiple selectors if selector contains commas (multiple selectors)
    const selectors = selector.includes(',') ? selector.split(',').map(s => s.trim()) : [selector];
    
    // Check if any selector matches immediately
    for (const sel of selectors) {
      const element = document.querySelector(sel);
      if (element) {
        resolve(element);
        return;
      }
    }
    
    // If not found, observe for changes
    const observer = new MutationObserver((mutations, obs) => {
      for (const sel of selectors) {
        const element = document.querySelector(sel);
        if (element) {
          obs.disconnect();
          resolve(element);
          return;
        }
      }
    });
    
    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    } else {
      // Document body not ready, wait a bit
      setTimeout(() => {
        if (document.body) {
          observer.observe(document.body, {
            childList: true,
            subtree: true
          });
        } else {
          observer.disconnect();
          reject(new Error(`Element ${selector} not found - document.body not available`));
        }
      }, 100);
    }
    
    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element ${selector} not found within ${timeout}ms`));
    }, timeout);
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Initialize when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

