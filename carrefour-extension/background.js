// Background script for Carrefour Data Scraper
chrome.runtime.onInstalled.addListener(() => {
  console.log('🚀 Carrefour Data Scraper extension installed');
});

// Handle messages from popup or content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Background script received message:', request);

  if (request.action === 'test') {
    sendResponse({ success: true, message: 'Background script is working' });
  }

  return true; // Keep message channel open for async response
});
