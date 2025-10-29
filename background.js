/**
 * Background Script for Side Panel
 * Opens side panel when extension icon is clicked
 */

// Open side panel when action icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Initialize default data on installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Airplane Mode Academy installed!');

    // Initialize storage on first install
    chrome.storage.local.get(null, (data) => {
      if (!data || Object.keys(data).length === 0) {
        const defaultData = {
          profile: {
            currentLevel: 'beginner',
            totalActivities: 0,
            averageScore: 0,
            streak: 0,
            lastActivityDate: null,
            joinDate: new Date().toISOString()
          },
          performance: {
            consecutiveHighScores: 0,
            consecutiveLowScores: 0,
            recentScores: []
          },
          activityHistory: [],
          badges: [],
          settings: {
            soundEnabled: true,
            autoLevelUp: true
          }
        };

        chrome.storage.local.set(defaultData);
      }
    });
  } else if (details.reason === 'update') {
    console.log('Airplane Mode Academy updated!');
  }
});
