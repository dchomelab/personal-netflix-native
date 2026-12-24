# Plix Android TV

Native Android TV client for Plix, built with React Native TV (`react-native-tvos`). The project is rooted here and declares Android Leanback as required. Its API URL and internal Host header are configured locally through `.env`.

## Run

```sh
npm install
cp .env.example .env
# Set NATIVE_API_URL and NATIVE_API_HOST in .env for your home network.
npm start
# in another terminal, with an Android TV emulator/device available:
npm run android
```

Full home and details require the server routes described in [NATIVE_API.md](NATIVE_API.md). Existing routes for search, torrent operations, season details and download file management are reused.

`.env` is intentionally ignored by Git. Keep network-specific values there; only `.env.example` is safe to commit. TMDB, Jackett and qBittorrent credentials stay on the server and must not be added to this app's environment file.
