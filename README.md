# BlockForge AI

[![Live Demo](https://img.shields.io/badge/Demo-Live-gold?style=for-the-badge)](https://block-forge-ai.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge)](https://nextjs.org/)
[![React Three Fiber](https://img.shields.io/badge/R3F-v9-cyan?style=for-the-badge)](https://docs.pmnd.rs/react-three-fiber/getting-started/introduction)
[![Google Gemini](https://img.shields.io/badge/Google-Gemini--AI-blue?style=for-the-badge)](https://ai.google.dev/)

BlockForge AI is an interactive, Minecraft-inspired AI world generator that transforms natural language prompts into cinematic 3D voxel builds in real time. Built for speed, aesthetic appeal, and technical wow factor, the system compiles structured layouts dynamically and animates thousands of individual blocks falling into place with realistic squash-and-stretch physics, followed by cinematic camera waypoints and interactive first-person exploration.

**Live Demo URL**: [https://block-forge-ai.vercel.app/](https://block-forge-ai.vercel.app/)

---

## 🎮 Features

### 1. AI Prompt Layout Planner
- Translates natural language descriptions (e.g., *"a swimming pool next to a wizard tower"*) into structured architectural layouts.
- Directs Google Gemini to place coordinates, sizes, and Minecraft block styles instead of coordinate-by-coordinate block grids, making API requests incredibly fast and lightweight.

### 2. Procedural Voxel Engine
- Compiles high-level layouts into 3D voxel coordinates, assigning correct blocks, textures, and liquid components.
- Supports **10 unique architectural primitives**:
  - `pool`: Raised/recessed water or lava basins with custom quartz borders.
  - `tower`: Circular or square towers with floors, glass windows, conical roofs, and glowing beacons.
  - `castle`: Fortified walls with battlements, corner turrets, keeps, and gatehouses.
  - `house`: Wooden or cobblestone cabins with A-frame roofs, door cutouts, windows, and brick chimneys.
  - `island`: Suspended sky terrain with grass, dirt base, tapering stalactites, waterfalls, and white wool clouds.
  - `city`: High-tech grid of skyscrapers with neon borders, roof antennas, and road markings.
  - `bridge`: Arched roadways with support pillars, fences, and lanterns.
  - `garden`: Sand pathways, leaf hedges, flower beds, and a center water fountain.
  - `volcano`: Conical obsidian mountains with lava vent flows and a liquid lava crater.
  - `dungeon`: Cobblestone chambers with structural pillars, spawner cages, vines, and loot piles.

### 3. Advanced Voxel Drop Physics
- Blocks spawn high above their final positions (offset by `30` Y-levels).
- Utilizes organic **squash-and-stretch animations** calculated per instance: blocks stretch vertically as they accelerate downwards, squash flat upon impact, and perform a damped settle bounce.
- Spawns falling golden spark particles along block paths and triggers impact dust on landing.

### 4. Atmospheric Particle VFX & Lighting
- **Radial Completion Burst**: Fires a massive shell of golden sparkles expanding outwards from the center of the build when the final block settles.
- **Ambient Particles**: Floating golden embers and fireflies drifting around the scene to create depth.
- **Atmospheric Lighting**: Soft ambient rim lighting, directional sunlight casting soft shadows, and deep sky fog mapping.

### 5. Smooth Cinematic Camera System
- **Auto Orbiting**: The camera orbits the showcase scene during prompting and assembly.
- **Waypoint Flythrough**: Analyzes the generated build's bounding box and creates custom, smooth camera trajectories that slide around target focuses.
- **Smooth Glide Transitions**: Camera position and look-at targets are smoothly interpolated when switching between Orbit -> Waypoint -> FPS modes, eliminating visual popping.

### 6. Collapsible Analytics Panel
- Displays real-time timing metrics (Gemini API response vs. Voxel engine compile time).
- Details total block count, assembly pattern, layout components, and contains a scrollable code panel showing the raw JSON plan returned by the AI.

### 7. AAA Photo Mode
- Allows users to capture high-contrast cinematic renders.
- Clicking the screenshot button temporarily fades out all HUD menus, flashes the screen white, exports a lossless PNG render directly from the WebGL canvas, and restores the UI overlays.

---

## 🛠️ How It Works

The BlockForge AI pipeline converts a user's prompt into a fully explorable 3D world:

```
[ User Prompt ]
       │
       ▼
[ Gemini API Layout Planner ]  ── (Fallback: Local Keyword Compiler)
       │
       ▼
[ Structured JSON Layout ]  (Contains high-level structure parameters)
       │
       ▼
[ Procedural Voxel Compiler ]  (Dynamically populates block coordinates & sizes)
       │
       ▼
[ Bounding Box Calculator ]  (Generates custom waypoint paths centered on build)
       │
       ▼
[ WebGL R3F Instance Engine ]  (Triggers drops, squash/stretch, trail sparkles)
       │
       ▼
[ Completion Golden Burst ]
       │
       ▼
[ Cinematic Waypoint Sweep ]
       │
       ▼
[ First-Person Exploration ]
```

---

## 💻 Tech Stack

- **Frontend Core**: [Next.js 15](https://nextjs.org/) (App Router), [TypeScript](https://www.typescriptlang.org/), [Zustand](https://zustand-demo.pmnd.rs/) (State Management)
- **3D Graphics**: [Three.js](https://threejs.org/) via [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber/getting-started/introduction) and [@react-three/drei](https://github.com/pmndrs/drei)
- **Post-Processing**: [@react-three/postprocessing](https://github.com/pmndrs/react-three-postprocessing) (Bloom, Vignette)
- **UI Styling**: Vanilla CSS custom variables, gold gradient design tokens, and glassmorphic panels
- **AI Core**: Google Gemini API via `@google/genai`
- **Deployment**: [Vercel](https://vercel.com/)

---

## ⚙️ Environment Variables

The application requires a `.env` file inside the `app/` folder:

```ini
# Google Gemini API Key (obtain from Google AI Studio)
GEMINI_API_KEY=your_gemini_api_key_here
```

*Note: If no API key is specified, BlockForge AI automatically activates its local keyword compiler fallback to dynamically parse prompts and generate structures, ensuring the app remains fully functional.*

---

## 📂 Project Structure

```
BlockForge-AI/
├── README.md
├── PROJECT_VISION.md
├── PRODUCT_REQUIREMENTS.md
├── GENERATION_DEBUG.md         # Dynamically updated build reports
├── app/
│   ├── .env                    # Local environment config
│   ├── package.json            # Scripts and dependencies
│   ├── tsconfig.json           # TypeScript configuration
│   └── src/
│       ├── app/
│       │   ├── api/generate/   # Gemini planner route
│       │   ├── globals.css     # CSS tokens, gold theme, HUDs
│       │   ├── layout.tsx
│       │   └── page.tsx
│       ├── components/
│       │   ├── three/
│       │   │   └── Scene.tsx   # Three.js context, drops, particles
│       │   └── ui/
│       │       └── UIOverlay.tsx # HUDs, analytics card, photo utility
│       ├── lib/
│       │   ├── blockTypes.ts   # Minecraft block registry
│       │   ├── proceduralGenerator.ts # Voxel builders for all 10 types
│       │   ├── templates.ts
│       │   └── types.ts
│       └── store/
│           └── index.ts        # Zustand state slices
└── docs/
```

---

## ⚡ Local Development

### Prerequisites
- Node.js (v18+)
- npm

### Installation Steps

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Viranya2006/BlockForge-AI.git
   cd BlockForge-AI/app
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   Create a `.env` file inside the `app/` folder and paste your Gemini key:
   ```env
   GEMINI_API_KEY=AIzaSy...
   ```

4. **Run Dev Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000/](http://localhost:3000/) in your browser.

5. **Build for Production**:
   ```bash
   npm run build
   ```

---

## ⏱️ Performance & Optimizations

- **Voxel Instancing**: Instanced meshes render thousands of blocks with a single draw call, maintaining a steady **60 FPS** during construction.
- **Server-Side Voxelization**: Heavy math for primitive coordinates is processed inside the Node server, reducing CPU strain on client-side browsers.
- **Preserved Draw Buffers**: Canvas rendering utilizes WebGL buffers configured for screenshot preservation, preventing blank captures.
- **Generation Timings**:
  - *Gemini Layout Planning*: ~300ms–800ms
  - *Voxel Engine Compilation*: ~10ms–15ms
  - *Client Construction*: ~5s–12s (controlled assembly curve)

---

## 🔮 Future Roadmap

- **Procedural Biomes**: Adding biome backdrops (e.g. desert sand dunes, ocean water block shores, dark forest groves) to ground builds.
- **Export to Schematic**: Let players download a `.schematic` file of their dynamically generated world to import directly into real Minecraft servers.
- **Multiplayer Lobby**: Shared lobbies where users can watch each other's worlds assemble and explore together.

---

## 🏆 Credits

- **Google Gemini**: Dynamic LLM layout planning.
- **Three.js & React Three Fiber**: Interactive WebGL renderer.
- **Vercel**: Static and serverless runtime deployment.
