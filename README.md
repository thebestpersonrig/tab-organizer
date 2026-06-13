# Tab Organizer

A small Chrome extension that helps clean up busy browser sessions. It shows open tabs in smart groups, searches across titles and URLs, focuses clicked tabs, creates named Chrome tab groups, sorts the current window, closes duplicate URLs, pins or mutes individual tabs, and copies a Markdown list of visible tabs.

## Local Install

1. Open Chrome and go to `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder: `C:\Users\Aarush\chrome-extensions\tab-organizer`.
5. Pin **Tab Organizer** from the Chrome toolbar.

## Current Features

- Lists all open tabs across all Chrome windows.
- Switches between all tabs and the current window.
- Groups tabs into friendly categories like Code & Projects, Docs & Learning, Messages & Mail, Design & Creative, and Media & Watch.
- Searches by page title, website, or URL.
- Opens/focuses a tab when clicked.
- Creates named Chrome tab groups from smart categories in the current window.
- Sorts unpinned tabs in the current window by website and title.
- Closes duplicate URLs while keeping the first matching tab.
- Pins, unpins, mutes, unmutes, and closes individual tabs.
- Copies a Markdown list of the visible tabs.

## Development

This is a plain Manifest V3 extension. There is no build step yet.

Important files:

- `manifest.json`: Chrome extension metadata and permissions.
- `popup.html`: Popup markup.
- `popup.css`: Popup styling.
- `popup.js`: Chrome tabs logic.

After changing files, go to `chrome://extensions` and click the refresh icon on the extension card.

## Package For Upload

Run this from PowerShell:

```powershell
.\scripts\package.ps1
```

Upload the generated zip file in the Chrome Web Store Developer Dashboard.
