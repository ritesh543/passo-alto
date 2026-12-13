# Passo Alto

[Open the interactive scene](https://ritesh543.github.io/passo-alto/)

A Ferrari 458 parked outside a mountain villa at sunset. Explore the winding road, terrace and pine forest with a free-fly camera. Use a desktop browser with WebGL 2 and hardware acceleration.

![The villa and the Ferrari at sunset](shots/01-Villa.png)

## Camera

| Input | Movement |
| --- | --- |
| Drag | Look around |
| W A S D | Fly forward, left, back or right |
| Q and E | Descend and ascend |
| Left Shift | Fly faster |
| Scroll | Move along the view direction |

## Screenshots

[Villa entrance](shots/01-Villa.png) · [Sunset](shots/02-Sunset.png) · [Mountain road](shots/03-Mountain-road.png)

## Rendering

The terrain covers 100 × 102 meters. The distant mountains are a panorama generated with `ridge.cpp`. The Three.js renderer combines a prefiltered HDR reflection map, a directional shadow map and physically based materials. It lowers the resolution while the camera moves and refines the image once it stops.

See [asset credits and licenses](credits.txt) for the car, third-party models, sky and textures.

## Development

The committed `index.html`, `bundle.js` and `scene/` files work directly from a static server. GitHub Pages serves the root of `gh-pages`. To deploy a tested build, commit the updated bundle and assets to `main`, then run `git push origin main main:gh-pages`.

Run `npm ci` and `npm run build` with Node.js and Python 3 installed. The build updates the browser bundle and produces a local preview in `live/` and a self-contained `../Passo-Alto.html`. Use `npm start` to serve the preview on port 3000.

With Chromium and Playwright for Python installed, run `npm test` against the local preview. Set `URL` to test a different deployment. Run `OFFLINE=1 python3 capture.py 2560 3 1 2` to render the three screenshots from the standalone file into `/tmp/p0.png` through `/tmp/p2.png`.
