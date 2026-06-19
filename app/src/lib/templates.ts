/* ===================================
   BlockForge AI — Template Builds
   Fallback builds when AI fails
   =================================== */

import type { BuildPlan, Block } from './types';

// Helper: generate a simple rectangular structure
function box(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, type: string): Block[] {
  const blocks: Block[] = [];
  for (let x = x1; x <= x2; x++)
    for (let y = y1; y <= y2; y++)
      for (let z = z1; z <= z2; z++)
        blocks.push({ x, y, z, type });
  return blocks;
}

// Helper: hollow box (walls only)
function hollowBox(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, type: string): Block[] {
  const blocks: Block[] = [];
  for (let x = x1; x <= x2; x++)
    for (let y = y1; y <= y2; y++)
      for (let z = z1; z <= z2; z++) {
        const isWall = x === x1 || x === x2 || z === z1 || z === z2;
        const isFloor = y === y1;
        const isCeiling = y === y2;
        if (isWall || isFloor || isCeiling)
          blocks.push({ x, y, z, type });
      }
  return blocks;
}

// Helper: cylinder
function cylinder(cx: number, cy: number, cz: number, radius: number, height: number, type: string): Block[] {
  const blocks: Block[] = [];
  for (let y = cy; y < cy + height; y++)
    for (let x = cx - radius; x <= cx + radius; x++)
      for (let z = cz - radius; z <= cz + radius; z++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= radius * radius)
          blocks.push({ x, y, z, type });
      }
  return blocks;
}

// Helper: hollow cylinder (tower)
function hollowCylinder(cx: number, cy: number, cz: number, radius: number, height: number, type: string): Block[] {
  const blocks: Block[] = [];
  const innerR = radius - 1;
  for (let y = cy; y < cy + height; y++)
    for (let x = cx - radius; x <= cx + radius; x++)
      for (let z = cz - radius; z <= cz + radius; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = dx * dx + dz * dz;
        if (dist <= radius * radius && (dist > innerR * innerR || y === cy))
          blocks.push({ x, y, z, type });
      }
  return blocks;
}

// Helper: pyramid
function pyramid(cx: number, cy: number, cz: number, baseSize: number, type: string): Block[] {
  const blocks: Block[] = [];
  let size = baseSize;
  let y = cy;
  while (size > 0) {
    const half = Math.floor(size / 2);
    for (let x = cx - half; x <= cx + half; x++)
      for (let z = cz - half; z <= cz + half; z++)
        blocks.push({ x, y, z, type });
    size -= 2;
    y++;
  }
  return blocks;
}

/* ─── Template: Medieval Castle ─── */
export function generateCastle(): BuildPlan {
  const blocks: Block[] = [];

  // Foundation
  blocks.push(...box(-8, 0, -8, 8, 0, 8, 'stone_bricks'));

  // Walls
  blocks.push(...hollowBox(-8, 1, -8, 8, 6, 8, 'stone_bricks'));

  // Corner towers
  for (const [tx, tz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
    blocks.push(...hollowCylinder(tx, 0, tz, 3, 10, 'cobblestone'));
    // Tower cap
    blocks.push(...cylinder(tx, 10, tz, 3, 1, 'dark_oak_planks'));
    blocks.push(...cylinder(tx, 11, tz, 2, 1, 'dark_oak_planks'));
  }

  // Battlements
  for (let x = -7; x <= 7; x += 2) {
    blocks.push({ x, y: 7, z: -8, type: 'stone_bricks' });
    blocks.push({ x, y: 7, z: 8, type: 'stone_bricks' });
  }
  for (let z = -7; z <= 7; z += 2) {
    blocks.push({ x: -8, y: 7, z, type: 'stone_bricks' });
    blocks.push({ x: 8, y: 7, z, type: 'stone_bricks' });
  }

  // Keep (central building)
  blocks.push(...hollowBox(-3, 1, -3, 3, 8, 3, 'stone_bricks'));
  blocks.push(...box(-3, 8, -3, 3, 8, 3, 'dark_oak_planks'));
  // Roof
  blocks.push(...pyramid(0, 9, 0, 8, 'dark_oak'));

  // Gate
  for (let y = 1; y <= 4; y++)
    for (let x = -1; x <= 1; x++) {
      const idx = blocks.findIndex(b => b.x === x && b.y === y && b.z === -8);
      if (idx !== -1) blocks.splice(idx, 1);
    }
  blocks.push({ x: -2, y: 4, z: -8, type: 'stone_bricks' });
  blocks.push({ x: 2, y: 4, z: -8, type: 'stone_bricks' });

  // Torches / lanterns
  blocks.push({ x: -2, y: 3, z: -9, type: 'lantern' });
  blocks.push({ x: 2, y: 3, z: -9, type: 'lantern' });

  return {
    name: 'Medieval Castle',
    description: 'A fortified medieval castle with corner towers and battlements',
    dimensions: { width: 17, height: 14, depth: 17 },
    palette: ['stone_bricks', 'cobblestone', 'dark_oak_planks', 'dark_oak', 'lantern'],
    blocks,
    assemblyPattern: 'layer_by_layer',
    cameraWaypoints: [
      { position: [25, 20, 25], target: [0, 5, 0], duration: 3 },
      { position: [-5, 8, -20], target: [0, 4, 0], duration: 3 },
      { position: [0, 18, 0], target: [0, 5, 0], duration: 3 },
      { position: [30, 15, -10], target: [0, 5, 0], duration: 4 },
    ],
  };
}

/* ─── Template: Floating Island ─── */
export function generateFloatingIsland(): BuildPlan {
  const blocks: Block[] = [];

  // Island base (inverted dome shape)
  for (let y = -5; y <= 0; y++) {
    const radius = Math.floor(6 + y * 0.8);
    for (let x = -radius; x <= radius; x++)
      for (let z = -radius; z <= radius; z++) {
        if (x * x + z * z <= radius * radius) {
          const type = y === 0 ? 'grass' : y > -3 ? 'dirt' : 'stone';
          blocks.push({ x, y, z, type });
        }
      }
  }

  // Hanging stalactites
  for (const [sx, sz] of [[0, 0], [-3, 2], [2, -3], [3, 3]]) {
    const len = Math.floor(Math.random() * 3) + 2;
    for (let y = -6; y > -6 - len; y--)
      blocks.push({ x: sx, y, z: sz, type: 'stone' });
  }

  // Tree
  blocks.push(...box(0, 1, 0, 0, 5, 0, 'oak_log'));
  for (let x = -2; x <= 2; x++)
    for (let z = -2; z <= 2; z++)
      for (let y = 4; y <= 6; y++) {
        if (Math.abs(x) + Math.abs(z) < 4 && !(x === 0 && z === 0 && y < 5))
          blocks.push({ x, y, z, type: 'leaves' });
      }
  blocks.push({ x: 0, y: 7, z: 0, type: 'leaves' });

  // Small house
  blocks.push(...hollowBox(-5, 1, -4, -2, 4, -1, 'oak_planks'));
  blocks.push(...box(-5, 4, -4, -2, 5, -1, 'dark_oak_planks'));
  // Door
  const doorIdx = blocks.findIndex(b => b.x === -2 && b.y === 1 && b.z === -2);
  if (doorIdx !== -1) blocks.splice(doorIdx, 1);
  const doorIdx2 = blocks.findIndex(b => b.x === -2 && b.y === 2 && b.z === -2);
  if (doorIdx2 !== -1) blocks.splice(doorIdx2, 1);

  // Flowers on grass
  for (const [fx, fz] of [[3, 1], [1, 3], [-1, 4], [4, -2]]) {
    blocks.push({ x: fx, y: 1, z: fz, type: 'flowering_leaves' });
  }

  // Lantern
  blocks.push({ x: -1, y: 2, z: -1, type: 'lantern' });

  return {
    name: 'Floating Island',
    description: 'A magical floating island with a tree, small house, and hanging stalactites',
    dimensions: { width: 14, height: 14, depth: 14 },
    palette: ['grass', 'dirt', 'stone', 'oak_log', 'leaves', 'oak_planks', 'dark_oak_planks', 'lantern'],
    blocks,
    assemblyPattern: 'cascade',
    cameraWaypoints: [
      { position: [20, 10, 20], target: [0, 0, 0], duration: 3 },
      { position: [0, -10, 15], target: [0, -3, 0], duration: 3 },
      { position: [-15, 8, 0], target: [0, 2, 0], duration: 3 },
      { position: [18, 12, -5], target: [0, 2, 0], duration: 4 },
    ],
  };
}

/* ─── Template: Tower ─── */
export function generateTower(): BuildPlan {
  const blocks: Block[] = [];

  // Foundation
  blocks.push(...cylinder(0, 0, 0, 4, 1, 'stone_bricks'));

  // Main shaft
  blocks.push(...hollowCylinder(0, 1, 0, 4, 15, 'stone_bricks'));

  // Floor plates every 5 blocks
  for (const floorY of [5, 10]) {
    blocks.push(...cylinder(0, floorY, 0, 3, 1, 'oak_planks'));
  }

  // Windows
  for (const wy of [3, 8, 13]) {
    for (const [wx, wz] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
      const wIdx = blocks.findIndex(b => b.x === wx && b.y === wy && b.z === wz);
      if (wIdx !== -1) { blocks.splice(wIdx, 1); blocks.push({ x: wx, y: wy, z: wz, type: 'glass' }); }
    }
  }

  // Top platform
  blocks.push(...cylinder(0, 16, 0, 5, 1, 'stone_bricks'));

  // Battlements on top
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
    const bx = Math.round(Math.cos(angle) * 5);
    const bz = Math.round(Math.sin(angle) * 5);
    blocks.push({ x: bx, y: 17, z: bz, type: 'stone_bricks' });
  }

  // Roof cone
  for (let y = 17; y <= 22; y++) {
    const r = Math.max(0, 4 - (y - 17));
    blocks.push(...cylinder(0, y, 0, r, 1, 'dark_oak'));
  }
  blocks.push({ x: 0, y: 23, z: 0, type: 'glowstone' });

  return {
    name: 'Wizard Tower',
    description: 'A tall stone tower with a glowing beacon top',
    dimensions: { width: 11, height: 24, depth: 11 },
    palette: ['stone_bricks', 'oak_planks', 'glass', 'dark_oak', 'glowstone'],
    blocks,
    assemblyPattern: 'spiral',
    cameraWaypoints: [
      { position: [20, 12, 20], target: [0, 10, 0], duration: 3 },
      { position: [0, 5, -15], target: [0, 8, 0], duration: 3 },
      { position: [-12, 25, 12], target: [0, 15, 0], duration: 3 },
      { position: [25, 18, 0], target: [0, 10, 0], duration: 4 },
    ],
  };
}

/* ─── Template: Japanese Pagoda ─── */
export function generatePagoda(): BuildPlan {
  const blocks: Block[] = [];

  // Foundation
  blocks.push(...box(-6, 0, -6, 6, 0, 6, 'stone_bricks'));

  // Build 3 tiers
  const tiers = [
    { base: 1, size: 5, height: 5 },
    { base: 6, size: 4, height: 4 },
    { base: 10, size: 3, height: 3 },
  ];

  for (const tier of tiers) {
    const s = tier.size;
    // Walls
    blocks.push(...hollowBox(-s, tier.base, -s, s, tier.base + tier.height - 1, s, 'oak_planks'));

    // Roof overhang
    const roofY = tier.base + tier.height;
    for (let x = -s - 1; x <= s + 1; x++)
      for (let z = -s - 1; z <= s + 1; z++)
        blocks.push({ x, y: roofY, z, type: 'dark_oak' });

    // Roof edges (upturned)
    for (let x = -s - 2; x <= s + 2; x++) {
      blocks.push({ x, y: roofY, z: -s - 2, type: 'dark_oak' });
      blocks.push({ x, y: roofY, z: s + 2, type: 'dark_oak' });
    }
    for (let z = -s - 2; z <= s + 2; z++) {
      blocks.push({ x: -s - 2, y: roofY, z, type: 'dark_oak' });
      blocks.push({ x: s + 2, y: roofY, z, type: 'dark_oak' });
    }

    // Corner lanterns
    blocks.push({ x: -s - 2, y: roofY - 1, z: -s - 2, type: 'lantern' });
    blocks.push({ x: s + 2, y: roofY - 1, z: -s - 2, type: 'lantern' });
    blocks.push({ x: -s - 2, y: roofY - 1, z: s + 2, type: 'lantern' });
    blocks.push({ x: s + 2, y: roofY - 1, z: s + 2, type: 'lantern' });
  }

  // Spire
  for (let y = 14; y <= 17; y++)
    blocks.push({ x: 0, y, z: 0, type: 'gold' });
  blocks.push({ x: 0, y: 18, z: 0, type: 'glowstone' });

  return {
    name: 'Japanese Pagoda',
    description: 'A three-tier Japanese pagoda with upturned roof edges and lanterns',
    dimensions: { width: 15, height: 19, depth: 15 },
    palette: ['stone_bricks', 'oak_planks', 'dark_oak', 'lantern', 'gold', 'glowstone'],
    blocks,
    assemblyPattern: 'layer_by_layer',
    cameraWaypoints: [
      { position: [22, 14, 22], target: [0, 8, 0], duration: 3 },
      { position: [-8, 6, -18], target: [0, 6, 0], duration: 3 },
      { position: [0, 22, 15], target: [0, 10, 0], duration: 3 },
      { position: [25, 10, 0], target: [0, 8, 0], duration: 4 },
    ],
  };
}

/* ─── Template: Simple House ─── */
export function generateHouse(): BuildPlan {
  const blocks: Block[] = [];

  // Foundation
  blocks.push(...box(-4, 0, -3, 4, 0, 3, 'cobblestone'));

  // Walls
  blocks.push(...hollowBox(-4, 1, -3, 4, 4, 3, 'oak_planks'));

  // Roof (A-frame)
  for (let layer = 0; layer < 4; layer++) {
    const z1 = -4 + layer;
    const z2 = 4 - layer;
    const y = 5 + layer;
    for (let x = -5; x <= 5; x++) {
      blocks.push({ x, y, z: z1, type: 'dark_oak_planks' });
      if (z1 !== z2) blocks.push({ x, y, z: z2, type: 'dark_oak_planks' });
    }
  }
  for (let x = -5; x <= 5; x++)
    blocks.push({ x, y: 9, z: 0, type: 'dark_oak_planks' });

  // Chimney
  blocks.push(...box(3, 5, 2, 3, 10, 2, 'bricks'));

  // Door
  for (let y = 1; y <= 3; y++) {
    const dIdx = blocks.findIndex(b => b.x === 0 && b.y === y && b.z === -3);
    if (dIdx !== -1) blocks.splice(dIdx, 1);
  }

  // Windows
  for (const [wx, wz] of [[3, -3], [-3, -3]]) {
    const wIdx = blocks.findIndex(b => b.x === wx && b.y === 2 && b.z === wz);
    if (wIdx !== -1) { blocks.splice(wIdx, 1); blocks.push({ x: wx, y: 2, z: wz, type: 'glass' }); }
    const wIdx2 = blocks.findIndex(b => b.x === wx && b.y === 3 && b.z === wz);
    if (wIdx2 !== -1) { blocks.splice(wIdx2, 1); blocks.push({ x: wx, y: 3, z: wz, type: 'glass' }); }
  }

  // Lanterns by door
  blocks.push({ x: -1, y: 2, z: -4, type: 'lantern' });
  blocks.push({ x: 1, y: 2, z: -4, type: 'lantern' });

  return {
    name: 'Cozy House',
    description: 'A cozy wooden house with an A-frame roof and chimney',
    dimensions: { width: 11, height: 11, depth: 9 },
    palette: ['cobblestone', 'oak_planks', 'dark_oak_planks', 'bricks', 'glass', 'lantern'],
    blocks,
    assemblyPattern: 'layer_by_layer',
    cameraWaypoints: [
      { position: [15, 10, -15], target: [0, 4, 0], duration: 3 },
      { position: [-12, 6, -8], target: [0, 4, 0], duration: 3 },
      { position: [0, 15, 12], target: [0, 5, 0], duration: 3 },
      { position: [18, 8, 0], target: [0, 4, 0], duration: 4 },
    ],
  };
}

/* ─── Template Selection ─── */
export const TEMPLATE_BUILDS = {
  castle: generateCastle,
  island: generateFloatingIsland,
  tower: generateTower,
  pagoda: generatePagoda,
  house: generateHouse,
};

export function selectTemplateBuild(prompt: string): BuildPlan {
  const lower = prompt.toLowerCase();

  if (lower.includes('castle') || lower.includes('fortress') || lower.includes('fort'))
    return generateCastle();
  if (lower.includes('island') || lower.includes('float'))
    return generateFloatingIsland();
  if (lower.includes('tower') || lower.includes('wizard') || lower.includes('spire'))
    return generateTower();
  if (lower.includes('pagoda') || lower.includes('temple') || lower.includes('japan'))
    return generatePagoda();
  if (lower.includes('house') || lower.includes('home') || lower.includes('cabin') || lower.includes('cottage'))
    return generateHouse();

  // Random fallback
  const keys = Object.keys(TEMPLATE_BUILDS) as (keyof typeof TEMPLATE_BUILDS)[];
  const randomKey = keys[Math.floor(Math.random() * keys.length)];
  return TEMPLATE_BUILDS[randomKey]();
}
