import { ApiService } from "./api.js";
import { renderCard } from "./render.js";

const api = new ApiService();

const searchForm = document.querySelector("#search-form");
const searchType = document.querySelector("#search-type");
const searchInput = document.querySelector("#search-input");
const searchMessage = document.querySelector("#search-message");
const searchResults = document.querySelector("#search-results");
const catalogGrid = document.querySelector("#catalog-grid");
const catalogMessage = document.querySelector("#catalog-message");

function showCards(container, items) {
  container.replaceChildren();
  items.forEach((item) => container.append(renderCard(item)));
}

async function showCatalog() {
  try {
    const response = await fetch("data/defaults.json");
    const items = await response.json();
    showCards(catalogGrid, items);
  } catch (error) {
    catalogMessage.textContent = "Could not load the catalog.";
  }
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  searchMessage.textContent = "Searching...";
  searchResults.replaceChildren();

  try {
    const results = searchType.value === "book"
      ? await api.searchBooks(query)
      : await api.searchMovies(query);

    searchMessage.textContent = results.length === 0 ? "No results. Try another title." : "";
    showCards(searchResults, results);
  } catch (error) {
    searchMessage.textContent = error.message || "Something went wrong. Try again.";
  }
});

showCatalog();
