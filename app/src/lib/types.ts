/* ===========================
   BlockForge AI — Type System
   =========================== */

// Application phases
export type AppPhase =
  | 'loading'
  | 'landing'
  | 'prompting'
  | 'generating'
  | 'assembling'
  | 'flythrough'
  | 'exploring';

// Build style options
export type BuildStyle = 'classic' | 'fantasy' | 'medieval' | 'scifi' | 'modern' | 'steampunk';

// Build size options
export type BuildSize = 'small' | 'medium' | 'epic';

// Assembly pattern
export type AssemblyPattern = 'layer_by_layer' | 'spiral' | 'cascade' | 'explosion_in' | 'wave';

// Camera modes
export type CameraMode = 'orbit' | 'flythrough' | 'fps' | 'transition';

// Block definition
export interface Block {
  x: number;
  y: number;
  z: number;
  type: string;
}

// Camera waypoint
export interface CameraWaypoint {
  position: [number, number, number];
  target: [number, number, number];
  duration: number;
}

// Build plan from AI
export interface BuildPlan {
  name: string;
  description: string;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  palette: string[];
  blocks: Block[];
  assemblyPattern: AssemblyPattern;
  cameraWaypoints: CameraWaypoint[];
}

// Block type info (for rendering)
export interface BlockTypeInfo {
  id: string;
  name: string;
  color: string;
  topColor?: string;
  sideColor?: string;
  bottomColor?: string;
  emissive?: string;
  emissiveIntensity?: number;
}
