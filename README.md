# 🎬 Movie Torrent Finder

A React + Vite web app that searches movies via the public YTS API, displays posters and metadata, and lets you pick a torrent quality (720p / 1080p / 3D / 4K) and download the magnet link or `.torrent` file.

## 🚀 Local development

```bash
npm install
npm run dev
```

## 📦 Build

```bash
npm run build
```

## 🌐 Deploy to Netlify

1. Push this repo to GitHub.
2. In Netlify, click **New site from Git** → select your repo.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy. `netlify.toml` is already configured for SPA routing.

## ⚠️ Disclaimer

This app only interfaces with a public movie database API. Downloading copyrighted content may be illegal in your jurisdiction. Use responsibly.