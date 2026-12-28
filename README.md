# Harsh Khamkar — Immersive 3D Portfolio

An interactive, scroll-driven 3D portfolio built with **React**, **Vite**, **Three.js**, and **GSAP ScrollTrigger**, faithfully adapted from the uploaded 30-second video reference to Harsh Khamkar's verified profile, research, internships, and GitHub repositories.

## Highlights
- **Space Opening (`t=0–10s`):** 13K GPU particle star → spiral galaxy → `HARSH.` morph over a glowing cobalt Earth horizon, `WHY ME?` warp-speed particle tunnel & 5-node golden constellation, `I BUILD PRACTICAL SYSTEMS WITH AI`, `FROM MUMBAI` aerial artery map, and `BY NIGHT, I CREATE.` twilight street canyon.
- **Furnished Cobalt-and-Oak 3D Studio (`t=11–25s`):** Interactive raycastable camera stops covering `COME IN.`, `CV`, `LOOT`, `WEBSITES`, `BUSINESS`, `ARTICLES`, `AWARDS`, `CONTACT` (red vintage typewriter → validated `mailto:`), `RESOURCES` (bookshelf + drawers), `MEET` (striped rug + chessboard), and `ABOUT` (panoramic golden-hour city window).
- **Editorial Closing (`t=26–30s`):** `Stay close` tilted social cards (LinkedIn, Instagram, GitHub), 3D flipping black-and-gold **Jack of all trades** playing card with mirrored portrait (`Master of one. That one is AI.` on back), vibrant bento grid, and `↻ Replay Intro`.
- **Simple View:** Accessible non-WebGL recruiter summary containing every verified section, project link, and downloadable 1-page CV (`public/documents/cv.pdf`).
- **Rendering:** Poly Haven CC0 PBR textures (`painted_plaster_wall`, `wood_table_001`), `golden_hour_1k.hdr` IBL (`HDRLoader` + `PMREMGenerator`), `potted_plant_04` GLTF, `PCFSoftShadowMap`, selective `UnrealBloomPass` + `OutputPass` (`ACESFilmicToneMapping`), GPU dust motes, and responsive desktop/tablet/mobile quality tiers.

## Local Development
```bash
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
npm run preview  # preview dist/ locally
```

## Documentation
- [AGENTS.md](./AGENTS.md) — full video reference breakdown & verified profile spec
- [CREDITS.md](./CREDITS.md) — library, font, and CC0 asset credits
