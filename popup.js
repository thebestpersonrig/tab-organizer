const chromeApi = globalThis.chrome;
const hasChromeTabs = Boolean(chromeApi?.tabs?.query);

const state = {
  tabs: [],
  query: "",
  view: "all",
  currentWindowId: null,
  allExpanded: false
};

const GROUP_RULES = [
  {
    id: "ai-search",
    title: "AI & Search",
    short: "A",
    color: "cyan",
    hosts: ["google.com", "bing.com", "duckduckgo.com", "perplexity.ai", "chatgpt.com", "claude.ai", "gemini.google.com", "copilot.microsoft.com"],
    terms: ["search", "chatgpt", "claude", "gemini", "perplexity", "copilot", "prompt"]
  },
  {
    id: "messages",
    title: "Messages & Mail",
    short: "M",
    color: "green",
    hosts: ["mail.google.com", "gmail.com", "outlook.live.com", "outlook.office.com", "slack.com", "discord.com", "web.whatsapp.com", "telegram.org", "teams.microsoft.com"],
    terms: ["inbox", "mail", "gmail", "slack", "discord", "whatsapp", "telegram", "message", "chat"]
  },
  {
    id: "code",
    title: "Code & Projects",
    short: "C",
    color: "blue",
    hosts: ["github.com", "gitlab.com", "bitbucket.org", "linear.app", "jira.com", "atlassian.net", "vercel.com", "netlify.app", "npmjs.com", "codepen.io", "codesandbox.io"],
    terms: ["github", "pull request", "issue", "repository", "repo", "deploy", "build", "project board", "npm", "api reference"]
  },
  {
    id: "docs",
    title: "Docs & Learning",
    short: "D",
    color: "cyan",
    hosts: ["developer.chrome.com", "developer.mozilla.org", "stackoverflow.com", "docs.google.com", "wikipedia.org", "medium.com", "dev.to", "coursera.org", "udemy.com", "khanacademy.org"],
    terms: ["docs", "documentation", "tutorial", "guide", "manifest", "stackoverflow", "learn", "course", "lesson"]
  },
  {
    id: "work",
    title: "Work & Office",
    short: "O",
    color: "grey",
    hosts: ["docs.google.com", "drive.google.com", "calendar.google.com", "meet.google.com", "notion.so", "airtable.com", "trello.com", "asana.com", "monday.com", "office.com", "sharepoint.com"],
    terms: ["document", "spreadsheet", "calendar", "meeting", "workspace", "notion", "task", "kanban", "roadmap"]
  },
  {
    id: "design",
    title: "Design & Creative",
    short: "D",
    color: "purple",
    hosts: ["figma.com", "dribbble.com", "behance.net", "canva.com", "adobe.com", "unsplash.com", "pinterest.com"],
    terms: ["design", "figma", "mockup", "inspiration", "brand", "palette", "creative", "wireframe", "prototype"]
  },
  {
    id: "media",
    title: "Media & Watch",
    short: "W",
    color: "red",
    hosts: ["youtube.com", "youtu.be", "netflix.com", "spotify.com", "soundcloud.com", "twitch.tv", "hotstar.com", "primevideo.com", "open.spotify.com"],
    terms: ["youtube", "watch", "music", "video", "stream", "playlist", "podcast", "episode"]
  },
  {
    id: "shopping",
    title: "Shopping & Orders",
    short: "S",
    color: "orange",
    hosts: ["amazon.", "flipkart.", "ebay.", "etsy.com", "shopify.com", "myntra.com", "ajio.com"],
    terms: ["cart", "checkout", "order", "shopping", "wishlist", "delivery", "tracking"]
  },
  {
    id: "social",
    title: "Social",
    short: "S",
    color: "pink",
    hosts: ["x.com", "twitter.com", "instagram.com", "reddit.com", "linkedin.com", "facebook.com", "threads.net", "bsky.app"],
    terms: ["feed", "social", "profile", "post", "reddit", "linkedin", "thread"]
  },
  {
    id: "finance",
    title: "Finance & Admin",
    short: "F",
    color: "yellow",
    hosts: ["bank", "paypal.com", "stripe.com", "razorpay.com", "zerodha.com", "groww.in"],
    terms: ["invoice", "payment", "billing", "bank", "tax", "portfolio", "finance"]
  },
  {
    id: "news",
    title: "News & Reading",
    short: "N",
    color: "orange",
    hosts: ["news.google.com", "bbc.com", "cnn.com", "nytimes.com", "theguardian.com", "reuters.com", "thehindu.com", "indianexpress.com"],
    terms: ["news", "article", "headline", "breaking", "newsletter"]
  },
  {
    id: "travel",
    title: "Travel & Places",
    short: "T",
    color: "green",
    hosts: ["maps.google.com", "booking.com", "airbnb.com", "makemytrip.com", "goibibo.com", "uber.com"],
    terms: ["map", "flight", "hotel", "booking", "trip", "travel", "directions"]
  }
];

const DEFAULT_GROUP = {
  id: "general",
  title: "General Tabs",
  short: "G",
  color: "grey"
};

const SITE_LABELS = [
  ["mail.google.com", "Gmail"],
  ["github.com", "GitHub"],
  ["google.com", "Google"],
  ["chatgpt.com", "ChatGPT"],
  ["claude.ai", "Claude"],
  ["perplexity.ai", "Perplexity"],
  ["developer.chrome.com", "Chrome Dev"],
  ["developer.mozilla.org", "MDN"],
  ["stackoverflow.com", "Stack Overflow"],
  ["youtube.com", "YouTube"],
  ["dribbble.com", "Dribbble"],
  ["figma.com", "Figma"],
  ["amazon.", "Amazon"],
  ["stripe.com", "Stripe"],
  ["docs.google.com", "Google Docs"],
  ["drive.google.com", "Google Drive"],
  ["calendar.google.com", "Google Calendar"],
  ["notion.so", "Notion"],
  ["reddit.com", "Reddit"],
  ["linkedin.com", "LinkedIn"],
  ["x.com", "X"],
  ["twitter.com", "Twitter"],
  ["instagram.com", "Instagram"]
];

const elements = {
  tabCount: document.querySelector("#tabCount"),
  windowCount: document.querySelector("#windowCount"),
  siteCount: document.querySelector("#siteCount"),
  duplicateCount: document.querySelector("#duplicateCount"),
  searchInput: document.querySelector("#searchInput"),
  clearSearchButton: document.querySelector("#clearSearchButton"),
  tabList: document.querySelector("#tabList"),
  statusMessage: document.querySelector("#statusMessage"),
  visibleSummary: document.querySelector("#visibleSummary"),
  insightStrip: document.querySelector("#insightStrip"),
  refreshButton: document.querySelector("#refreshButton"),
  groupButton: document.querySelector("#groupButton"),
  sortButton: document.querySelector("#sortButton"),
  dedupeButton: document.querySelector("#dedupeButton"),
  copyButton: document.querySelector("#copyButton"),
  expandButton: document.querySelector("#expandButton"),
  allTabsButton: document.querySelector("#allTabsButton"),
  currentWindowButton: document.querySelector("#currentWindowButton"),
  siteTemplate: document.querySelector("#siteTemplate"),
  tabTemplate: document.querySelector("#tabTemplate")
};

async function loadTabs() {
  setStatus("Loading tabs...");

  if (!hasChromeTabs) {
    state.currentWindowId = 1;
    state.tabs = getDemoTabs();
    render();
    setStatus("Preview mode. Load unpacked in Chrome to organize real tabs.");
    return;
  }

  const currentWindow = await chromeApi.windows.getCurrent();
  state.currentWindowId = currentWindow.id;
  state.tabs = await chromeApi.tabs.query({});
  render();
  setStatus("Ready.", "success");
}

function getDemoTabs() {
  return [
    makeDemoTab(1, 1, "Inbox - Gmail", "https://mail.google.com/mail/u/0/#inbox", true),
    makeDemoTab(2, 1, "Pull requests - GitHub", "https://github.com/pulls"),
    makeDemoTab(3, 1, "Chrome Extensions Docs", "https://developer.chrome.com/docs/extensions/"),
    makeDemoTab(4, 1, "Manifest V3", "https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3"),
    makeDemoTab(5, 1, "Project board", "https://github.com/Aarush/tab-organizer/projects"),
    makeDemoTab(6, 2, "YouTube", "https://www.youtube.com/", false, true),
    makeDemoTab(7, 2, "Design inspiration", "https://dribbble.com/search/dashboard"),
    makeDemoTab(8, 2, "Manifest V3", "https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3"),
    makeDemoTab(9, 2, "Amazon cart", "https://www.amazon.in/gp/cart/view.html"),
    makeDemoTab(10, 2, "Invoice dashboard", "https://dashboard.stripe.com/invoices")
  ];
}

function makeDemoTab(id, windowId, title, url, pinned = false, audible = false) {
  return {
    id,
    windowId,
    title,
    url,
    pinned,
    audible,
    mutedInfo: { muted: false },
    favIconUrl: "icons/icon16.png"
  };
}

function getSiteName(tab) {
  if (!tab.url) {
    return "Unknown";
  }

  try {
    const url = new URL(tab.url);
    if (url.protocol === "chrome:" || url.protocol === "chrome-extension:") {
      return "Chrome pages";
    }

    if (url.protocol === "file:") {
      return "Local files";
    }

    return url.hostname.replace(/^www\./, "") || "Unknown";
  } catch {
    return "Unknown";
  }
}

function getPrettyUrl(tab) {
  if (!tab.url) {
    return "No URL";
  }

  try {
    const url = new URL(tab.url);
    return `${url.hostname.replace(/^www\./, "")}${url.pathname === "/" ? "" : url.pathname}`;
  } catch {
    return tab.url;
  }
}

function getScopedTabs() {
  if (state.view === "current") {
    return state.tabs.filter((tab) => tab.windowId === state.currentWindowId);
  }

  return state.tabs;
}

function getVisibleTabs() {
  const query = state.query.trim().toLowerCase();
  const scopedTabs = getScopedTabs();

  if (!query) {
    return scopedTabs;
  }

  return scopedTabs.filter((tab) => {
    const title = tab.title?.toLowerCase() || "";
    const site = getSiteName(tab).toLowerCase();
    const url = tab.url?.toLowerCase() || "";
    return title.includes(query) || site.includes(query) || url.includes(query);
  });
}

function getDuplicateTabs(tabs = state.tabs) {
  const seen = new Map();
  const duplicates = [];

  for (const tab of tabs) {
    if (!tab.url || tab.pinned) {
      continue;
    }

    if (seen.has(tab.url)) {
      duplicates.push(tab);
    } else {
      seen.set(tab.url, tab);
    }
  }

  return duplicates;
}

function getTabGroupProfile(tab) {
  const site = getSiteName(tab).toLowerCase();
  const title = tab.title?.toLowerCase() || "";
  const url = tab.url?.toLowerCase() || "";
  const haystack = `${site} ${title} ${url}`;
  const rule = GROUP_RULES.find((candidate) => {
    const hostMatch = candidate.hosts.some((host) => site.includes(host));
    const termMatch = candidate.terms.some((term) => haystack.includes(term));
    return hostMatch || termMatch;
  });

  return rule || DEFAULT_GROUP;
}

function groupTabsSmart(tabs) {
  const groups = new Map();

  for (const tab of tabs) {
    const profile = getTabGroupProfile(tab);
    if (!groups.has(profile.id)) {
      groups.set(profile.id, {
        ...profile,
        tabs: []
      });
    }
    groups.get(profile.id).tabs.push(tab);
  }

  return [...groups.values()]
    .map((group) => ({
      ...group,
      displayName: getSmartGroupName(group),
      tabs: group.tabs.sort(compareTabs)
    }))
    .sort((a, b) => b.tabs.length - a.tabs.length || a.displayName.localeCompare(b.displayName));
}

function getSmartGroupName(group) {
  if (group.id !== DEFAULT_GROUP.id) {
    return group.title;
  }

  const siteCounts = countSites(group.tabs);
  const topSites = [...siteCounts.entries()].sort((a, b) => b[1] - a[1]);
  if (topSites.length === 1) {
    return `${formatSiteLabel(topSites[0][0])} Tabs`;
  }

  return DEFAULT_GROUP.title;
}

function countSites(tabs) {
  const sites = new Map();
  for (const tab of tabs) {
    const site = getSiteName(tab);
    sites.set(site, (sites.get(site) || 0) + 1);
  }
  return sites;
}

function formatSiteLabel(site) {
  const lowerSite = site.toLowerCase();
  const label = SITE_LABELS.find(([match]) => lowerSite.includes(match));
  if (label) {
    return label[1];
  }

  const parts = lowerSite
    .replace(/^www\./, "")
    .split(".")
    .filter(Boolean)
    .filter((part) => !["com", "org", "net", "io", "app", "dev", "in", "co"].includes(part));

  return (parts.length ? parts : [site])
    .slice(-2)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " "))
    .join(" ");
}

function compareTabs(a, b) {
  if (a.pinned !== b.pinned) {
    return a.pinned ? -1 : 1;
  }

  const groupComparison = getTabGroupProfile(a).title.localeCompare(getTabGroupProfile(b).title);
  if (groupComparison) {
    return groupComparison;
  }

  const siteComparison = getSiteName(a).localeCompare(getSiteName(b));
  return siteComparison || (a.title || "").localeCompare(b.title || "");
}

function render() {
  const scopedTabs = getScopedTabs();
  const visibleTabs = getVisibleTabs();
  const groups = groupTabsSmart(visibleTabs);
  const duplicates = getDuplicateTabs(scopedTabs);

  elements.tabCount.textContent = String(scopedTabs.length);
  elements.windowCount.textContent = String(new Set(state.tabs.map((tab) => tab.windowId)).size);
  elements.siteCount.textContent = String(groupTabsSmart(scopedTabs).length);
  elements.duplicateCount.textContent = String(duplicates.length);
  elements.visibleSummary.textContent = `${visibleTabs.length} visible tab${visibleTabs.length === 1 ? "" : "s"} in ${groups.length} smart group${groups.length === 1 ? "" : "s"}`;
  elements.expandButton.textContent = state.allExpanded ? "Collapse all" : "Expand all";
  elements.dedupeButton.disabled = duplicates.length === 0;
  elements.clearSearchButton.hidden = state.query.length === 0;

  renderSegments();
  renderInsights(scopedTabs, duplicates);
  renderGroups(groups);
}

function renderSegments() {
  elements.allTabsButton.classList.toggle("is-active", state.view === "all");
  elements.currentWindowButton.classList.toggle("is-active", state.view === "current");
}

function renderInsights(tabs, duplicates) {
  const pinned = tabs.filter((tab) => tab.pinned).length;
  const audible = tabs.filter((tab) => tab.audible || tab.mutedInfo?.muted).length;
  const biggestGroup = groupTabsSmart(tabs)[0];
  const insights = [
    `<span><strong>${pinned}</strong> pinned</span><span><strong>${audible}</strong> audio</span>`,
    biggestGroup ? `<span>Largest group</span><strong>${biggestGroup.displayName} (${biggestGroup.tabs.length})</strong>` : "",
    duplicates.length > 0 ? `<span>Duplicate URLs found</span><strong>${duplicates.length}</strong>` : `<span>No duplicate URLs in this view</span><strong>Clean</strong>`
  ].filter(Boolean);

  elements.insightStrip.replaceChildren();
  for (const insight of insights) {
    const node = document.createElement("div");
    node.className = "insight";
    node.innerHTML = insight;
    elements.insightStrip.append(node);
  }
}

function renderGroups(groups) {
  elements.tabList.replaceChildren();

  if (groups.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = state.query ? "No tabs match your search." : "No tabs found in this view.";
    elements.tabList.append(empty);
    return;
  }

  for (const group of groups) {
    const groupNode = elements.siteTemplate.content.firstElementChild.cloneNode(true);
    const header = groupNode.querySelector(".site-header");
    const initial = groupNode.querySelector(".site-initial");
    const name = groupNode.querySelector(".site-name");
    const detail = groupNode.querySelector(".site-detail");
    const meta = groupNode.querySelector(".site-meta");
    const tabContainer = groupNode.querySelector(".site-tabs");

    initial.textContent = group.short || group.displayName.slice(0, 1).toUpperCase();
    name.textContent = group.displayName;
    detail.textContent = describeGroup(group.tabs);
    meta.textContent = String(group.tabs.length);
    groupNode.dataset.open = state.allExpanded || group.tabs.length <= 3 ? "true" : "false";

    header.addEventListener("click", () => {
      groupNode.dataset.open = groupNode.dataset.open === "true" ? "false" : "true";
    });

    for (const tab of group.tabs) {
      tabContainer.append(createTabNode(tab));
    }

    elements.tabList.append(groupNode);
  }
}

function describeGroup(tabs) {
  const windows = new Set(tabs.map((tab) => tab.windowId)).size;
  const pinned = tabs.filter((tab) => tab.pinned).length;
  const audio = tabs.filter((tab) => tab.audible || tab.mutedInfo?.muted).length;
  const topSites = [...countSites(tabs).keys()].slice(0, 3);
  const parts = [
    topSites.length > 0 ? topSites.map(formatSiteLabel).join(", ") : `${windows} window${windows === 1 ? "" : "s"}`
  ];

  if (pinned) {
    parts.push(`${pinned} pinned`);
  }

  if (audio) {
    parts.push(`${audio} audio`);
  }

  return parts.join(" / ");
}

function createTabNode(tab) {
  const tabNode = elements.tabTemplate.content.firstElementChild.cloneNode(true);
  const main = tabNode.querySelector(".tab-main");
  const favicon = tabNode.querySelector(".tab-favicon");
  const title = tabNode.querySelector(".tab-title");
  const url = tabNode.querySelector(".tab-url");
  const pinButton = tabNode.querySelector(".pin-action");
  const muteButton = tabNode.querySelector(".mute-action");
  const closeButton = tabNode.querySelector(".close-action");

  favicon.src = tab.favIconUrl || "icons/icon16.png";
  title.textContent = tab.title || tab.url || "Untitled tab";
  url.textContent = getPrettyUrl(tab);
  main.title = tab.url || tab.title || "Open tab";
  pinButton.classList.toggle("is-active", Boolean(tab.pinned));
  muteButton.classList.toggle("is-active", Boolean(tab.mutedInfo?.muted));
  pinButton.title = tab.pinned ? "Unpin tab" : "Pin tab";
  muteButton.title = tab.mutedInfo?.muted ? "Unmute tab" : "Mute tab";

  main.addEventListener("click", () => focusTab(tab));
  pinButton.addEventListener("click", () => togglePinned(tab));
  muteButton.addEventListener("click", () => toggleMuted(tab));
  closeButton.addEventListener("click", () => closeTab(tab));

  return tabNode;
}

async function focusTab(tab) {
  if (!hasChromeTabs) {
    setStatus(`Preview focus: ${tab.title}`, "success");
    return;
  }

  await chromeApi.windows.update(tab.windowId, { focused: true });
  await chromeApi.tabs.update(tab.id, { active: true });
}

async function togglePinned(tab) {
  await updateTab(tab.id, { pinned: !tab.pinned }, `Pinned state updated for ${tab.title || "tab"}.`);
}

async function toggleMuted(tab) {
  await updateTab(tab.id, { muted: !tab.mutedInfo?.muted }, `Audio state updated for ${tab.title || "tab"}.`);
}

async function updateTab(tabId, changes, message) {
  if (!hasChromeTabs) {
    const tab = state.tabs.find((item) => item.id === tabId);
    if (tab) {
      Object.assign(tab, changes);
      if (Object.prototype.hasOwnProperty.call(changes, "muted")) {
        tab.mutedInfo = { muted: changes.muted };
        delete tab.muted;
      }
    }
    render();
    setStatus(message, "success");
    return;
  }

  await chromeApi.tabs.update(tabId, changes);
  await loadTabs();
  setStatus(message, "success");
}

async function closeTab(tab) {
  if (!hasChromeTabs) {
    state.tabs = state.tabs.filter((item) => item.id !== tab.id);
    render();
    setStatus(`Closed preview tab: ${tab.title || "Untitled tab"}.`, "success");
    return;
  }

  await chromeApi.tabs.remove(tab.id);
  await loadTabs();
  setStatus("Closed tab.", "success");
}

async function groupCurrentWindowBySite() {
  setBusy(true);
  setStatus("Creating smart tab groups...");

  try {
    if (!hasChromeTabs) {
      setStatus("Preview mode: install the extension to create real Chrome tab groups.");
      return;
    }

    const tabs = state.tabs.filter((tab) => tab.windowId === state.currentWindowId);
    const groups = groupTabsSmart(tabs).filter((group) => group.tabs.length > 1);

    for (let index = 0; index < groups.length; index += 1) {
      const tabIds = groups[index].tabs.map((tab) => tab.id);
      const groupId = await chromeApi.tabs.group({ tabIds });
      await chromeApi.tabGroups.update(groupId, {
        title: groups[index].displayName,
        color: groups[index].color
      });
    }

    await loadTabs();
    setStatus(`Created ${groups.length} smart group${groups.length === 1 ? "" : "s"} in this window.`, "success");
  } catch (error) {
    setStatus(error.message || "Could not group tabs.", "warning");
  } finally {
    setBusy(false);
  }
}

async function sortCurrentWindow() {
  setBusy(true);
  setStatus("Sorting current window...");

  try {
    const tabs = state.tabs
      .filter((tab) => tab.windowId === state.currentWindowId && !tab.pinned)
      .sort(compareTabs);

    if (!hasChromeTabs) {
      const pinned = state.tabs.filter((tab) => tab.windowId === state.currentWindowId && tab.pinned);
      const otherWindows = state.tabs.filter((tab) => tab.windowId !== state.currentWindowId);
      state.tabs = [...pinned, ...tabs, ...otherWindows];
      render();
      setStatus(`Sorted ${tabs.length} preview tabs.`, "success");
      return;
    }

    for (let index = 0; index < tabs.length; index += 1) {
      await chromeApi.tabs.move(tabs[index].id, { index });
    }

    await loadTabs();
    setStatus(`Sorted ${tabs.length} unpinned tab${tabs.length === 1 ? "" : "s"}.`, "success");
  } catch (error) {
    setStatus(error.message || "Could not sort tabs.", "warning");
  } finally {
    setBusy(false);
  }
}

async function closeDuplicateTabs() {
  setBusy(true);

  try {
    const duplicates = getDuplicateTabs(getScopedTabs());

    if (duplicates.length === 0) {
      setStatus("No duplicate URLs to close.", "success");
      return;
    }

    if (!hasChromeTabs) {
      const duplicateIds = new Set(duplicates.map((tab) => tab.id));
      state.tabs = state.tabs.filter((tab) => !duplicateIds.has(tab.id));
      render();
      setStatus(`Closed ${duplicates.length} preview duplicate${duplicates.length === 1 ? "" : "s"}.`, "success");
      return;
    }

    await chromeApi.tabs.remove(duplicates.map((tab) => tab.id));
    await loadTabs();
    setStatus(`Closed ${duplicates.length} duplicate tab${duplicates.length === 1 ? "" : "s"}.`, "success");
  } catch (error) {
    setStatus(error.message || "Could not close duplicates.", "warning");
  } finally {
    setBusy(false);
  }
}

async function copyTabList() {
  const lines = groupTabsSmart(getVisibleTabs()).flatMap((group) => [
    `## ${group.displayName}`,
    ...group.tabs.map((tab) => `- ${tab.title || "Untitled tab"}${tab.url ? ` (${tab.url})` : ""}`),
    ""
  ]);

  await navigator.clipboard.writeText(lines.join("\n").trim());
  setStatus("Copied the visible tab list.", "success");
}

function setBusy(isBusy) {
  for (const button of [
    elements.refreshButton,
    elements.groupButton,
    elements.sortButton,
    elements.dedupeButton,
    elements.copyButton
  ]) {
    button.disabled = isBusy;
  }

  if (!isBusy) {
    elements.dedupeButton.disabled = getDuplicateTabs(getScopedTabs()).length === 0;
  }
}

function setStatus(message, tone = "") {
  elements.statusMessage.textContent = message;
  if (tone) {
    elements.statusMessage.dataset.tone = tone;
  } else {
    delete elements.statusMessage.dataset.tone;
  }
}

elements.searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  render();
});

elements.clearSearchButton.addEventListener("click", () => {
  state.query = "";
  elements.searchInput.value = "";
  render();
  elements.searchInput.focus();
});

for (const button of [elements.allTabsButton, elements.currentWindowButton]) {
  button.addEventListener("click", () => {
    state.view = button.dataset.view;
    render();
  });
}

elements.expandButton.addEventListener("click", () => {
  state.allExpanded = !state.allExpanded;
  render();
});

elements.refreshButton.addEventListener("click", loadTabs);
elements.groupButton.addEventListener("click", groupCurrentWindowBySite);
elements.sortButton.addEventListener("click", sortCurrentWindow);
elements.dedupeButton.addEventListener("click", closeDuplicateTabs);
elements.copyButton.addEventListener("click", copyTabList);

loadTabs().catch((error) => {
  setStatus(error.message || "Tab Organizer could not start.", "warning");
});
