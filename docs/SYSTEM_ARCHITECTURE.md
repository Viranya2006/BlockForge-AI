# BlockForge AI — System Architecture

## Architecture Overview

BlockForge AI is a **client-heavy web application** with a thin AI backend layer. The 3D rendering, animation, and interaction all happen in the browser. The server's only job is to proxy AI API calls.

```
┌─────────────────────────────────────────────────────────────────────┐
│                        BROWSER (Client)                             │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │  React   │  │  Zustand  │  │  Three.js /  │  │  GSAP         │  │
│  │  UI Layer│  │  State    │  │  R3F Engine  │  │  Animation    │  │
│  │          │  │  Store    │  │              │  │  Timeline     │  │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘  └──────┬─────────┘  │
│       │              │               │                  │           │
│       └──────────────┴───────────────┴──────────────────┘           │
│                              │                                      │
│                    ┌─────────┴─────────┐                           │
│                    │  Build Pipeline   │                           │
│                    │  (Orchestrator)   │                           │
│                    └─────────┬─────────┘                           │
└──────────────────────────────┼──────────────────────────────────────┘
                               │ HTTPS
                    ┌──────────┴──────────┐
                    │  Next.js API Route  │
                    │  /api/generate      │
                    └──────────┬──────────┘
                               │
                    ┌──────────┴──────────┐
                    │  Google Gemini API  │
                    │  (Structured Output)│
                    └─────────────────────┘
```

---

## Core Modules

### 1. UI Layer (React + CSS)

Handles all 2D interface elements overlaid on the 3D scene.

| Component | Responsibility |
|---|---|
| `LandingHero` | Full-screen intro with 3D background |
| `PromptInput` | Text input + suggestions + style picker |
| `GenerationOverlay` | Loading/progress during AI generation |
| `BuildHUD` | Block counter, controls during assembly |
| `ExploreHUD` | Movement controls, screenshot, share |
| `ShareModal` | Export and sharing interface |

### 2. State Management (Zustand)

Single global store with slices for each concern.

```
AppStore
├── ui/          → current phase, modals, settings
├── prompt/      → user input, selected style, size
├── generation/  → API status, build plan data, progress
├── world/       → terrain data, block registry, placed blocks
├── camera/      → position, target, mode (orbit/fly/fps)
└── animation/   → assembly state, timeline progress, effects
```

**Key State Transitions:**
```
LANDING → PROMPT → GENERATING → ASSEMBLING → FLYTHROUGH → EXPLORING
```

### 3. 3D Engine (Three.js + React Three Fiber)

The rendering core.

```
<Canvas>
  ├── <Sky />                    // Dynamic skybox with sun position
  ├── <Fog />                    // Atmospheric depth fog
  ├── <Lighting />               // Directional + ambient + point lights
  ├── <Terrain />                // Procedural ground plane (instanced blocks)
  ├── <BuildGroup />             // The AI-generated structure
  │   ├── <InstancedBlocks />    // Thousands of blocks via GPU instancing
  │   └── <BlockParticles />     // Assembly particles & effects
  ├── <PostProcessing />         // Bloom, SSAO, DOF, Vignette
  └── <CameraController />       // Orbit / Flythrough / FPS modes
</Canvas>
```

**Performance Strategy:**
- **InstancedMesh** for all blocks — one draw call per block type
- **Texture atlas** — all block textures in a single atlas
- **Frustum culling** — automatic via Three.js
- **LOD** — reduce distant block detail
- **Max 5,000 blocks** for MVP builds

### 4. Build Pipeline (Orchestrator)

The central coordinator that connects AI generation to 3D rendering.

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Store
    participant API
    participant Gemini
    participant Engine

    User->>UI: Enter prompt & click Generate
    UI->>Store: setPhase(GENERATING)
    Store->>API: POST /api/generate {prompt, style, size}
    API->>Gemini: Generate build plan (structured output)
    Gemini-->>API: Stream JSON response
    API-->>Store: Update generation progress
    Store->>Engine: Load build plan
    Store->>Store: setPhase(ASSEMBLING)
    Engine->>Engine: Calculate assembly order
    Engine->>Engine: Animate blocks into position
    Engine-->>Store: Assembly progress updates
    Store->>Store: setPhase(FLYTHROUGH)
    Engine->>Engine: Execute camera path
    Store->>Store: setPhase(EXPLORING)
    Engine->>UI: Enable FPS controls
```

### 5. AI Generation Service

**API Route:** `POST /api/generate`

**Request:**
```json
{
  "prompt": "a gothic cathedral on a hill",
  "style": "medieval",
  "size": "medium"
}
```

**Gemini System Prompt** instructs the model to return structured JSON:

```json
{
  "name": "Gothic Cathedral",
  "description": "A towering gothic cathedral...",
  "dimensions": { "width": 30, "height": 25, "depth": 20 },
  "palette": ["stone", "dark_oak", "glass", "cobblestone"],
  "blocks": [
    { "x": 0, "y": 0, "z": 0, "type": "stone" },
    { "x": 1, "y": 0, "z": 0, "type": "stone" }
  ],
  "assemblyPattern": "layer_by_layer",
  "cameraWaypoints": [
    { "position": [40, 30, 40], "target": [0, 10, 0], "duration": 3 }
  ]
}
```

### 6. Animation System (GSAP + Three.js)

Dedicated animation layer managing all motion.

| Animation | Technology | Description |
|---|---|---|
| Block assembly | Three.js + Custom | Each block tweens from origin to target position |
| Camera flythrough | Three.js CatmullRomCurve3 | Smooth spline-based camera paths |
| UI transitions | CSS + GSAP | Phase transitions, modal animations |
| Particles | Three.js Points | Block impact sparks, ambient dust |
| Post-processing | Three.js EffectComposer | Bloom, DOF, vignette transitions |

---

## File Structure

```
blockforge-ai/
├── public/
│   ├── textures/           # Block texture atlas
│   ├── fonts/              # Custom pixel/display fonts
│   └── favicon.ico
├── src/
│   ├── app/                # Next.js app router
│   │   ├── layout.tsx
│   │   ├── page.tsx        # Landing page
│   │   ├── build/
│   │   │   └── page.tsx    # Build experience page
│   │   └── api/
│   │       └── generate/
│   │           └── route.ts # Gemini API proxy
│   ├── components/
│   │   ├── ui/             # 2D React components
│   │   │   ├── LandingHero.tsx
│   │   │   ├── PromptInput.tsx
│   │   │   ├── GenerationOverlay.tsx
│   │   │   ├── BuildHUD.tsx
│   │   │   ├── ExploreHUD.tsx
│   │   │   └── ShareModal.tsx
│   │   └── three/          # 3D R3F components
│   │       ├── Scene.tsx
│   │       ├── Terrain.tsx
│   │       ├── BlockMesh.tsx
│   │       ├── Sky.tsx
│   │       ├── Lighting.tsx
│   │       ├── Particles.tsx
│   │       ├── PostProcessing.tsx
│   │       └── CameraController.tsx
│   ├── systems/            # Core game systems
│   │   ├── BuildPipeline.ts
│   │   ├── AssemblyAnimator.ts
│   │   ├── CameraSystem.ts
│   │   ├── TerrainGenerator.ts
│   │   └── BlockRegistry.ts
│   ├── store/              # Zustand state
│   │   ├── index.ts
│   │   ├── uiSlice.ts
│   │   ├── promptSlice.ts
│   │   ├── generationSlice.ts
│   │   ├── worldSlice.ts
│   │   ├── cameraSlice.ts
│   │   └── animationSlice.ts
│   ├── lib/                # Utilities
│   │   ├── gemini.ts       # Gemini API client
│   │   ├── blockTypes.ts   # Block definitions & colors
│   │   ├── textureAtlas.ts # Atlas generation & UV mapping
│   │   └── constants.ts    # Shared constants
│   └── styles/
│       ├── globals.css     # Design system & CSS variables
│       ├── landing.css
│       ├── prompt.css
│       └── hud.css
├── docs/                   # This documentation
├── next.config.js
├── tsconfig.json
└── package.json
```

---

## Data Flow

### Block Data Lifecycle

```
Gemini API Response (JSON string)
    │
    ▼
Parse & Validate (schema check)
    │
    ▼
Build Plan Object (typed interface)
    │
    ▼
Assembly Order Calculator (sort by Y, then distance from center)
    │
    ▼
Block Instance Buffer (Float32Array for InstancedMesh)
    │
    ▼
Frame-by-frame Animation (reveal N blocks per frame)
    │
    ▼
Static World (all blocks placed, no more animation)
```

### State Machine

```mermaid
stateDiagram-v2
    [*] --> Landing
    Landing --> Prompting : CTA Click
    Prompting --> Generating : Submit Prompt
    Generating --> Assembling : Build Plan Ready
    Generating --> Error : API Failure
    Error --> Prompting : Retry
    Assembling --> Flythrough : Assembly Complete
    Flythrough --> Exploring : Flythrough Complete
    Flythrough --> Exploring : User Skips
    Exploring --> Prompting : New Build
    Exploring --> Sharing : Export Click
    Sharing --> Exploring : Close Modal
    Sharing --> Prompting : Build Again
```

---

## Performance Budget

| Metric | Target | Strategy |
|---|---|---|
| Initial load | < 3s | Code split, lazy load 3D |
| Time to interactive | < 5s | SSR landing, deferred Canvas |
| Build assembly FPS | 60 FPS | InstancedMesh, batch updates |
| Max blocks rendered | 5,000 | AI prompt engineering limits |
| Memory usage | < 300MB | Texture atlas, shared geometries |
| Bundle size | < 500KB (initial) | Tree-shaking, dynamic imports |

---

## Security Considerations

- Gemini API key stored server-side only (Next.js API route)
- User prompts sanitized before API call
- No user authentication required for MVP
- Rate limiting on API route (simple in-memory counter)
- CSP headers for production deployment

---

## Deployment

- **Platform**: Vercel (zero-config Next.js deployment)
- **CDN**: Vercel Edge Network (static assets)
- **Environment Variables**: `GEMINI_API_KEY`
- **Build**: `next build` → static + serverless functions
