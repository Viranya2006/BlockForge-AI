/* ==============================================
   BlockForge AI — Procedural Voxel Generator
   Converts high-level JSON layouts into voxel blocks
   ============================================== */

import type { BuildPlan, Block, CameraWaypoint, AssemblyPattern } from './types';

export interface GeminiStructure {
  type: 'pool' | 'tower' | 'castle' | 'house' | 'island' | 'city' | 'bridge' | 'garden' | 'volcano' | 'dungeon';
  x: number;
  y: number;
  z: number;
  width?: number;
  height?: number;
  length?: number;
  depth?: number;
  material?: string;
  secondaryMaterial?: string;
  water?: boolean;
  lava?: boolean;
}

export interface GeminiLayout {
  theme: string;
  structures: GeminiStructure[];
  assemblyPattern?: AssemblyPattern;
}

class VoxelWorldBuilder {
  private blockMap = new Map<string, string>(); // coordinate key "x,y,z" -> block type

  add(x: number, y: number, z: number, type: string) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);

    // Keep coordinates within reasonable boundary bounds
    if (ry < -30 || ry > 50 || Math.abs(rx) > 40 || Math.abs(rz) > 40) return;

    this.blockMap.set(`${rx},${ry},${rz}`, type);
  }

  remove(x: number, y: number, z: number) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    this.blockMap.delete(`${rx},${ry},${rz}`);
  }

  get(x: number, y: number, z: number): string | undefined {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    return this.blockMap.get(`${rx},${ry},${rz}`);
  }

  getBlocks(): Block[] {
    const blocks: Block[] = [];
    this.blockMap.forEach((type, key) => {
      const [x, y, z] = key.split(',').map(Number);
      blocks.push({ x, y, z, type });
    });
    return blocks;
  }
}

export function buildVoxelWorld(layout: GeminiLayout): BuildPlan {
  const builder = new VoxelWorldBuilder();

  // Process each structure
  layout.structures.forEach((s) => {
    switch (s.type) {
      case 'pool':
        buildPool(builder, s);
        break;
      case 'tower':
        buildTower(builder, s);
        break;
      case 'castle':
        buildCastle(builder, s);
        break;
      case 'house':
        buildHouse(builder, s);
        break;
      case 'island':
        buildIsland(builder, s);
        break;
      case 'city':
        buildCity(builder, s);
        break;
      case 'bridge':
        buildBridge(builder, s);
        break;
      case 'garden':
        buildGarden(builder, s);
        break;
      case 'volcano':
        buildVolcano(builder, s);
        break;
      case 'dungeon':
        buildDungeon(builder, s);
        break;
    }
  });

  const blocks = builder.getBlocks();

  // Bounding box calculations
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  if (blocks.length > 0) {
    blocks.forEach((b) => {
      if (b.x < minX) minX = b.x;
      if (b.x > maxX) maxX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.y > maxY) maxY = b.y;
      if (b.z < minZ) minZ = b.z;
      if (b.z > maxZ) maxZ = b.z;
    });
  } else {
    minX = -5; maxX = 5;
    minY = 1; maxY = 5;
    minZ = -5; maxZ = 5;
  }

  const width = maxX - minX + 1;
  const height = maxY - minY + 1;
  const depth = maxZ - minZ + 1;

  // Extract unique palette
  const paletteSet = new Set<string>();
  blocks.forEach((b) => paletteSet.add(b.type));
  const palette = Array.from(paletteSet);

  // Dynamic Waypoint Camera Setup centered around build bounding box
  const cx = (maxX + minX) / 2;
  const cy = (maxY + minY) / 2;
  const cz = (maxZ + minZ) / 2;
  const size = Math.max(width, height, depth);
  const radius = Math.max(18, size * 1.1);

  const cameraWaypoints: CameraWaypoint[] = [
    { position: [cx + radius, cy + height * 0.7 + 6, cz + radius], target: [cx, cy, cz], duration: 3.5 },
    { position: [cx - radius * 0.9, cy + height * 0.4 + 4, cz + radius], target: [cx, cy, cz], duration: 3.5 },
    { position: [cx - radius, cy + height * 1.1 + 8, cz - radius * 0.9], target: [cx, cy, cz], duration: 4.0 },
    { position: [cx + radius * 0.8, cy + 4, cz - radius], target: [cx, cy, cz], duration: 4.0 },
  ];

  return {
    name: layout.theme ? layout.theme.charAt(0).toUpperCase() + layout.theme.slice(1) : 'Custom World',
    description: `A custom generated world based on the theme: ${layout.theme || 'Voxel Build'}`,
    dimensions: { width, height, depth },
    palette,
    blocks,
    assemblyPattern: layout.assemblyPattern || 'layer_by_layer',
    cameraWaypoints,
  };
}

/* ─── Structure Builders ─── */

function buildPool(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const width = Math.min(25, Math.max(3, s.width ?? 10));
  const length = Math.min(25, Math.max(3, s.length ?? s.width ?? 10));
  const depth = Math.min(6, Math.max(2, s.depth ?? 3));
  const mat = s.material ?? 'stone_bricks';
  const liquid = s.lava ? 'lava' : 'water';

  const hx = Math.floor(width / 2);
  const hz = Math.floor(length / 2);

  // Raise Y slightly if it starts at 0, pool needs space to dig down
  const startY = Math.max(1, s.y);

  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      // Bottom floor
      builder.add(x, startY - depth, z, mat);

      // Walls and filling
      for (let y = startY - depth + 1; y <= startY; y++) {
        const isWall = x === s.x - hx || x === s.x + hx || z === s.z - hz || z === s.z + hz;
        if (isWall) {
          builder.add(x, y, z, mat);
        } else {
          builder.add(x, y, z, liquid);
        }
      }

      // Border rim
      const isWall = x === s.x - hx || x === s.x + hx || z === s.z - hz || z === s.z + hz;
      if (isWall) {
        builder.add(x, startY + 1, z, s.secondaryMaterial ?? 'quartz');
      }
    }
  }
}

function buildTower(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const radius = Math.min(10, Math.max(2, s.width ? Math.floor(s.width / 2) : 3));
  const height = Math.min(30, Math.max(5, s.height ?? 15));
  const mat = s.material ?? 'stone_bricks';
  const secMat = s.secondaryMaterial ?? 'oak_planks';
  const isSquare = s.width !== undefined && s.length !== undefined;

  const cx = s.x;
  const cz = s.z;
  const startY = s.y;

  for (let y = startY; y < startY + height; y++) {
    const isFloor = (y - startY) % 5 === 0 && y > startY && y < startY + height - 1;

    if (isSquare) {
      const hx = radius;
      const hz = radius;
      for (let x = cx - hx; x <= cx + hx; x++) {
        for (let z = cz - hz; z <= cz + hz; z++) {
          const isWall = x === cx - hx || x === cx + hx || z === cz - hz || z === cz + hz;
          if (isWall) {
            const isWindow = (y - startY) % 5 === 2 && (x === cx || z === cz);
            if (isWindow) {
              builder.add(x, y, z, 'glass');
            } else {
              builder.add(x, y, z, mat);
            }
          } else if (isFloor) {
            builder.add(x, y, z, secMat);
          }
        }
      }
    } else {
      const innerR = radius - 1;
      for (let x = cx - radius; x <= cx + radius; x++) {
        for (let z = cz - radius; z <= cz + radius; z++) {
          const dx = x - cx;
          const dz = z - cz;
          const distSq = dx * dx + dz * dz;
          if (distSq <= radius * radius) {
            const isWall = distSq > innerR * innerR;
            if (isWall) {
              const isWindow = (y - startY) % 5 === 2 && (x === cx || z === cz);
              if (isWindow) {
                builder.add(x, y, z, 'glass');
              } else {
                builder.add(x, y, z, mat);
              }
            } else if (isFloor) {
              builder.add(x, y, z, secMat);
            }
          }
        }
      }
    }
  }

  // Top platform and roof
  const roofY = startY + height;
  if (isSquare) {
    const hx = radius + 1;
    const hz = radius + 1;
    for (let x = cx - hx; x <= cx + hx; x++) {
      for (let z = cz - hz; z <= cz + hz; z++) {
        builder.add(x, roofY, z, mat);
      }
    }
    // Cone cap (pyramid)
    let size = (radius + 1) * 2 + 1;
    let currY = roofY + 1;
    while (size > 0) {
      const half = Math.floor(size / 2);
      for (let x = cx - half; x <= cx + half; x++) {
        for (let z = cz - half; z <= cz + half; z++) {
          builder.add(x, currY, z, s.secondaryMaterial ?? 'dark_oak_planks');
        }
      }
      size -= 2;
      currY++;
    }
    builder.add(cx, currY, cz, 'glowstone');
  } else {
    const platR = radius + 1;
    for (let x = cx - platR; x <= cx + platR; x++) {
      for (let z = cz - platR; z <= cz + platR; z++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= platR * platR) {
          builder.add(x, roofY, z, mat);
        }
      }
    }
    let currY = roofY + 1;
    for (let r = platR - 1; r >= 0; r--) {
      for (let x = cx - r; x <= cx + r; x++) {
        for (let z = cz - r; z <= cz + r; z++) {
          const dx = x - cx;
          const dz = z - cz;
          if (dx * dx + dz * dz <= r * r) {
            builder.add(x, currY, z, s.secondaryMaterial ?? 'dark_oak_planks');
          }
        }
      }
      currY++;
    }
    builder.add(cx, currY, cz, 'glowstone');
  }
}

function buildCastle(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const width = Math.min(26, Math.max(8, s.width ?? 16));
  const length = Math.min(26, Math.max(8, s.length ?? width));
  const height = Math.min(12, Math.max(4, s.height ?? 6));
  const mat = s.material ?? 'stone_bricks';

  const hx = Math.floor(width / 2);
  const hz = Math.floor(length / 2);

  // Foundation
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      builder.add(x, s.y, z, mat);
    }
  }

  // Walls
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      for (let y = s.y + 1; y <= s.y + height; y++) {
        const isWall = x === s.x - hx || x === s.x + hx || z === s.z - hz || z === s.z + hz;
        if (isWall) {
          const isGate = x >= s.x - 1 && x <= s.x + 1 && z === s.z - hz && y <= s.y + 3;
          if (!isGate) {
            builder.add(x, y, z, mat);
          }
        }
      }
    }
  }

  // Battlements
  const batY = s.y + height + 1;
  for (let x = s.x - hx; x <= s.x + hx; x += 2) {
    builder.add(x, batY, s.z - hz, mat);
    builder.add(x, batY, s.z + hz, mat);
  }
  for (let z = s.z - hz; z <= s.z + hz; z += 2) {
    builder.add(s.x - hx, batY, z, mat);
    builder.add(s.x + hx, batY, z, mat);
  }

  // Corners (cobblestone circular turrets)
  const corners = [
    [s.x - hx, s.z - hz],
    [s.x + hx, s.z - hz],
    [s.x - hx, s.z + hz],
    [s.x + hx, s.z + hz]
  ];
  const tHeight = height + 4;
  corners.forEach(([tx, tz]) => {
    for (let y = s.y; y <= s.y + tHeight; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          const distSq = dx * dx + dz * dz;
          if (distSq <= 4 && distSq > 1) {
            builder.add(tx + dx, y, tz + dz, 'cobblestone');
          }
        }
      }
    }
    // Cap
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (dx * dx + dz * dz <= 4) {
          builder.add(tx + dx, s.y + tHeight + 1, tz + dz, s.secondaryMaterial ?? 'dark_oak_planks');
        }
      }
    }
  });

  // Central Keep
  const kSize = Math.floor(Math.min(width, length) * 0.35);
  const kh = height + 3;
  if (kSize >= 2) {
    for (let x = s.x - kSize; x <= s.x + kSize; x++) {
      for (let z = s.z - kSize; z <= s.z + kSize; z++) {
        for (let y = s.y + 1; y <= s.y + kh; y++) {
          const isWall = x === s.x - kSize || x === s.x + kSize || z === s.z - kSize || z === s.z + kSize;
          if (isWall) {
            builder.add(x, y, z, mat);
          } else if (y === s.y + kh) {
            builder.add(x, y, z, s.secondaryMaterial ?? 'dark_oak_planks');
          }
        }
      }
    }
    // Pyramidal roof
    let rSize = kSize * 2 + 1;
    let currY = s.y + kh + 1;
    while (rSize > 0) {
      const half = Math.floor(rSize / 2);
      for (let x = s.x - half; x <= s.x + half; x++) {
        for (let z = s.z - half; z <= s.z + half; z++) {
          builder.add(x, currY, z, 'dark_oak');
        }
      }
      rSize -= 2;
      currY++;
    }
  }
}

function buildHouse(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const width = Math.min(18, Math.max(4, s.width ?? 8));
  const length = Math.min(18, Math.max(4, s.length ?? 8));
  const height = Math.min(8, Math.max(3, s.height ?? 4));
  const mat = s.material ?? 'oak_planks';
  const secMat = s.secondaryMaterial ?? 'cobblestone';
  const roofMat = s.secondaryMaterial ?? 'dark_oak_planks';

  const hx = Math.floor(width / 2);
  const hz = Math.floor(length / 2);

  // Foundation
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      builder.add(x, s.y, z, secMat);
    }
  }

  // Walls
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      for (let y = s.y + 1; y <= s.y + height; y++) {
        const isWall = x === s.x - hx || x === s.x + hx || z === s.z - hz || z === s.z + hz;
        if (isWall) {
          const isDoor = z === s.z - hz && x === s.x && y <= s.y + 2;
          const isWindow = (y === s.y + 2 || y === s.y + 3) && 
                            ((x === s.x - hx || x === s.x + hx) && (z === s.z - hz + 2 || z === s.z + hz - 2));

          if (isDoor) {
            // Door cutout
          } else if (isWindow) {
            builder.add(x, y, z, 'glass');
          } else {
            builder.add(x, y, z, mat);
          }
        }
      }
    }
  }

  // A-frame roof along Z-axis
  for (let layer = 0; layer <= hx + 1; layer++) {
    const y = s.y + height + 1 + layer;
    const offset = layer;

    for (let z = s.z - hz - 1; z <= s.z + hz + 1; z++) {
      builder.add(s.x - hx + offset, y, z, roofMat);
      builder.add(s.x + hx - offset, y, z, roofMat);
    }
  }

  // Chimney
  const cx = s.x + hx - 1;
  const cz = s.z + hz - 2;
  for (let y = s.y + 1; y <= s.y + height + 3; y++) {
    builder.add(cx, y, cz, 'bricks');
  }
  builder.add(cx, s.y + height + 4, cz, 'lantern');
}

function buildIsland(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const radius = Math.min(16, Math.max(4, s.width ? Math.floor(s.width / 2) : 7));
  const depth = Math.min(8, Math.max(3, s.depth ?? s.height ?? 5));
  const mat = s.material ?? 'grass';
  const secMat = s.secondaryMaterial ?? 'dirt';

  // Inverted Dome
  const startY = Math.max(6, s.y); // Elevate the island base in the sky

  for (let yOffset = 0; yOffset >= -depth; yOffset--) {
    const y = startY + yOffset;
    const ratio = (depth + yOffset) / depth;
    const r = Math.max(1, Math.floor(radius * Math.sqrt(ratio)));

    for (let x = s.x - r; x <= s.x + r; x++) {
      for (let z = s.z - r; z <= s.z + r; z++) {
        const dx = x - s.x;
        const dz = z - s.z;
        if (dx * dx + dz * dz <= r * r) {
          let type = 'stone';
          if (yOffset === 0) type = mat;
          else if (yOffset >= -2) type = secMat;
          builder.add(x, y, z, type);
        }
      }
    }
  }

  // Stalactites
  const count = Math.floor(radius / 2.2) + 1;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const d = Math.random() * (radius - 2);
    const sx = Math.round(s.x + Math.cos(angle) * d);
    const sz = Math.round(s.z + Math.sin(angle) * d);
    const len = Math.floor(Math.random() * 3) + 2;
    for (let dy = -depth; dy >= -depth - len; dy--) {
      builder.add(sx, startY + dy, sz, 'stone');
    }
  }

  // Waterfall
  if (s.water !== false) {
    const wx = s.x + radius - 1;
    const wz = s.z;
    builder.add(wx - 1, startY, wz, 'water');
    for (let y = startY; y >= startY - depth - 6; y--) {
      builder.add(wx, y, wz, 'water');
    }
  }

  // Trees on top
  const tx = s.x;
  const tz = s.z;
  for (let y = startY + 1; y <= startY + 4; y++) {
    builder.add(tx, y, tz, 'oak_log');
  }
  for (let lx = tx - 2; lx <= tx + 2; lx++) {
    for (let lz = tz - 2; lz <= tz + 2; lz++) {
      for (let ly = startY + 3; ly <= startY + 5; ly++) {
        if (Math.abs(lx - tx) + Math.abs(lz - tz) < 4) {
          builder.add(lx, ly, lz, 'leaves');
        }
      }
    }
  }
  builder.add(tx, startY + 6, tz, 'leaves');

  // Add decorative clouds
  for (let c = 0; c < 2; c++) {
    const cx = s.x + (c === 0 ? -radius - 2 : radius + 2);
    const cz = s.z + (c === 0 ? 3 : -3);
    const cy = startY + (c === 0 ? 1 : 3);
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) + Math.abs(dz) < 3) {
          builder.add(cx + dx, cy, cz + dz, 'wool_white');
          builder.add(cx + dx, cy + 1, cz + dz, 'wool_white');
        }
      }
    }
  }
}

function buildCity(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const width = Math.min(30, Math.max(10, s.width ?? 20));
  const length = Math.min(30, Math.max(10, s.length ?? width));
  const height = Math.min(30, Math.max(8, s.height ?? 18));
  const mat = s.material ?? 'concrete_black';
  const secMat = s.secondaryMaterial ?? 'concrete_cyan';

  const hx = Math.floor(width / 2);
  const hz = Math.floor(length / 2);

  const cols = 2;
  const rows = 2;
  const dx = Math.floor(width / cols);
  const dz = Math.floor(length / rows);

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const bx = s.x - hx + c * dx + Math.floor(dx / 2);
      const bz = s.z - hz + r * dz + Math.floor(dz / 2);

      const bWidth = dx - 2;
      const bLength = dz - 2;
      const bHeight = Math.floor(Math.random() * (height - 8)) + 8;

      const bhx = Math.floor(bWidth / 2);
      const bhz = Math.floor(bLength / 2);

      const neon = Math.random() > 0.5 ? 'sea_lantern' : 'stained_glass_blue';

      for (let y = s.y; y <= s.y + bHeight; y++) {
        for (let x = bx - bhx; x <= bx + bhx; x++) {
          for (let z = bz - bhz; z <= bz + bhz; z++) {
            const isWall = x === bx - bhx || x === bx + bhx || z === bz - bhz || z === bz + bhz;
            if (isWall) {
              const isCorner = (x === bx - bhx || x === bx + bhx) && (z === bz - bhz || z === bz + bhz);
              if (isCorner && y % 3 === 0) {
                builder.add(x, y, z, neon);
              } else {
                const isWindow = y > s.y && y < s.y + bHeight && y % 2 === 0 && (x % 2 === 0 || z % 2 === 0);
                if (isWindow && !isCorner) {
                  builder.add(x, y, z, secMat);
                } else {
                  builder.add(x, y, z, mat);
                }
              }
            } else if (y === s.y + bHeight) {
              builder.add(x, y, z, 'concrete_black');
            }
          }
        }
      }

      // Antenna
      builder.add(bx, s.y + bHeight + 1, bz, 'iron');
      builder.add(bx, s.y + bHeight + 2, bz, 'iron');
      builder.add(bx, s.y + bHeight + 3, bz, 'glowstone');
    }
  }

  // Roads
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      const isRoad = Math.abs(z - s.z) <= 1 || Math.abs(x - s.x) <= 1;
      if (isRoad) {
        builder.add(x, s.y, z, 'concrete_black');
        if ((x + z) % 4 === 0) {
          builder.add(x, s.y, z, 'gold');
        }
      }
    }
  }
}

function buildBridge(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const width = Math.min(8, Math.max(3, s.width ?? 4));
  const length = Math.min(30, Math.max(6, s.length ?? 20));
  const height = Math.min(10, Math.max(2, s.height ?? 4));
  const mat = s.material ?? 'stone_bricks';

  const hx = Math.floor(width / 2);
  const hz = Math.floor(length / 2);

  const roadY = s.y + height;

  // Roadway
  for (let z = s.z - hz; z <= s.z + hz; z++) {
    for (let x = s.x - hx; x <= x + hx; x++) {
      builder.add(x, roadY, z, mat);

      const isSide = x === s.x - hx || x === s.x + hx;
      if (isSide) {
        builder.add(x, roadY + 1, z, s.secondaryMaterial ?? 'spruce_planks');
        if (z % 3 === 0) {
          builder.add(x, roadY + 2, z, 'lantern');
        }
      }
    }
  }

  // Arch support
  for (let z = s.z - hz; z <= s.z + hz; z++) {
    const offset = Math.abs(z - s.z) / hz;
    const archY = Math.round(s.y + offset * height);

    for (let x = s.x - hx; x <= s.x + hx; x++) {
      for (let y = archY; y < roadY; y++) {
        builder.add(x, y, z, mat);
      }
    }
  }

  // End supports
  for (const pillarZ of [s.z - hz, s.z + hz]) {
    for (let x = s.x - hx; x <= s.x + hx; x++) {
      for (let y = s.y - 2; y < roadY; y++) {
        builder.add(x, y, pillarZ, 'cobblestone');
      }
    }
  }
}

function buildGarden(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const width = Math.min(25, Math.max(4, s.width ?? 10));
  const length = Math.min(25, Math.max(4, s.length ?? width));
  const hx = Math.floor(width / 2);
  const hz = Math.floor(length / 2);

  // Lawn grass
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      builder.add(x, s.y, z, 'moss');
    }
  }

  // Paths
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    builder.add(x, s.y, s.z, 'sand');
  }
  for (let z = s.z - hz; z <= s.z + hz; z++) {
    builder.add(s.x, s.y, z, 'sand');
  }

  // Pond
  const px = s.x - Math.floor(hx / 2) - 1;
  const pz = s.z + Math.floor(hz / 2) + 1;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      builder.add(px + dx, s.y, pz + dz, 'water');
      builder.add(px + dx, s.y + 1, pz + dz, 'vine');
    }
  }

  // Flowers / Hedges
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      const isPath = x === s.x || z === s.z;
      const isPond = Math.abs(x - px) <= 1 && Math.abs(z - pz) <= 1;
      const isBorder = x === s.x - hx || x === s.x + hx || z === s.z - hz || z === s.z + hz;

      if (!isPath && !isPond) {
        if (isBorder) {
          builder.add(x, s.y + 1, z, 'leaves');
        } else if (Math.random() > 0.5) {
          builder.add(x, s.y + 1, z, 'flowering_leaves');
        }
      }
    }
  }

  // Fountain center
  builder.add(s.x, s.y + 1, s.z, 'stone');
  builder.add(s.x, s.y + 2, s.z, 'water');
  builder.add(s.x + 1, s.y + 1, s.z, 'water');
  builder.add(s.x - 1, s.y + 1, s.z, 'water');
  builder.add(s.x, s.y + 1, s.z + 1, 'water');
  builder.add(s.x, s.y + 1, s.z - 1, 'water');
}

function buildVolcano(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const radius = Math.min(18, Math.max(4, s.width ? Math.floor(s.width / 2) : 8));
  const height = Math.min(20, Math.max(4, s.height ?? 10));

  for (let yOffset = 0; yOffset <= height; yOffset++) {
    const y = s.y + yOffset;
    const ratio = (height - yOffset) / height;
    const r = Math.max(1, Math.round(radius * ratio));

    for (let x = s.x - r; x <= s.x + r; x++) {
      for (let z = s.z - r; z <= s.z + r; z++) {
        const dx = x - s.x;
        const dz = z - s.z;
        const distSq = dx * dx + dz * dz;

        if (distSq <= r * r) {
          const isCrater = yOffset === height || (yOffset >= height - 2 && distSq <= 1.5);
          if (isCrater) {
            builder.add(x, y, z, 'lava');
          } else {
            const rand = Math.random();
            let block = 'stone';
            if (rand > 0.7) block = 'obsidian';
            else if (rand > 0.4) block = 'crying_obsidian';
            else if (rand > 0.2) block = 'deepslate';
            builder.add(x, y, z, block);
          }
        }
      }
    }
  }

  // Lava vent flows
  const flowZ = s.z + radius - 2;
  for (let y = s.y + height; y >= s.y; y--) {
    builder.add(s.x, y, flowZ, 'lava');
    builder.add(s.x + 1, y, flowZ, 'obsidian');
    builder.add(s.x - 1, y, flowZ, 'obsidian');
  }
}

function buildDungeon(builder: VoxelWorldBuilder, s: GeminiStructure) {
  const width = Math.min(18, Math.max(5, s.width ?? 9));
  const length = Math.min(18, Math.max(5, s.length ?? width));
  const height = Math.min(6, Math.max(3, s.height ?? 4));

  const hx = Math.floor(width / 2);
  const hz = Math.floor(length / 2);

  // Floor and roof
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      builder.add(x, s.y, z, 'cobblestone');
      builder.add(x, s.y + height, z, 'stone_bricks');
    }
  }

  // Walls
  for (let x = s.x - hx; x <= s.x + hx; x++) {
    for (let z = s.z - hz; z <= s.z + hz; z++) {
      const isWall = x === s.x - hx || x === s.x + hx || z === s.z - hz || z === s.z + hz;
      if (isWall) {
        for (let y = s.y + 1; y < s.y + height; y++) {
          const type = Math.random() > 0.5 ? 'mossy_stone_bricks' : 'cobblestone';
          builder.add(x, y, z, type);
        }
      }
    }
  }

  // Central spawner representation
  builder.add(s.x, s.y + 1, s.z, 'obsidian');
  builder.add(s.x, s.y + 2, s.z, 'glowstone');
  builder.add(s.x, s.y + 3, s.z, 'obsidian');

  // Decorative vines
  for (let x = s.x - hx + 1; x <= s.x + hx - 1; x++) {
    for (let z = s.z - hz + 1; z <= s.z + hz - 1; z++) {
      if (Math.random() > 0.85) {
        builder.add(x, s.y + height - 1, z, 'vine');
      }
    }
  }

  // Loot blocks
  builder.add(s.x - hx + 1, s.y + 1, s.z - hz + 1, 'gold');
  builder.add(s.x + hx - 1, s.y + 1, s.z + hz - 1, 'iron');
}
