const state = {
  tabs: [],
  query: ""
};

const elements = {
  tabCount: document.querySelector("#tabCount"),
  windowCount: document.querySelector("#windowCount"),
  siteCount: document.querySelector("#siteCount"),
  searchInput: document.querySelector("#searchInput"),
  tabList: document.querySelector("#tabList"),
  statusMessage: document.querySelector("#statusMessage"),
  refreshButton: document.querySelector("#refreshButton"),
  groupButton: document.querySelector("#groupButton"),
  sortButton: document.querySelector("#sortButton"),
  copyButton: document.querySelector("#copyButton"),
  siteTemplate: document.querySelector("#siteTemplate"),
  tabTemplate: document.querySelector("#tabTemplate")
};

async function loadTabs() {
  setStatus("Loading tabs...");
  state.tabs = await chrome.tabs.query({});
  render();
  setStatus("Ready.");
}

function getSiteName(tab) {
  if (!tab.url) {
    return "Unknown";
  }

  try {
    const url = new URL(tab.url);
    if (url.protocol === "chrome:" || url.protocol === "chrome-extension:") {
      return url.protocol.replace(":", " pages");
    }

    return url.hostname.replace(/^www\./, "") || "Local file";
  } catch {
    return "Unknown";
  }
}

function getFilteredTabs() {
  const query = state.query.trim().toLowerCase();

  if (!query) {
    return state.tabs;
  }

  return state.tabs.filter((tab) => {
    const title = tab.title?.toLowerCase() || "";
    const site = getSiteName(tab).toLowerCase();
    return title.includes(query) || site.includes(query);
  });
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
      tabs: siteTabs.sort((a, b) => (a.title || "").localeCompare(b.title || ""))
    }))
    .sort((a, b) => b.tabs.length - a.tabs.length || a.site.localeCompare(b.site));
}

function render() {
  const filteredTabs = getFilteredTabs();
  const groups = groupTabsBySite(filteredTabs);

  elements.tabCount.textContent = String(state.tabs.length);
  elements.windowCount.textContent = String(new Set(state.tabs.map((tab) => tab.windowId)).size);
  elements.siteCount.textContent = String(groupTabsBySite(state.tabs).length);
  elements.tabList.replaceChildren();

  if (groups.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = state.query ? "No tabs match your search." : "No tabs found.";
    elements.tabList.append(empty);
    return;
  }

  for (const group of groups) {
    const groupNode = elements.siteTemplate.content.firstElementChild.cloneNode(true);
    const header = groupNode.querySelector(".site-header");
    const name = groupNode.querySelector(".site-name");
    const meta = groupNode.querySelector(".site-meta");
    const tabContainer = groupNode.querySelector(".site-tabs");

    name.textContent = group.site;
    meta.textContent = `${group.tabs.length} tab${group.tabs.length === 1 ? "" : "s"}`;
    groupNode.dataset.open = group.tabs.length <= 4 ? "true" : "false";

    header.addEventListener("click", () => {
      groupNode.dataset.open = groupNode.dataset.open === "true" ? "false" : "true";
    });

    for (const tab of group.tabs) {
      const tabNode = elements.tabTemplate.content.firstElementChild.cloneNode(true);
      const favicon = tabNode.querySelector(".tab-favicon");
      const title = tabNode.querySelector(".tab-title");

      favicon.src = tab.favIconUrl || "icons/icon16.png";
      title.textContent = tab.title || tab.url || "Untitled tab";
      tabNode.title = tab.url || tab.title || "Open tab";
      tabNode.addEventListener("click", () => focusTab(tab));
      tabContainer.append(tabNode);
    }

    elements.tabList.append(groupNode);
  }
}

async function focusTab(tab) {
  await chrome.windows.update(tab.windowId, { focused: true });
  await chrome.tabs.update(tab.id, { active: true });
}

async function groupCurrentWindowBySite() {
  setBusy(true);
  setStatus("Grouping tabs in the current window...");

  try {
    const currentWindow = await chrome.windows.getCurrent();
    const tabs = state.tabs.filter((tab) => tab.windowId === currentWindow.id);
    const groups = groupTabsBySite(tabs).filter((group) => group.tabs.length > 1);
    const colors = ["blue", "green", "yellow", "purple", "cyan", "pink", "orange", "red"];

    for (let index = 0; index < groups.length; index += 1) {
      const group = groups[index];
      const tabIds = group.tabs.map((tab) => tab.id);
      const groupId = await chrome.tabs.group({ tabIds });
      await chrome.tabGroups.update(groupId, {
        title: group.site,
        color: colors[index % colors.length]
      });
    }

    await loadTabs();
    setStatus(`Grouped ${groups.length} site${groups.length === 1 ? "" : "s"} in this window.`);
  } catch (error) {
    setStatus(error.message || "Could not group tabs.", "warning");
  } finally {
    setBusy(false);
  }
}

async function sortCurrentWindow() {
  setBusy(true);
  setStatus("Sorting the current window...");

  try {
    const currentWindow = await chrome.windows.getCurrent();
    const tabs = state.tabs
      .filter((tab) => tab.windowId === currentWindow.id && !tab.pinned)
      .sort((a, b) => {
        const siteComparison = getSiteName(a).localeCompare(getSiteName(b));
        return siteComparison || (a.title || "").localeCompare(b.title || "");
      });

    for (let index = 0; index < tabs.length; index += 1) {
      await chrome.tabs.move(tabs[index].id, { index });
    }

    await loadTabs();
    setStatus(`Sorted ${tabs.length} unpinned tab${tabs.length === 1 ? "" : "s"}.`);
  } catch (error) {
    setStatus(error.message || "Could not sort tabs.", "warning");
  } finally {
    setBusy(false);
  }
}

async function copyTabList() {
  const lines = groupTabsBySite(getFilteredTabs()).flatMap((group) => [
    `## ${group.site}`,
    ...group.tabs.map((tab) => `- ${tab.title || "Untitled tab"}${tab.url ? ` (${tab.url})` : ""}`),
    ""
  ]);

  await navigator.clipboard.writeText(lines.join("\n").trim());
  setStatus("Copied the visible tab list.");
}

function setBusy(isBusy) {
  for (const button of [elements.refreshButton, elements.groupButton, elements.sortButton, elements.copyButton]) {
    button.disabled = isBusy;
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

elements.refreshButton.addEventListener("click", loadTabs);
elements.groupButton.addEventListener("click", groupCurrentWindowBySite);
elements.sortButton.addEventListener("click", sortCurrentWindow);
elements.copyButton.addEventListener("click", copyTabList);

loadTabs().catch((error) => {
  setStatus(error.message || "Tab Organizer could not start.", "warning");
});
