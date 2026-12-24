# Plix Android TV: backend API changes

The app reads its API origin and internal `Host` header from the local `NATIVE_API_URL` and `NATIVE_API_HOST` values in `.env`. Keep TMDB, Jackett, qBittorrent and filesystem credentials on the server; the Android package must never contain those secrets. The existing Next.js API routes can be called at that origin directly.

## Existing endpoints used by the app

| Route | Current contract / use |
| --- | --- |
| `GET /api/tmdb/search?query=...` | Cross searches movies and shows, returns `{ results }` with `media_type`. Used by TV search. |
| `GET /api/tmdb/search-movie?query=&genreId=&year=&sortBy=&page=` | Movie search/discovery, returns `{ results, totalPages, totalResults }`. |
| `GET /api/tmdb/search-tv?query=&genreId=&year=&sortBy=&networkId=&page=` | TV search/discovery, same paging response. |
| `GET /api/jackett/search?q=...&type=movie\|tv` | Torrent candidates, including `magnetUrl`. |
| `POST /api/qbittorrent/add` | JSON `{ torrentId, title, magnetUrl, downloadPath }`. |
| `GET /api/qbittorrent/status` | Active torrent status. Current handler also removes completed torrents and their files. |
| `GET /api/tmdb/season?id=...&season=...` | TMDB season details, including episodes. |
| `GET /api/filesystem/list?path=...` | Directories beneath configured download directory. |
| `POST /api/filesystem/create-folder` | JSON `{ path, folderName }`. |
| `GET /api/filesystem/files?path=...` | Files/directories with size and modified time. |
| `DELETE /api/filesystem/files` | JSON `{ path }`, deletes file or directory recursively. |

## Routes to add for full feature parity

The web app fetches its home rows, genres and detail data in server components. Those functions are not API endpoints, so the native app cannot call them. Add these server routes (reuse `lib/tmdb.ts`; never expose `TMDB_API_KEY`):

- `GET /api/native/home` → `{ featured, rows: [{ name, type, items }] }`. Rows should match the web home: new releases/in theaters, trending movies, top movies, trending TV, top TV. Use `getFeaturedContent`, `getNewAndUpcoming`, `getTrendingMovies`, `getTopRatedMovies`, `getTrendingTvShows`, `getTopRatedTv`.
- `GET /api/native/[type]/[id]` (`type` is `movie` or `tv`) → detail object from `getTMDBDetails`, including credits, videos, seasons, similar and recommendations. Return 404 for missing detail.
- `GET /api/native/genres?type=movie|tv` → `{ genres }` from `getGenres`. Needed for the catalog filter UI.
- Keep `GET /api/tmdb/season` for the episode lists; the current native first pass displays seasons and can be extended to fetch each season's episodes through this route.

The native catalog UI should use the existing `search-movie` / `search-tv` routes. Support genre, year, sort, network, and pagination controls by sending the exact parameter names shown above. The web grid currently sends `genre`, `year`, and `sort` while the handlers read `genreId`, `year`, and `sortBy`; align those names (or accept aliases) so web and native filters behave consistently. The network parameter is `networkId` at the route but the TV grid currently sends `network`; align that too.

## Server and security follow-ups

- Add an allowlist/authentication boundary before exposing write operations (torrent add, folder creation and deletion) outside the web UI. “Home network only” is a network boundary, not request-level authorization.
- Fix path traversal handling in `/api/filesystem/list` and `/api/filesystem/create-folder` to use the same root containment check used by `/api/filesystem/files`.
- Make completed torrent cleanup explicit and configurable. The current `/api/qbittorrent/status` GET removes completed torrents with `deleteFiles=true`, which can delete the finished download when the native app polls status.
- Add a file-serving/streaming route only if the Android app should play downloaded media. The web app currently browses and deletes files but does not stream them.
- Return consistent JSON errors and set suitable cache headers on read-only TMDB routes. Existing server routes already keep Jackett/qBittorrent credentials server-side.

## Android TV setup

This project uses the `react-native-tvos` fork and Android Leanback launcher category. Build/sign an Android TV APK or AAB from `PlixTV/`; no phone/iOS target is part of the app. Update the banner/icon assets in `PlixTV/android/app/src/main/res` before distribution.
