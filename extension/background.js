// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('LinkedIn Auto-Apply Bot installed');
  
  // Initialize default storage
  chrome.storage.local.get(['filters', 'stats'], (data) => {
    if (!data.filters) {
      chrome.storage.local.set({
        filters: {
          keywords: '',
          location: '',
          jobType: '',
          experienceLevel: '',
          maxApplications: 10,
          delayBetweenApplications: 5
        }
      });
    }
    
    if (!data.stats) {
      chrome.storage.local.set({
        stats: {
          appliedJobs: []
        }
      });
    }
  });
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'jobApplied') {
    // Job was applied, storage already updated by content script
    console.log('Job applied:', message.job);
  }
  return true;
});

// Note: Extension icon click opens popup (configured in manifest.json)
// chrome.action.onClicked is not used when popup is defined

