# Movie and Book Tracker

WDD 330 final project. A personal tracker where you search books (Open Library) and movies (OMDb) and organize them in lists and save personal notes.

## Features
- Search books and movies
- Library with filters: All, Favorites, Waitlist, In progress, Finished, Not recommended
- Like / Reading-Watching / Finished / Not recommended buttons
- Personal notes and quotes per title
- Data saved in localStorage

## Setup
1. Get a free key at https://www.omdbapi.com/apikey.aspx
2. Paste it in `js/config.js`
3. Serve the folder (ES modules need a server), for example `python3 -m http.server`

## Structure
- `index.html`, `css/styles.css`
- `js/app.js`, `api.js`, `storage.js`, `render.js`, `share.js`, `config.js`
- `data/defaults.json`
