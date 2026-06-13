const chromeApi = globalThis.chrome;
const hasChromeTabs = Boolean(chromeApi?.tabs?.query);

const state = {
  tabs: [],
  query: "",
  view: "all",
  currentWindowId: null,
  allExpanded: false
};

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
    makeDemoTab(8, 2, "Manifest V3", "https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3")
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

function groupTabsBySite(tabs) {
  const groups = new Map();

  for (const tab of tabs) {
    const site = getSiteName(tab);
    if (!groups.has(site)) {
      groups.set(site, []);
    }
    groups.get(site).push(tab);
  }

  return [...groups.entries()]
    .map(([site, siteTabs]) => ({
      site,
      tabs: siteTabs.sort(compareTabs)
    }))
    .sort((a, b) => b.tabs.length - a.tabs.length || a.site.localeCompare(b.site));
}

function compareTabs(a, b) {
  if (a.pinned !== b.pinned) {
    return a.pinned ? -1 : 1;
  }

  const siteComparison = getSiteName(a).localeCompare(getSiteName(b));
  return siteComparison || (a.title || "").localeCompare(b.title || "");
}

function render() {
  const scopedTabs = getScopedTabs();
  const visibleTabs = getVisibleTabs();
  const groups = groupTabsBySite(visibleTabs);
  const duplicates = getDuplicateTabs(scopedTabs);

  elements.tabCount.textContent = String(scopedTabs.length);
  elements.windowCount.textContent = String(new Set(state.tabs.map((tab) => tab.windowId)).size);
  elements.siteCount.textContent = String(groupTabsBySite(scopedTabs).length);
  elements.duplicateCount.textContent = String(duplicates.length);
  elements.visibleSummary.textContent = `${visibleTabs.length} visible tab${visibleTabs.length === 1 ? "" : "s"} in ${groups.length} site group${groups.length === 1 ? "" : "s"}`;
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
  const biggestGroup = groupTabsBySite(tabs)[0];
  const insights = [
    `<span><strong>${pinned}</strong> pinned</span><span><strong>${audible}</strong> audio</span>`,
    biggestGroup ? `<span>Largest stack</span><strong>${biggestGroup.site} (${biggestGroup.tabs.length})</strong>` : "",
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

    initial.textContent = group.site.slice(0, 1).toUpperCase();
    name.textContent = group.site;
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
  const parts = [`${windows} window${windows === 1 ? "" : "s"}`];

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
  setStatus("Grouping current window by website...");

  try {
    if (!hasChromeTabs) {
      setStatus("Preview mode: install the extension to create real Chrome tab groups.");
      return;
    }

    const tabs = state.tabs.filter((tab) => tab.windowId === state.currentWindowId);
    const groups = groupTabsBySite(tabs).filter((group) => group.tabs.length > 1);
    const colors = ["blue", "green", "yellow", "purple", "cyan", "pink", "orange", "red"];

    for (let index = 0; index < groups.length; index += 1) {
      const tabIds = groups[index].tabs.map((tab) => tab.id);
      const groupId = await chromeApi.tabs.group({ tabIds });
      await chromeApi.tabGroups.update(groupId, {
        title: groups[index].site,
        color: colors[index % colors.length]
      });
    }

    await loadTabs();
    setStatus(`Grouped ${groups.length} site${groups.length === 1 ? "" : "s"} in this window.`, "success");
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
  const lines = groupTabsBySite(getVisibleTabs()).flatMap((group) => [
    `## ${group.site}`,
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
