# FORMA 3D assets

Models are split by room use. A product shows the 3D badge and viewer only when its `model` path in `src/data/products.ts` points to a real file here.

```
/public/models/
  /furniture/   sora-lounge-chair.glb, milo-coffee-table.glb, atlas-modular-sofa.glb
  /lighting/    lune-pendant-light.glb
  /decor/       ari-ceramic-vase.glb
  /interiors/   reserved for full room shells
```

Conventions:

- Units are metres. Floor pieces sit on `y = 0`; the pendant hangs from `y = 0` at its ceiling canopy.
- Files are Draco-compressed GLB. The browser decoder lives in `/public/draco/`.
- Mesh names start with `role:<role>:`. The viewer changes colour/material only on matching roles, for example `role:upholstery:*` and `role:wood:*`.
- To add a model: put the GLB in the correct folder, set `model` (and `customize` when finishes are supported) on the product, then run `npm run typecheck`.
- To regenerate the bundled models: `npm run models`.
