export const SHOWROOM_IDS = [
  'atlas-modular-sofa',
  'sora-lounge-chair',
  'milo-coffee-table',
  'lune-pendant-light',
  'ari-ceramic-vase',
] as const;

export type ShowroomProductId = (typeof SHOWROOM_IDS)[number];
