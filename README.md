# OpenXNav project page

Static site for **OpenXNav: A Generalist Physical Agent for Any Open-World Navigation**.
GitHub Pages serves the cover clips and static assets. Cloudflare R2 serves the full demos. Serve its root over HTTP with support for byte ranges. No build step or Git LFS download is needed.

| Location | Contents |
| --- | --- |
| `index.html` | Page structure and resource links |
| `css/`, `js/` | Page layout, video controls and interactive route |
| `media/hero/` | Seven silent VP9 loops and matching posters |
| `media/delivery/` | Long-horizon posters and ten keyframes per language |
| `media/demos/en/`, `media/demos/zh/` | One poster per environment or task |
| `media/route/` | Satellite imagery and route coordinates |
| `media/logos/` | Affiliation marks |
| `vendor/` | Local dependencies and their licenses |

## Playback

The seven VP9 cover clips are local. The public R2 bucket supplies the silent MP4 files under `demos/{en,zh}/{id}.mp4` and `delivery/OpenXNav-21-{EN,ZH}-AV1-Silent.mp4`. The player uses `media.openxnav.dpdns.org` first. On a load error, a 3-second startup timeout or a 10-second stall during playback, it retries that video on the rate-limited `r2.dev` endpoint. Both hosts are configured in `js/app.js`.

The long-horizon video uses 1080p30 AV1. The other demos use H.264 at 720p30, except Garage → Plaza at 1080p60. The short demos already include the playback speedup.

The language toggle switches the video, poster and keyframes. Keep matching English and Chinese videos synchronized. The scene IDs and keyframe timestamps live in [app.js](js/app.js). If replacing a video, update its poster and the media version string. File names are case-sensitive.

The map follows the video clock and uses approximate positions inferred from footage, without measured GPS tracks. Selecting a numbered point or keyframe starts playback two seconds before the event. The outbound and return paths are offset for legibility.

## Credits

Satellite imagery from [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer), Esri, Vantor, Earthstar Geographics and the GIS community. Route data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

[MapLibre GL JS](vendor/maplibre/LICENSE.txt) renders the map with [Leaflet](vendor/leaflet/LICENSE) as the fallback. [Embla](vendor/embla/LICENSE) powers the carousel. The header uses [DM Sans](vendor/dm-sans/OFL.txt).
