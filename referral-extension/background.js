// Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
    console.log("ReferrAI Chrome Extension Installed.");
    // Set default base URL if none exists
    chrome.storage.sync.get(["BASE_URL"], (result) => {
        if (!result.BASE_URL) {
            chrome.storage.sync.set({ BASE_URL: "http://localhost:8000" });
        }
    });
});
