# CubeCamp

A Vite and React cube training app. The learning path is the home page.

## Run locally

Use Node 22.12+ and npm. Run `npm ci` followed by `npm run dev`. The app uses hash navigation, so static hosting at the origin root works. Build with `npm run build`, then serve the contents of `dist` over HTTPS. The dev server on localhost also supports camera access. A phone using an ordinary HTTP LAN address will need HTTPS to use the camera.

- `npm test` checks the move engine, course structure, last-layer algorithms, invalid states and 30 randomized solves.
- `npm run test:browser` builds the app and exercises it in installed Chrome. Camera fixtures use generated streams. Browser screenshots are in `.taste-skill`.
- `npm run catalog` refreshes the saved product catalog. Review prices before deploying. Shoppers can also refresh visible listings in the browser.
- `npm run cases` rebuilds the case data. The source labels the Y permutation as U, so the generator corrects that name.
- `node scripts/render.mjs` optionally regenerates the six cube illustrations with Rust and Sharp. The prebuilt assets are included.

## How training works

Choose the puzzle and event, then use Change method. The standard 3×3 path follows the eight stages in the [Rubik’s beginner guide](https://rubiks.com/solve-guide). Some move choices differ, including a T permutation for placing the yellow corners. Course durations are estimates. Courses include practice with [J Perm’s reference material](https://jperm.net/) and the [Speedsolving method index](https://www.speedsolving.com/wiki/index.php/List_of_methods).

Advanced paths offer a recommended or custom stage order. Shared cases count once, so marking a two-look case also marks the identical full-set case. The progress ring counts unique tasks. The segmented bar shows progress within each stage. The searchable algorithm library includes 41 front-right F2L cases, 57 OLL and 21 PLL cases. Uncommon methods labeled as reference checklists use an external reference and a general practice plan. Use Add method for unlisted variants. The catalog is not exhaustive. Larger blindfolded and advanced methods are introductions.

Progress, method selection, practice dates and solve times use localStorage for this browser and origin. There is no account or cloud sync. Clearing site data removes progress. The timer uses random practice moves and trimmed rolling averages. It is not a competition scramble generator.

## 3×3 solver

A worker runs [min2phase.js](https://github.com/cs0x7f/min2phase.js) with a 21- or 20-move cap. Each answer is replayed before display. The 20-move option counts a half turn as one move, may need longer to search, and does not guarantee the shortest solution. Manual entry uses the common white-up, green-front color scheme.

The [OpenCV.js](https://docs.opencv.org/4.x/dd/d00/tutorial_js_video_display.html) bundle loads only when the camera is started. Nine center patches are sampled from each face. The user aligns the face manually, confirms the orientation and corrects any color mistakes. The center is fixed to the requested face. Lighting, glare, unusual sticker colors and camera processing can affect the readings. Frames remain on the device.

## Catalog and credits

Products and prices come from [SpeedCubeShop](https://speedcubeshop.com/) and [TheCubicle](https://www.thecubicle.com/). Product photos load from the retailer CDN. A local cube illustration is the fallback. Prices use the first available variant in USD and exclude taxes and shipping. Refreshing fetches retailer data directly and keeps the previous price for failed requests.

Algorithm data comes from [@moishy/algsets](https://www.npmjs.com/package/@moishy/algsets) and SpeedCubeDB. Notices are in public. Vite also emits dependency license information in dist/.vite.
