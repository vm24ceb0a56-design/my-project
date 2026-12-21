# design-kit

The four effect libraries from Cindy Zhu's "4 GitHub repos for insane design effects", installed at exact versions.
Rebuild with `npm ci` here. Her advice holds: these are WebGL-heavy, so use one per page, test on a real phone and
give it a `prefers-reduced-motion` fallback.

| Effect | What it is | Here |
|---|---|---|
| ShaderGradient (ruucm/shadergradient) | moving 3D gradient backgrounds, React | `@shadergradient/react` 2.4.20 (`ShaderGradientCanvas`, `ShaderGradient`) |
| Liquid Logo (paper-design/liquid-logo) | a logo as animated liquid metal | `@paper-design/shaders-react` 0.0.84 (`LiquidMetal`), the shader the app is built on. The app itself is not copied in: it is a Next.js demo under PolyForm Shield (not open source) and ships other brands' logos. For quick settings use the hosted demo at liquid.paper.design. Plain-JS core: `@paper-design/shaders` (also vendored in `saas-site/kit/vendor/paper-shaders`). |
| Liquid Glass JS (dashersw/liquid-glass-js) | Apple-style refracting glass panels, vanilla JS, MIT | `vendor/liquid-glass-js/` (`Container`, `Button`, `glass.css`), pinned in `SOURCE.txt`; needs `html2canvas` 1.4.1, installed here |
| React Three Fiber (pmndrs/react-three-fiber) | real interactive 3D as React components | `@react-three/fiber` 8.18.0, `@react-three/drei` 9.122.0, `three` 0.169.0 |

ShaderGradient, Paper's React shaders and React Three Fiber need a React project (react 18.3.1 here). The versions are held where ShaderGradient 2.4.20 works: it is built for three 0.169 and Fiber 8, and draws nothing on three 0.187. Liquid Glass
drops into plain HTML: load `html2canvas`, then `container.js` and `button.js`.

## Demo

`demo/` puts all four on one page in the Reelglass colours; each effect only runs while its section is on screen.
Build with `npm run demo`, then open `demo/dist/index.html` through any static server.
