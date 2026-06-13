# Chrome Web Store Submission Guide

## Before Uploading

- Confirm `manifest.json` uses Manifest V3.
- Confirm the extension has a 128x128 PNG icon in the package.
- Test the extension from `chrome://extensions` with **Load unpacked**.
- Create screenshots for the store listing.
- Write a short privacy explanation. This extension reads tab titles and URLs locally so it can organize them, and it does not send data to a server.

## Upload Steps

1. Go to the Chrome Web Store Developer Dashboard.
2. Sign in with the Google account you want to own the extension.
3. Pay the one-time developer registration fee if your account is new.
4. Click **Add new item**.
5. Upload the zip file from `dist/`.
6. Complete the package, store listing, privacy, distribution, and test instruction tabs.
7. Submit for review.

## Suggested Listing Draft

Name: `Tab Organizer`

Short description:

```text
Organize open Chrome tabs by website, search them quickly, and group busy windows.
```

Detailed description:

```text
Tab Organizer helps clean up crowded browser sessions. Open the popup to see tabs grouped by website, search by title or domain, jump directly to a tab, group the current window by site, sort tabs, or copy a Markdown list of the visible session.

The extension runs locally in Chrome. It does not create an account, collect analytics, or send your tab data to a remote server.
```

Single purpose:

```text
Help users organize and navigate their open Chrome tabs.
```

Permission justification:

```text
The tabs permission is required to read tab titles, URLs, favicons, window IDs, and tab IDs so the extension can display and focus open tabs. The tabGroups permission is required to create and name Chrome tab groups when the user clicks Group by site.
```

## Privacy Practices Draft

Data usage:

```text
Tab titles and URLs are processed locally in the browser to display and organize open tabs. This data is not sold, transferred, stored on external servers, or used for advertising.
```

Remote code:

```text
No remote code is used. All HTML, CSS, JavaScript, and icons are packaged with the extension.
```

## Release Checklist

- Bump the version in `manifest.json`.
- Zip only the extension files, not `.git`, docs-only drafts, or old zips.
- Re-test by loading the exact zip contents unpacked in a temporary folder.
- Keep screenshots and listing text aligned with the actual feature set.
