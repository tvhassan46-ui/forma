import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { draco as dracoTransform } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';

// GLTFExporter expects FileReader in the browser. Node does not provide it.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = buffer;
        this.onloadend?.();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${Buffer.from(buffer).toString('base64')}`;
        this.onloadend?.();
      });
    }
  };
}

let counter = 0;
const material = (hex, roughness = 0.6, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color: hex, roughness, metalness, ...extra });

function add(group, geometry, mat, role, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = `role:${role}:${counter++}`;
  mesh.userData.role = role;
  group.add(mesh);
  return mesh;
}

const rbox = (w, h, d, radius = 0.04, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, radius);

/* ------------------------------------------------------------------ */
/* Sora Lounge Chair                                                   */
/* ------------------------------------------------------------------ */
function buildSora() {
  const group = new THREE.Group();
  group.name = 'SoraLoungeChair';
  const wood = material(0xb58b62, 0.56, 0.0);
  const fabric = material(0xe6ded0, 0.94, 0.0);

  // Four tapered legs
  for (const x of [-0.36, 0.36]) {
    for (const z of [-0.31, 0.3]) {
      add(group, new THREE.CylinderGeometry(0.022, 0.016, 0.34, 16), wood, 'wood', { pos: [x, 0.17, z], rot: [z > 0 ? 0.05 : -0.04, 0, x > 0 ? 0.04 : -0.04] });
    }
  }
  // Seat rails
  for (const x of [-0.35, 0.35]) add(group, rbox(0.045, 0.06, 0.7, 0.018, 2), wood, 'wood', { pos: [x, 0.31, 0] });
  for (const z of [-0.33, 0.33]) add(group, rbox(0.71, 0.06, 0.045, 0.018, 2), wood, 'wood', { pos: [0, 0.31, z] });
  // Arm rails, gently pitched
  for (const x of [-0.39, 0.37]) {
    add(group, rbox(0.064, 0.046, 0.86, 0.023, 3), wood, 'wood', { pos: [x, 0.635, -0.01], rot: [-0.035, 0, 0] });
    add(group, rbox(0.045, 0.3, 0.045, 0.018, 2), wood, 'wood', { pos: [x, 0.49, 0.36], rot: [0.06, 0, 0] });
    add(group, rbox(0.048, 0.42, 0.048, 0.02, 2), wood, 'wood', { pos: [x, 0.52, -0.35], rot: [-0.1, 0, 0] });
  }
  // Back frame rail
  add(group, rbox(0.74, 0.06, 0.05, 0.022, 2), wood, 'wood', { pos: [0, 0.73, -0.38], rot: [-0.1, 0, 0] });

  // Seat cushion
  add(group, rbox(0.64, 0.15, 0.63, 0.06, 6), fabric, 'upholstery', { pos: [0, 0.405, 0.02], rot: [-0.025, 0, 0] });
  // Back cushion
  add(group, rbox(0.64, 0.45, 0.16, 0.065, 6), fabric, 'upholstery', { pos: [0, 0.655, -0.265], rot: [-0.17, 0, 0] });
  // Lumbar cushion
  add(group, rbox(0.46, 0.25, 0.13, 0.06, 5), fabric, 'upholstery', { pos: [0.01, 0.555, -0.1], rot: [-0.32, 0, 0.02] });

  group.scale.setScalar(0.95);
  group.updateMatrixWorld(true);
  return group;
}

/* ------------------------------------------------------------------ */
/* Milo Coffee Table                                                   */
/* ------------------------------------------------------------------ */
function buildMilo() {
  const group = new THREE.Group();
  group.name = 'MiloCoffeeTable';
  const stone = material(0xd8c8b3, 0.82, 0.0);
  const wood = material(0xb58b62, 0.56, 0.0);

  // Thick honed stone top, softly rounded edge
  add(group, new THREE.CylinderGeometry(0.465, 0.465, 0.04, 72, 1, false), stone, 'stone', { pos: [0, 0.345, 0] });
  add(group, new THREE.CylinderGeometry(0.48, 0.455, 0.035, 72, 1, false), stone, 'stone', { pos: [0, 0.307, 0] });

  // Three turned legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(a) * 0.31;
    const z = Math.sin(a) * 0.31;
    add(group, new THREE.CylinderGeometry(0.088, 0.075, 0.29, 32), wood, 'wood', { pos: [x, 0.145, z], rot: [0, i * 0.7, 0] });
    add(group, new THREE.CylinderGeometry(0.06, 0.07, 0.02, 32), wood, 'wood', { pos: [x, 0.012, z] });
  }
  // Subtle cross stretcher
  add(group, new THREE.CylinderGeometry(0.022, 0.022, 0.5, 16), wood, 'wood', { pos: [0, 0.13, 0], rot: [0, 0, Math.PI / 2] });
  return group;
}

/* ------------------------------------------------------------------ */
/* Lune Pendant Light                                                  */
/* ------------------------------------------------------------------ */
function buildLune() {
  const group = new THREE.Group();
  group.name = 'LunePendantLight';
  const brass = material(0xb08b55, 0.32, 0.85);
  const opal = material(0xfff4e0, 0.35, 0.0, { emissive: new THREE.Color(0xffe2b8), emissiveIntensity: 0.35 });
  const cord = material(0x3a342d, 0.9, 0.0);

  // Ceiling canopy at the origin (top of cord)
  add(group, new THREE.CylinderGeometry(0.062, 0.07, 0.026, 32), brass, 'metal', { pos: [0, -0.013, 0] });
  add(group, new THREE.CylinderGeometry(0.012, 0.012, 0.035, 16), brass, 'metal', { pos: [0, -0.04, 0] });
  // Braided cord
  add(group, new THREE.CylinderGeometry(0.006, 0.006, 0.9, 12), cord, 'cord', { pos: [0, -0.49, 0] });
  // Upper cap
  add(group, new THREE.CylinderGeometry(0.035, 0.05, 0.07, 32), brass, 'metal', { pos: [0, -0.95, 0] });
  // Opal globe
  add(group, new THREE.SphereGeometry(0.17, 48, 32), opal, 'opal', { pos: [0, -1.085, 0] });
  // Brass ring around the globe
  const ring = add(group, new THREE.TorusGeometry(0.235, 0.018, 20, 96), brass, 'metal', { pos: [0, -1.07, 0], rot: [Math.PI / 2, 0, 0] });
  ring.scale.set(1, 0.9, 1);
  // Fine spokes holding the globe
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(a) * 0.115;
    const z = Math.sin(a) * 0.115;
    add(group, new THREE.CylinderGeometry(0.007, 0.007, 0.16, 10), brass, 'metal', { pos: [x * 1.35, -0.955, z * 1.35], rot: [Math.sin(a) * 0.72, 0, -Math.cos(a) * 0.72] });
  }
  return group;
}

/* ------------------------------------------------------------------ */
/* Ari Ceramic Vase                                                    */
/* ------------------------------------------------------------------ */
function buildAri() {
  const group = new THREE.Group();
  group.name = 'AriCeramicVase';
  const glaze = material(0xd8cbb9, 0.9, 0.0);

  const pts = [
    [0.001, 0.0],
    [0.085, 0.0],
    [0.105, 0.015],
    [0.142, 0.075],
    [0.168, 0.17],
    [0.178, 0.27],
    [0.165, 0.36],
    [0.135, 0.44],
    [0.098, 0.5],
    [0.072, 0.555],
    [0.062, 0.615],
    [0.064, 0.67],
    [0.078, 0.7],
    [0.074, 0.71],
    [0.055, 0.7],
    [0.044, 0.665],
    [0.043, 0.62],
    [0.055, 0.55],
    [0.082, 0.49],
    [0.118, 0.43],
    [0.145, 0.35],
    [0.155, 0.27],
    [0.146, 0.18],
    [0.122, 0.095],
    [0.085, 0.045],
    [0.001, 0.035],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const lathe = new THREE.LatheGeometry(pts, 64);
  lathe.computeVertexNormals();
  add(group, lathe, glaze, 'glaze');
  // A quiet hand-incised band near the shoulder
  add(group, new THREE.TorusGeometry(0.096, 0.004, 8, 64), glaze, 'glaze', { pos: [0, 0.51, 0], rot: [Math.PI / 2, 0, 0] });
  return group;
}

/* ------------------------------------------------------------------ */
/* Atlas Modular Sofa                                                  */
/* ------------------------------------------------------------------ */
function buildAtlas() {
  const group = new THREE.Group();
  group.name = 'AtlasModularSofa';
  const wood = material(0xb58b62, 0.56, 0.0);
  const linen = material(0xe6ded0, 0.94, 0.0);

  // Recessed plinth
  add(group, rbox(3.14, 0.13, 1.02, 0.035, 4), wood, 'wood', { pos: [0, 0.085, 0] });
  // Three seat bases and cushions
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.98;
    add(group, rbox(0.95, 0.2, 0.92, 0.05, 5), linen, 'upholstery', { pos: [x, 0.31, 0.06] });
    // Back cushions, slightly reclined
    add(group, rbox(0.95, 0.43, 0.24, 0.075, 6), linen, 'upholstery', { pos: [x, 0.61, -0.3], rot: [-0.16, 0, 0] });
  }
  // Arms
  for (const x of [-1.57, 1.57]) add(group, rbox(0.25, 0.55, 1.08, 0.075, 6), linen, 'upholstery', { pos: [x, 0.42, 0.01] });
  // Back shell
  add(group, rbox(3.16, 0.5, 0.16, 0.05, 4), linen, 'upholstery', { pos: [0, 0.54, -0.45] });
  // Loose cushions
  add(group, rbox(0.5, 0.34, 0.15, 0.07, 5), linen, 'upholstery', { pos: [-0.72, 0.62, -0.08], rot: [-0.35, 0.14, 0.12] });
  add(group, rbox(0.46, 0.31, 0.15, 0.07, 5), linen, 'upholstery', { pos: [0.78, 0.61, -0.09], rot: [-0.32, -0.12, -0.1] });
  return group;
}

/* ------------------------------------------------------------------ */
/* Export + Draco compression                                          */
/* ------------------------------------------------------------------ */
const dracoEncoder = await draco3d.createEncoderModule();
const dracoDecoder = await draco3d.createDecoderModule();

const io = new NodeIO()
  .registerExtensions([KHRDracoMeshCompression])
  .registerDependencies({
    'draco3d.encoder': dracoEncoder,
    'draco3d.decoder': dracoDecoder,
  });

const exporter = new GLTFExporter();
const jobs = [
  ['furniture/sora-lounge-chair.glb', buildSora],
  ['furniture/milo-coffee-table.glb', buildMilo],
  ['lighting/lune-pendant-light.glb', buildLune],
  ['decor/ari-ceramic-vase.glb', buildAri],
  ['furniture/atlas-modular-sofa.glb', buildAtlas],
];

for (const [rel, build] of jobs) {
  const target = join(process.cwd(), 'public', 'models', rel);
  await mkdir(dirname(target), { recursive: true });
  const scene = build();
  const glb = await exporter.parseAsync(scene, { binary: true, onlyVisible: false });
  const raw = Buffer.from(glb);
  const tmp = join('/tmp', `forma-${rel.replaceAll('/', '-')}`);
  await writeFile(tmp, raw);

  try {
    const document = await io.read(tmp);
    document.createExtension(KHRDracoMeshCompression).setRequired(true);
    await document.transform(dracoTransform({ method: 'edgebreaker', encodeSpeed: 5, decodeSpeed: 5 }));
    await io.write(target, document);
    console.log(`${rel}: ${(raw.length / 1024).toFixed(0)} KB -> ${((await readFile(target)).length / 1024).toFixed(0)} KB (Draco)`);
  } catch (error) {
    console.warn(`Draco compression failed for ${rel}; kept uncompressed GLB.`, error.message);
    await writeFile(target, raw);
    console.log(`${rel}: ${(raw.length / 1024).toFixed(0)} KB (uncompressed)`);
  }
}

// Draco decoder files for the browser. Served from /public/draco.
const decoderDir = join(process.cwd(), 'public', 'draco');
await mkdir(decoderDir, { recursive: true });
for (const name of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
  await copyFile(join(process.cwd(), 'node_modules', 'three', 'examples', 'jsm', 'libs', 'draco', 'gltf', name), join(decoderDir, name));
}
console.log('Draco browser decoders copied to public/draco.');
