import { ApiService } from "./api.js";
import { StorageManager } from "./storage.js";
import { renderSearchCard, renderLibraryCard, renderDetails } from "./render.js";
import { buildItemText, buildShareText, shareText } from "./share.js";

const api = new ApiService();
const storage = new StorageManager();

const searchForm = document.querySelector("#search-form");
const searchType = document.querySelector("#search-type");
const searchInput = document.querySelector("#search-input");
const searchMessage = document.querySelector("#search-message");
const searchResults = document.querySelector("#search-results");
const tabs = document.querySelector("#tabs");
const libraryGrid = document.querySelector("#library-grid");
const libraryMessage = document.querySelector("#library-message");
const libraryStats = document.querySelector("#library-stats");
const shareButton = document.querySelector("#share-library");
const shareMessage = document.querySelector("#share-message");
const modal = document.querySelector("#details-modal");
const modalContent = document.querySelector("#modal-content");

let currentTab = "all";
let lastResults = [];

function filterItems(items, tab) {
  switch (tab) {
    case "favorites":
      return items.filter((item) => item.liked);
    case "waitlist":
      return items.filter((item) => item.status === "waitlist" && !item.notRecommended);
    case "in-progress":
      return items.filter((item) => item.status === "in-progress");
    case "finished":
      return items.filter((item) => item.status === "finished");
    case "not-recommended":
      return items.filter((item) => item.notRecommended);
    default:
      return items;
  }
}

// Count each status with reduce and show a one-line summary above the tabs.
function showStats(allItems) {
  const counts = allItems.reduce((totals, item) => {
    totals[item.type] += 1;
    if (item.status === "finished") totals.finished += 1;
    if (item.liked) totals.liked += 1;
    return totals;
  }, { book: 0, movie: 0, finished: 0, liked: 0 });

  libraryStats.textContent =
    `${counts.book} books · ${counts.movie} movies · ${counts.finished} finished · ${counts.liked} favorites`;
}

function showLibrary() {
  const allItems = storage.getAll() || [];
  showStats(allItems);
  const items = filterItems(allItems, currentTab);
  libraryGrid.replaceChildren();

  if (items.length === 0) {
    libraryMessage.textContent = "Nothing here yet. Search a title above and add it to your list.";
    return;
  }
  libraryMessage.textContent = "";
  items.forEach((item, index) => {
    libraryGrid.append(renderLibraryCard(item, (selected) => openModal(selected.id), index));
  });
}

tabs.addEventListener("click", (event) => {
  const button = event.target.closest(".tab");
  if (!button) return;
  currentTab = button.dataset.tab;
  tabs.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("active", tab === button));
  showLibrary();
});

function showResults() {
  searchResults.replaceChildren();
  lastResults.forEach((item, index) => {
    const card = renderSearchCard(
      item,
      storage.has(item.id),
      addToLibrary,
      (selected) => openModal(selected.id, selected),
      index
    );
    searchResults.append(card);
  });
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  searchMessage.textContent = "Searching...";
  searchMessage.classList.add("loading");
  searchResults.replaceChildren();

  try {
    lastResults = searchType.value === "book"
      ? await api.searchBooks(query)
      : await api.searchMovies(query);

    searchMessage.textContent = lastResults.length === 0 ? "No results. Try another title." : "";
    showResults();
  } catch (error) {
    searchMessage.textContent = error.message || "Something went wrong. Try again.";
  } finally {
    searchMessage.classList.remove("loading");
  }
});

shareButton.addEventListener("click", async () => {
  const items = storage.getAll() || [];
  shareMessage.textContent = await shareText("My library", buildShareText(items));
});

function addToLibrary(item) {
  storage.add(item);
  showResults();
  showLibrary();
}

async function openModal(id, preview) {
  const saved = (storage.getAll() || []).find((item) => item.id === id);
  const item = saved || preview;
  if (!item) return;

  drawModal(item, {});
  modal.showModal();

  if (item.type === "movie" && item.imdbID) {
    try {
      const extra = await api.getMovieDetails(item.imdbID);
      if (saved && !saved.creator) {
        storage.update(item.id, { creator: extra.creator });
        showLibrary();
      }
      drawModal(currentItem(item), extra);
    } catch (error) {
      drawModal(currentItem(item), { error: error.message });
    }
  }
}

function currentItem(item) {
  const saved = (storage.getAll() || []).find((entry) => entry.id === item.id);
  return saved || item;
}

function drawModal(item, extra) {
  const isSaved = storage.has(item.id);

  const handlers = {
    isSaved: isSaved,
    onAdd: () => {
      addToLibrary({ ...item, creator: extra.creator || item.creator });
      drawModal(currentItem(item), extra);
    },
    onChange: (changes) => {
      const updated = storage.update(item.id, changes);
      showLibrary();
      drawModal(updated, extra);
    },
    onSaveComment: (text) => {
      storage.update(item.id, { comment: text });
      showLibrary();
      showFeedback("Note saved.");
    },
    onShare: async () => {
      showFeedback(await shareText(item.title, buildItemText(currentItem(item))));
    },
    onRemove: () => {
      storage.remove(item.id);
      modal.close();
      showResults();
      showLibrary();
    },
    onClose: () => modal.close()
  };

  modalContent.replaceChildren(renderDetails(item, extra, handlers));
}

function showFeedback(text) {
  const feedback = document.querySelector("#modal-feedback");
  if (feedback) feedback.textContent = text;
}

modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});

async function start() {
  await storage.loadDefaultsIfEmpty();
  showLibrary();
}

start();
