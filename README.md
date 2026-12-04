# 🎬 Movie Torrent Finder

A React + Vite app that browses movies via TMDB, displays posters/metadata, and finds torrent downloads via YTS.

## Features
- 🎬 Browse popular movies on load (TMDB)
- 🔍 Search any movie title
- 🖼️ Rich movie details: poster, synopsis, cast, director
- 📥 Find torrents on YTS (when available)
- 🧲 Magnet link, copy-to-clipboard, and .torrent file download
- 🌐 Torrent downloads proxied through Netlify (bypasses DNS blocks)

## Setup

1. Get a free TMDB API key: https://www.themoviedb.org/settings/api
2. Create `.env` file:
   ```
   TMDB_API_KEY=your_key_here
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run locally:
   ```bash
   npx netlify dev
   ```
5. Build:
   ```bash
   npm run build
   ```

## Deploy to Netlify

1. Push to GitHub
2. Import repo in Netlify
3. Add environment variable `TMDB_API_KEY` in site settings
4. Deploy!

## ⚠️ Disclaimer

This app interfaces with public movie databases. Downloading copyrighted content may be illegal in your jurisdiction. Use responsibly.