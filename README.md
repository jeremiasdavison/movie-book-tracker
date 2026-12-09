# Movie and Book Tracker

WDD 330 final project. Live site: https://jeremiasdavison.github.io/movie-book-tracker/

A personal tracker where you search books (Open Library) and movies (OMDb) and organize them in lists and save personal notes.

## Features
- Search books and movies
- Library with filters: All, Favorites, Waitlist, In progress, Finished, Not recommended
- Like / Reading-Watching / Finished / Not recommended buttons
- Personal notes and quotes per title
- Data saved in localStorage
- Library summary (books, movies, finished, favorites)
- Share one title or the whole list (Web Share API, clipboard fallback)
- CSS animations: cards fade in one by one, loading spinner, dialog pop-in, search box grows on focus

## Setup
1. Get a free key at https://www.omdbapi.com/apikey.aspx
2. Paste it in `js/config.js`
3. Serve the folder (ES modules need a server), for example `python3 -m http.server`

## Lint
`npx eslint js` (needs `eslint`, `@eslint/js` and `globals`; config in `eslint.config.js`)

## Structure
- `index.html`, `css/styles.css`
- `js/app.js` (events and app flow), `api.js` (Open Library and OMDb), `storage.js` (localStorage), `render.js` (DOM), `share.js` (share text), `config.js`
- `data/defaults.json`
