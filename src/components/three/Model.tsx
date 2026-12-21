import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { Product, ProductOption } from '../../types';

// Draco decoder files are copied to /public/draco by scripts/generate-models.mjs.
useGLTF.setDecoderPath('/draco/');

function resolveRole(mesh: THREE.Mesh): string | undefined {
  const role = mesh.userData?.role;
  if (typeof role === 'string' && role.length > 0) return role;
  if (mesh.name?.startsWith('role:')) return mesh.name.split(':')[1];
  return undefined;
}

/**
 * Applies the selected finish to the meshes that carry the matching role.
 * Materials are cloned per role so shared base materials are never mutated.
 */
export function applyModelFinish(
  root: THREE.Object3D,
  product: Product,
  colorId?: string,
  materialId?: string,
) {
  const custom = product.customize;
  if (!custom) return;

  const color: ProductOption | undefined =
    product.colors.find((option) => option.id === colorId) ??
    product.colors.find((option) => option.id === custom.defaultColor) ??
    product.colors[0];
  const materialOption: ProductOption | undefined =
    product.materialOptions?.find((option) => option.id === materialId) ??
    product.materialOptions?.find((option) => option.id === custom.defaultMaterial) ??
    product.materialOptions?.[0];

  const clones = new Map<string, THREE.MeshStandardMaterial>();

  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!(mesh as unknown as { isMesh?: boolean }).isMesh) return;
    const role = resolveRole(mesh);
    if (!role) return;

    let option: ProductOption | undefined;
    if (role === custom.colorRole && color) option = color;
    else if (custom.materialRole && role === custom.materialRole && materialOption) option = materialOption;
    if (!option) return;

    const source = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial | undefined;
    if (!source) return;

    const cacheKey = `${source.uuid}:${role}`;
    let clone = clones.get(cacheKey);
    if (!clone) {
      clone = source.clone();
      clones.set(cacheKey, clone);
    }

    clone.color.set(option.hex);
    if (typeof option.roughness === 'number') clone.roughness = option.roughness;
    if (typeof option.metalness === 'number') clone.metalness = option.metalness;
    else if (role === custom.colorRole) clone.metalness = 0;
    clone.needsUpdate = true;
    mesh.material = clone;
  });
}

type FurnitureModelProps = {
  url: string;
  product: Product;
  colorId?: string;
  materialId?: string;
};

/** Loads a compressed GLB and renders an isolated, finish-aware clone. */
export function FurnitureModel({ url, product, colorId, materialId }: FurnitureModelProps) {
  const gltf = useGLTF(url, '/draco/');
  const model = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if ((mesh as unknown as { isMesh?: boolean }).isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return clone;
  }, [gltf.scene]);

  useEffect(() => {
    applyModelFinish(model, product, colorId, materialId);
  }, [model, product, colorId, materialId]);

  return <primitive object={model} />;
}
