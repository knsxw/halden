# Halden Stories

A fictional climate publication’s interactive atlas. Plain HTML, CSS, inline SVG and JavaScript in `index.html`, served and built with Vite.

## Run

```sh
npm install
npm run dev
```

`npm run build` creates `dist/`. `npm run preview` previews the production build.

## Map data

`npm run generate:map` regenerates the inline SVG geometry from the checked-in source datasets in `data/`: US Atlas states-10m, World Atlas countries-10m (TopoJSON), and Natural Earth 1:50m lakes. The generator uses Lambert conformal conic, a least-squares fit to the brief’s four anchors, polygon simplification and small-island removal. Datasets: https://github.com/topojson/us-atlas, https://github.com/topojson/world-atlas, https://github.com/nvkelso/natural-earth-vector.

Media under `public/assets/` is supplied by the design brief. Fonts are Source Sans 3 and IBM Plex Mono via Google Fonts. All stories are fictional editorial examples.

## Interaction

Hover or focus a region to preview; click to open. Drag horizontally or use arrow buttons / arrow keys to change stories. Escape or Back returns to the map. Mobile uses bottom zone chips and vertically stacked story cards. Reduced-motion preferences use still images and immediate transitions.

Animation uses `window.haldenClock`, a Web Animation time source. For frame capture, pause it and assign `currentTime`. `window.halden` exposes navigation and state for inspection. When the clock is paused and sought, the video seeks to the same loop time; allow its seek to settle before capturing a frame.
