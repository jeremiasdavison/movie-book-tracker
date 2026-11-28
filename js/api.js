import { OMDB_KEY } from "./config.js";

export class ApiService {
  constructor() {
    this.booksUrl = "https://openlibrary.org/search.json";
    this.moviesUrl = "https://www.omdbapi.com/";
  }

  async searchBooks(query) {
    const url = `${this.booksUrl}?q=${encodeURIComponent(query)}&limit=12`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Open Library is not answering right now.");
    }
    const data = await response.json();

    return data.docs.map((book) => ({
      id: "book-" + book.key,
      type: "book",
      title: book.title,
      creator: book.author_name ? book.author_name.join(", ") : "Unknown author",
      year: book.first_publish_year || "",
      cover: book.cover_i
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
        : "",
      pages: book.number_of_pages_median || "",
      rating: book.ratings_average ? book.ratings_average.toFixed(1) : "",
      subjects: book.subject ? book.subject.slice(0, 5).join(", ") : ""
    }));
  }

  async searchMovies(query) {
    if (OMDB_KEY === "YOUR_OMDB_KEY") {
      throw new Error("Add your OMDb key in js/config.js to search movies.");
    }
    const url = `${this.moviesUrl}?apikey=${OMDB_KEY}&type=movie&s=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("OMDb is not answering right now.");
    }
    const data = await response.json();

    if (data.Response === "False") {
      return [];
    }

    return data.Search.map((movie) => ({
      id: "movie-" + movie.imdbID,
      imdbID: movie.imdbID,
      type: "movie",
      title: movie.Title,
      creator: "",
      year: movie.Year,
      cover: movie.Poster !== "N/A" ? movie.Poster : ""
    }));
  }

  async getMovieDetails(imdbID) {
    const url = `${this.moviesUrl}?apikey=${OMDB_KEY}&i=${imdbID}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Could not load the movie details.");
    }
    const data = await response.json();
    if (data.Response === "False") {
      throw new Error("Movie not found.");
    }

    return {
      creator: data.Director,
      runtime: data.Runtime,
      genre: data.Genre,
      actors: data.Actors,
      plot: data.Plot,
      rating: data.imdbRating
    };
  }
}
