const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001"
).replace(/\/+$/, "");
const API_URL = `${API_BASE_URL}/api/streams`;
const grid = document.querySelector("#grid");
const filters = document.querySelector("#filters");
const search = document.querySelector("#search");
const empty = document.querySelector("#empty");
const count = document.querySelector("#stream-count");
const text = {
  all: "\u05d4\u05db\u05dc",
  play: "\u05e0\u05d2\u05df \u05e9\u05d9\u05d3\u05d5\u05e8",
  watch: "\u05e6\u05e4\u05d4 \u05d1\u05e9\u05d9\u05d3\u05d5\u05e8",
  press: "\u05dc\u05d7\u05e5 \u05dc\u05d4\u05e4\u05e2\u05dc\u05d4",
  openFreeTv: "\u05e4\u05ea\u05d9\u05d7\u05d4 \u05d1\u05beFreeTV",
  channels: "\u05e2\u05e8\u05d5\u05e6\u05d9\u05dd",
  none: "\u05dc\u05d0 \u05e0\u05de\u05e6\u05d0\u05d5 \u05e9\u05d9\u05d3\u05d5\u05e8\u05d9\u05dd \u05de\u05ea\u05d0\u05d9\u05de\u05d9\u05dd.",
  loadError:
    "\u05dc\u05d0 \u05e0\u05d9\u05ea\u05df \u05dc\u05d8\u05e2\u05d5\u05df \u05e9\u05d9\u05d3\u05d5\u05e8\u05d9\u05dd. \u05d5\u05d3\u05d0 \u05e9\u05d4\u05beAPI \u05e4\u05d5\u05e2\u05dc \u05d5\u05e0\u05e1\u05d4 \u05e9\u05d5\u05d1.",
  loadPlayback:
    "\u05dc\u05d0 \u05e0\u05d9\u05ea\u05df \u05dc\u05d8\u05e2\u05d5\u05df \u05d0\u05ea \u05e7\u05d9\u05e9\u05d5\u05e8 \u05d4\u05e9\u05d9\u05d3\u05d5\u05e8",
  hlsError:
    "\u05e0\u05d2\u05df HLS \u05e0\u05db\u05e9\u05dc \u05d1\u05d8\u05e2\u05d9\u05e0\u05ea \u05d4\u05e9\u05d9\u05d3\u05d5\u05e8",
  unauthorized:
    "\u05d3\u05d7\u05ea\u05d4 \u05d0\u05ea \u05d1\u05e7\u05e9\u05ea \u05d4\u05e9\u05d9\u05d3\u05d5\u05e8. \u05d9\u05d9\u05ea\u05db\u05df \u05e9\u05e0\u05d3\u05e8\u05e9\u05ea \u05d4\u05ea\u05d7\u05d1\u05e8\u05d5\u05ea \u05d0\u05d5 \u05d4\u05e8\u05e9\u05d0\u05d4",
  demoNotice:
    "\u05de\u05e6\u05d9\u05d2 \u05e0\u05ea\u05d5\u05e0\u05d9 \u05d3\u05d5\u05d2\u05de\u05d4 \u05e2\u05d3 \u05e9\u05d4\u05beAPI \u05d9\u05ea\u05d7\u05d1\u05e8.",
  demoPlayback:
    "\u05d4\u05e4\u05e2\u05dc\u05ea \u05e9\u05d9\u05d3\u05d5\u05e8 \u05ea\u05ea\u05d0\u05e4\u05e9\u05e8 \u05dc\u05d0\u05d7\u05e8 \u05d7\u05d9\u05d1\u05d5\u05e8 \u05d4\u05beAPI.",
};
let cards = [];
let categoryGroups = [];
let selectedCategory = "all";
let activeHls = null;
let activeVideo = null;
let activePlay = null;
let activePlayerLabel = null;

function getHttpUrl(value) {
  if (typeof value !== "string" || value.trim() === "") return null;
  try {
    const url = new URL(value, API_BASE_URL);
    if (url.username || url.password) return null;
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function makeCard(stream) {
  const card = document.createElement("article");
  card.className = "stream-card";
  card.dataset.category = stream.category;
  card.dataset.search = [
    stream.title,
    stream.channelName,
    stream.channelTagline,
    stream.categoryLabel,
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("he");

  const player = document.createElement("div");
  player.className = "player";
  player.innerHTML =
    '<div class="scene"></div><div class="player-art"></div><div class="player-top"><span class="live"><i></i> LIVE</span></div><button class="play" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.8c0-.8.9-1.3 1.6-.9l9.2 5.5a1.8 1.8 0 0 1 0 3.1l-9.2 5.5c-.7.4-1.6-.1-1.6-.9V5.8Z"/></svg></button><div class="player-label"><strong></strong><span></span></div><video class="stream-video" controls playsinline hidden></video><span class="player-error" hidden></span>';
  const play = player.querySelector(".play");
  play.setAttribute("aria-label", text.play);
  player.querySelector(".player-label strong").textContent = text.watch;
  player.querySelector(".player-label span").textContent = text.press;
  const error = player.querySelector(".player-error");
  const video = player.querySelector("video");

  const imageUrl = getHttpUrl(stream.imageUrl);
  if (imageUrl) {
    const cover = document.createElement("img");
    cover.className = "stream-cover";
    cover.alt = "";
    cover.referrerPolicy = "no-referrer";
    cover.src = imageUrl;
    player.prepend(cover);
    player.querySelector(".scene").hidden = true;
    player.querySelector(".player-art").hidden = true;
  }

  const info = document.createElement("div");
  info.className = "stream-info";
  const avatar = document.createElement("div");
  avatar.className = "channel-avatar";
  avatar.textContent =
    [...(stream.channelName || stream.title || "?")][0] || "?";
  avatar.style.background = "linear-gradient(145deg,#7956c9,#d56cb5)";
  const details = document.createElement("div");
  details.className = "details";
  const title = document.createElement("h3");
  title.textContent = stream.title || stream.channelName || "";
  const tagline = document.createElement("p");
  tagline.textContent = stream.channelTagline || stream.channelName || "";
  details.append(title, tagline);
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = stream.categoryLabel || "";
  info.append(avatar, details, tag);
  card.append(player, info);

  play.addEventListener("click", async () => {
    error.hidden = true;
    play.disabled = true;
    if (String(stream.id).startsWith("demo-")) {
      showPlaybackError(error, text.demoPlayback);
      play.disabled = false;
      return;
    }
    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(stream.id)}`,
      );
      if (!response.ok) throw new Error(`Playback API ${response.status}`);
      const playback = await response.json();
      const url = getHttpUrl(playback.playbackUrl);
      if (!url) throw new Error("No valid playback URL returned");

      if (activeHls) activeHls.destroy();
      if (activeVideo && activeVideo !== video) {
        activeVideo.pause();
        activeVideo.removeAttribute("src");
        activeVideo.load();
        activeVideo.hidden = true;
        activePlay.hidden = false;
        activePlay.disabled = false;
        activePlayerLabel.hidden = false;
      }
      activeHls = null;
      activeVideo = video;
      activePlay = play;
      activePlayerLabel = player.querySelector(".player-label");
      video.hidden = false;
      play.hidden = true;
      activePlayerLabel.hidden = true;

      const userAgent = navigator.userAgent;
      const isIOS =
        /iPhone|iPad|iPod/i.test(userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const isSafari =
        /Safari/i.test(userAgent) &&
        !/Chrome|Chromium|CriOS|Edg|OPR|Firefox/i.test(userAgent);
      const supportsNativeHls =
        video.canPlayType("application/vnd.apple.mpegurl") !== "" &&
        (isIOS || isSafari);

      if (supportsNativeHls) {
        video.src = url;
        await video.play();
      } else {
        const { default: Hls } = await import("hls.js/light");
        if (!Hls.isSupported()) throw new Error("HLS is not supported");
        activeHls = new Hls();
        activeHls.loadSource(url);
        activeHls.attachMedia(video);
        activeHls.on(Hls.Events.MANIFEST_PARSED, () =>
          video.play().catch(() => {}),
        );
        activeHls.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          const status = Number(
            data.response?.code ?? data.networkDetails?.status,
          );
          const failureDetails = data.details || data.type || "unknown";
          console.error("Fatal HLS playback error", {
            type: data.type,
            details: failureDetails,
            status: Number.isFinite(status) ? status : null,
            message: data.error?.message || null,
          });
          showPlaybackError(
            error,
            status === 401 || status === 403
              ? `FreeTV ${text.unauthorized} (HTTP ${status}).`
              : `${text.hlsError} (${failureDetails})`,
            playback.watchUrl || stream.watchUrl,
          );
          video.hidden = true;
          play.hidden = false;
          play.disabled = false;
        });
      }
    } catch (failure) {
      console.error("Failed to load playback:", failure);
      showPlaybackError(error, text.loadPlayback, stream.watchUrl);
      video.hidden = true;
      play.hidden = false;
      play.disabled = false;
    }
  });
  return card;
}

function showPlaybackError(node, message, watchUrl) {
  node.replaceChildren(document.createTextNode(message));
  const safeWatchUrl = getHttpUrl(watchUrl);
  if (safeWatchUrl) {
    const link = document.createElement("a");
    link.href = safeWatchUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.referrerPolicy = "no-referrer";
    link.textContent = text.openFreeTv;
    node.append(" ", link);
  }
  node.hidden = false;
}

function renderFilters(categories) {
  filters.replaceChildren();
  const all = document.createElement("button");
  all.className = "filter active";
  all.type = "button";
  all.dataset.filter = "all";
  all.textContent = text.all;
  filters.append(all);
  for (const category of categories) {
    const button = document.createElement("button");
    button.className = "filter";
    button.type = "button";
    button.dataset.filter = category.id;
    button.textContent = category.label;
    filters.append(button);
  }
  filters.onclick = (event) => {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;
    filters.querySelector(".active")?.classList.remove("active");
    button.classList.add("active");
    selectedCategory = button.dataset.filter;
    applyFilters();
  };
}

function renderGroups(categories) {
  const grouped = new Map(
    categories.map((category) => [category.id, { category, cards: [] }]),
  );
  for (const card of cards) {
    const id = card.dataset.category;
    if (!grouped.has(id))
      grouped.set(id, {
        category: { id, label: card.querySelector(".tag").textContent },
        cards: [],
      });
    grouped.get(id).cards.push(card);
  }

  categoryGroups = [];
  const sections = [];
  for (const [id, group] of grouped) {
    if (group.cards.length === 0) continue;
    const section = document.createElement("section");
    section.className = "category-group";
    section.dataset.category = id;
    section.innerHTML =
      '<div class="category-group-heading"><h3></h3><span class="category-group-count"></span></div><div class="category-streams"></div>';
    section.querySelector("h3").textContent = group.category.label;
    section.querySelector(".category-streams").append(...group.cards);
    categoryGroups.push({
      element: section,
      cards: group.cards,
      count: section.querySelector(".category-group-count"),
    });
    sections.push(section);
  }
  grid.replaceChildren(...sections, empty);
}

function applyFilters() {
  const query = search.value.trim().toLocaleLowerCase("he");
  let shown = 0;
  for (const group of categoryGroups) {
    let groupShown = 0;
    for (const card of group.cards) {
      const categoryMatches =
        selectedCategory === "all" ||
        card.dataset.category === selectedCategory;
      const visible = categoryMatches && card.dataset.search.includes(query);
      card.hidden = !visible;
      if (visible) {
        shown++;
        groupShown++;
      }
    }
    group.element.hidden = groupShown === 0;
    count.textContent = `\u00b7 ${shown} ${text.channels}`;
  }
  count.textContent = `\u00b7 ${shown} ${text.channels}`;
  empty.hidden = shown > 0;
  if (shown === 0) empty.textContent = text.none;
}

async function loadStreams() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`API ${response.status}`);
    const result = await response.json();
    const categories = result.categories ?? [];
    renderFilters(categories);
    cards = (result.items ?? []).map(makeCard);
    renderGroups(categories);
    applyFilters();
  } catch (error) {
    console.error("Failed to load streams:", error);
    if (import.meta.env.DEV) {
      const demo = makeDemoResponse();
      renderFilters(demo.categories);
      cards = demo.items.map(makeCard);
      renderGroups(demo.categories);
      applyFilters();
      empty.hidden = false;
      empty.classList.add("demo-notice");
      empty.textContent = text.demoNotice;
      return;
    }
    empty.hidden = false;
    empty.textContent = text.loadError;
  }
}

function makeDemoResponse() {
  return {
    categories: [
      { id: "gaming", label: "\u05d2\u05d9\u05d9\u05de\u05d9\u05e0\u05d2" },
      { id: "music", label: "\u05de\u05d5\u05d6\u05d9\u05e7\u05d4" },
      { id: "sports", label: "\u05e1\u05e4\u05d5\u05e8\u05d8" },
      { id: "talk", label: "\u05e9\u05d9\u05d7\u05d5\u05ea" },
    ],
    items: [
      {
        id: "demo-gaming",
        title:
          "\u05dc\u05d9\u05dc\u05d4 \u05e9\u05dc \u05d2\u05d9\u05d9\u05de\u05d9\u05e0\u05d2 \u05e2\u05dd \u05e0\u05d5\u05e2\u05dd",
        channelName: "\u05e0\u05d5\u05e2\u05dd",
        channelTagline: "Just Chatting",
        category: "gaming",
        categoryLabel: "\u05d2\u05d9\u05d9\u05de\u05d9\u05e0\u05d2",
      },
      {
        id: "demo-music",
        title:
          "\u05e1\u05e9\u05df \u05d0\u05d5\u05dc\u05e4\u05df \u2014 \u05e6\u05dc\u05d9\u05dc\u05d9\u05dd \u05d7\u05d3\u05e9\u05d9\u05dd",
        channelName: "\u05ea\u05de\u05e8 \u05dc\u05d5\u05d9",
        channelTagline: "\u05d4\u05d5\u05e4\u05e2\u05d4 \u05d7\u05d9\u05d4",
        category: "music",
        categoryLabel: "\u05de\u05d5\u05d6\u05d9\u05e7\u05d4",
      },
      {
        id: "demo-sports",
        title:
          "\u05de\u05e9\u05d7\u05e7\u05d9 \u05d4\u05dc\u05d9\u05dc\u05d4 \u2014 \u05e1\u05d9\u05db\u05d5\u05dd \u05d5\u05e4\u05e8\u05e9\u05e0\u05d5\u05ea",
        channelName: "\u05d4\u05d9\u05e6\u05d9\u05e2",
        channelTagline: "\u05dc\u05d9\u05d2\u05ea \u05d4\u05e2\u05dc",
        category: "sports",
        categoryLabel: "\u05e1\u05e4\u05d5\u05e8\u05d8",
      },
      {
        id: "demo-talk",
        title:
          "\u05e4\u05d5\u05ea\u05d7\u05d9\u05dd \u05de\u05d9\u05e7\u05e8\u05d5\u05e4\u05d5\u05df \u2014 \u05e9\u05d9\u05d7\u05d4 \u05e4\u05ea\u05d5\u05d7\u05d4",
        channelName: "\u05d3\u05e0\u05d9\u05d0\u05dc",
        channelTagline:
          "\u05e9\u05d0\u05dc\u05d5\u05ea \u05de\u05d4\u05e6\u05f3\u05d0\u05d8",
        category: "talk",
        categoryLabel: "\u05e9\u05d9\u05d7\u05d5\u05ea",
      },
    ],
  };
}

search.addEventListener("input", applyFilters);
document.querySelector("#view-all").addEventListener("click", () => {
  selectedCategory = "all";
  search.value = "";
  filters.querySelector('[data-filter="all"]')?.click();
  applyFilters();
});
loadStreams();
