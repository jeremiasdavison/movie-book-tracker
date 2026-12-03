const STORAGE_KEY = "movie-book-tracker-v2";

export class StorageManager {
  getAll() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      console.error("Could not read the library", error);
      return null;
    }
  }

  saveAll(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Could not save the library", error);
    }
  }

  async loadDefaultsIfEmpty() {
    let items = this.getAll();
    if (items === null) {
      try {
        const response = await fetch("data/defaults.json");
        items = await response.json();
      } catch (error) {
        console.error("Could not load defaults", error);
        items = [];
      }
      this.saveAll(items);
    }
    return items;
  }

  has(id) {
    const items = this.getAll() || [];
    return items.some((item) => item.id === id);
  }

  add(newItem) {
    const items = this.getAll() || [];
    if (items.some((item) => item.id === newItem.id)) {
      return false;
    }
    items.push({
      status: "waitlist",
      liked: false,
      notRecommended: false,
      comment: "",
      ...newItem
    });
    this.saveAll(items);
    return true;
  }

  update(id, changes) {
    const items = this.getAll() || [];
    const item = items.find((entry) => entry.id === id);
    if (item) {
      Object.assign(item, changes);
      this.saveAll(items);
    }
    return item;
  }

  remove(id) {
    const items = (this.getAll() || []).filter((item) => item.id !== id);
    this.saveAll(items);
  }
}
