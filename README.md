# Tab Organizer

A small Chrome extension that helps clean up busy browser sessions. The first version shows every open tab grouped by website, lets you search, focuses a clicked tab, groups the current window by site, sorts the current window, and copies a Markdown list of visible tabs.

## Local Install

1. Open Chrome and go to `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder: `C:\Users\Aarush\chrome-extensions\tab-organizer`.
5. Pin **Tab Organizer** from the Chrome toolbar.

## Current Features

- Lists all open tabs across all Chrome windows.
- Groups tabs visually by domain.
- Searches by page title or website.
- Opens/focuses a tab when clicked.
- Groups duplicate-site tabs in the current window with Chrome tab groups.
- Sorts unpinned tabs in the current window by website and title.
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
