# 3D Box Configurator Agent Handoff

## Current Goal

Build toward a Packhelp-style box editor using the available GLB model in this repo. The working source model is the six-face test model generated in `Test glb.jsx` from `public/test glb.glb`.

Use `Test glb.jsx` for the editor. Do not switch the active editor back to `Mailer-box-close.jsx` unless the user explicitly asks for that model.

## Current Implementation

- Next.js 16.2.7 app with React Three Fiber, Drei, and Three.js.
- `app/page.tsx` renders `components/editor/EditorShell.tsx`.
- `EditorShell` owns editor state for selected face, whole-box color, per-face logo design objects/layers, model scale, and wall-view target.
- `components/canvas3d/BoxViewer.tsx` is the client-only 3D viewer.
- `Test glb.jsx` renders six separate face meshes: front, right, left, top, back, bottom.
- Users can select faces from the 3D model or the face buttons.
- Users can set the whole-box color, upload multiple logos/images per face, select layers, drag them on the selected wall, scale them, rotate them, duplicate them, reorder front/back, remove them, and scale the model.

## Important Direction

- Packhelp-style interaction should stay wall-first: select a concrete wall/face, then add graphics to that wall.
- Reference behavior from Packhelp help: uploads can happen in 3D or wall view, but if uploaded in 3D a concrete wall must be selected first; graphics can later be turned, aligned, and reduced in size. Source: https://packhelp.com/help/topic/can-add-graphics-design/
- Editing should progress toward: select face -> upload logo/image -> place/edit it -> update the 3D face immediately.
- The uploaded image path currently composes a per-face canvas texture from the selected wall design state. It supports multiple draggable/scalable/rotatable image objects per face.
- The next major step should add Fabric.js + Zustand so editing happens in 2D face canvases and the resulting canvas becomes the Three.js texture.
- Keep Three.js as the visualization layer. Do not manipulate logo placement directly in Three.js once Fabric is added.

## Known Gaps

- No Fabric canvas yet; current wall editing is implemented with React state plus generated Three.js canvas textures.
- Drag/scale/rotate/layer ordering exists for image objects, but not full Fabric-style handles.
- No multiple design objects per face yet.
- No inside model yet; user said another model will be uploaded later.
- No PDF export, pricing, auth, or Shopify integration.

## Verification Commands

Run these after meaningful changes:

```txt
.\node_modules\.bin\tsc.cmd --noEmit
npm run lint
npm run build
```
