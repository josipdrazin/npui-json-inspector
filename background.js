if (typeof chrome !== "undefined" && chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(function(err) { console.error(err); });
}

if (typeof browser !== "undefined" && browser.sidebarAction) {
  browser.action.onClicked.addListener(function() {
    browser.sidebarAction.toggle();
  });
}
