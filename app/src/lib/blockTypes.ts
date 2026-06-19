/* ===============================
   BlockForge AI — Block Registry
   =============================== */

import { BlockTypeInfo } from './types';

export const BLOCK_TYPES: Record<string, BlockTypeInfo> = {
  // Natural
  grass: { id: 'grass', name: 'Grass', color: '#5d8c3e', topColor: '#5d8c3e', sideColor: '#8b6914', bottomColor: '#6b4e0a' },
  dirt: { id: 'dirt', name: 'Dirt', color: '#8b6914', topColor: '#8b6914', sideColor: '#6b4e0a', bottomColor: '#6b4e0a' },
  stone: { id: 'stone', name: 'Stone', color: '#7f7f7f', topColor: '#888888', sideColor: '#7f7f7f', bottomColor: '#707070' },
  cobblestone: { id: 'cobblestone', name: 'Cobblestone', color: '#6b6b6b' },
  sand: { id: 'sand', name: 'Sand', color: '#dbc984' },
  gravel: { id: 'gravel', name: 'Gravel', color: '#8a7e7e' },
  snow: { id: 'snow', name: 'Snow', color: '#f0f0f0' },

  // Wood
  oak_log: { id: 'oak_log', name: 'Oak Log', color: '#6b5430', topColor: '#a0804a', sideColor: '#6b5430' },
  oak_planks: { id: 'oak_planks', name: 'Oak Planks', color: '#a0724a' },
  dark_oak: { id: 'dark_oak', name: 'Dark Oak', color: '#3e2912' },
  dark_oak_planks: { id: 'dark_oak_planks', name: 'Dark Oak Planks', color: '#42280e' },
  birch_planks: { id: 'birch_planks', name: 'Birch Planks', color: '#c8b77a' },
  spruce_planks: { id: 'spruce_planks', name: 'Spruce Planks', color: '#6b4e31' },

  // Stone Variants
  stone_bricks: { id: 'stone_bricks', name: 'Stone Bricks', color: '#7a7a7a' },
  mossy_stone_bricks: { id: 'mossy_stone_bricks', name: 'Mossy Stone Bricks', color: '#6b7a5e' },
  deepslate: { id: 'deepslate', name: 'Deepslate', color: '#505050' },
  bricks: { id: 'bricks', name: 'Bricks', color: '#9b4c3a' },
  nether_bricks: { id: 'nether_bricks', name: 'Nether Bricks', color: '#2d1518' },
  quartz: { id: 'quartz', name: 'Quartz', color: '#ece5d8' },
  sandstone: { id: 'sandstone', name: 'Sandstone', color: '#d4c28e' },
  prismarine: { id: 'prismarine', name: 'Prismarine', color: '#5b9b88' },

  // Metals / Special
  iron: { id: 'iron', name: 'Iron Block', color: '#c8c8c8' },
  gold: { id: 'gold', name: 'Gold Block', color: '#f5d442' },
  diamond: { id: 'diamond', name: 'Diamond Block', color: '#5ee8d2', emissive: '#5ee8d2', emissiveIntensity: 0.15 },
  emerald: { id: 'emerald', name: 'Emerald Block', color: '#17dd62', emissive: '#17dd62', emissiveIntensity: 0.15 },
  copper: { id: 'copper', name: 'Copper Block', color: '#c06838' },

  // Glass
  glass: { id: 'glass', name: 'Glass', color: '#c8dff0' },
  stained_glass_blue: { id: 'stained_glass_blue', name: 'Blue Stained Glass', color: '#3366cc' },
  stained_glass_red: { id: 'stained_glass_red', name: 'Red Stained Glass', color: '#cc3333' },
  stained_glass_purple: { id: 'stained_glass_purple', name: 'Purple Stained Glass', color: '#7b2fbe' },

  // Light Sources
  glowstone: { id: 'glowstone', name: 'Glowstone', color: '#ffcc00', emissive: '#ffcc00', emissiveIntensity: 0.6 },
  sea_lantern: { id: 'sea_lantern', name: 'Sea Lantern', color: '#a8d8e8', emissive: '#a8d8e8', emissiveIntensity: 0.5 },
  lantern: { id: 'lantern', name: 'Lantern', color: '#ffa820', emissive: '#ffa820', emissiveIntensity: 0.4 },
  redstone_lamp: { id: 'redstone_lamp', name: 'Redstone Lamp', color: '#ff6820', emissive: '#ff6820', emissiveIntensity: 0.4 },

  // Nature
  leaves: { id: 'leaves', name: 'Leaves', color: '#3a7d22' },
  dark_leaves: { id: 'dark_leaves', name: 'Dark Leaves', color: '#2a5e18' },
  flowering_leaves: { id: 'flowering_leaves', name: 'Flowering Leaves', color: '#4a8d32' },
  moss: { id: 'moss', name: 'Moss', color: '#5a8c34' },
  vine: { id: 'vine', name: 'Vine', color: '#2a6e14' },

  // Decorative
  wool_white: { id: 'wool_white', name: 'White Wool', color: '#e8e8e8' },
  wool_red: { id: 'wool_red', name: 'Red Wool', color: '#a93535' },
  wool_blue: { id: 'wool_blue', name: 'Blue Wool', color: '#3535a9' },
  terracotta: { id: 'terracotta', name: 'Terracotta', color: '#985f45' },
  concrete_white: { id: 'concrete_white', name: 'White Concrete', color: '#cfd5d6' },
  concrete_black: { id: 'concrete_black', name: 'Black Concrete', color: '#1a1a1e' },
  concrete_cyan: { id: 'concrete_cyan', name: 'Cyan Concrete', color: '#158f8f' },

  // Water / Lava
  water: { id: 'water', name: 'Water', color: '#3366cc' },
  lava: { id: 'lava', name: 'Lava', color: '#ff4400', emissive: '#ff4400', emissiveIntensity: 0.8 },
  ice: { id: 'ice', name: 'Ice', color: '#a0c8f0' },

  // Sci-fi / modern
  end_stone: { id: 'end_stone', name: 'End Stone', color: '#d8d3a0' },
  purpur: { id: 'purpur', name: 'Purpur Block', color: '#a97da9' },
  obsidian: { id: 'obsidian', name: 'Obsidian', color: '#0f0a18' },
  crying_obsidian: { id: 'crying_obsidian', name: 'Crying Obsidian', color: '#1a0a2e', emissive: '#7b2fbe', emissiveIntensity: 0.3 },
};

export function getBlockColor(type: string): string {
  return BLOCK_TYPES[type]?.color ?? '#888888';
}

export function getBlockInfo(type: string): BlockTypeInfo {
  return BLOCK_TYPES[type] ?? { id: type, name: type, color: '#888888' };
}

export const BLOCK_TYPE_NAMES = Object.keys(BLOCK_TYPES);
