# BlockForge AI — Component Tree

## Overview

This document maps every React component, its purpose, props, and parent-child relationships. Components are divided into **UI components** (2D overlays) and **Three.js components** (3D scene graph).

---

## Top-Level Tree

```
<App>
├── <LoadingScreen />              # Initial app loader
├── <Canvas>                       # R3F Canvas (always mounted)
│   └── <Scene />                  # All 3D content
│       ├── <EnvironmentSetup />   # Sky, fog, lighting
│       │   ├── <DynamicSky />
│       │   ├── <AtmosphericFog />
│       │   └── <SceneLighting />
│       ├── <Terrain />            # Ground plane
│       ├── <BuildGroup />         # AI-generated structure
│       │   ├── <InstancedBlocks />
│       │   └── <AssemblyParticles />
│       ├── <AmbientParticles />   # Dust, fireflies
│       ├── <PostProcessing />     # Bloom, DOF, etc.
│       └── <CameraController />   # All camera modes
└── <UIOverlay />                  # All 2D interface
    ├── <LandingHero />
    ├── <PromptPanel />
    │   ├── <PromptInput />
    │   ├── <SuggestionChips />
    │   ├── <StyleSelector />
    │   ├── <SizeSelector />
    │   └── <GenerateButton />
    ├── <GenerationOverlay />
    │   ├── <ProgressRing />
    │   ├── <StatusText />
    │   └── <BlockPalettePreview />
    ├── <BuildHUD />
    │   ├── <BuildInfo />
    │   ├── <BlockCounter />
    │   └── <SkipButton />
    ├── <ExploreHUD />
    │   ├── <Crosshair />
    │   ├── <BuildInfoCard />
    │   ├── <ControlsHint />
    │   └── <ActionBar />
    │       ├── <ScreenshotButton />
    │       ├── <NewBuildButton />
    │       ├── <ShareButton />
    │       └── <SettingsButton />
    └── <ShareModal />
        ├── <ScreenshotPreview />
        ├── <DownloadButton />
        ├── <CopyLinkButton />
        └── <BuildAgainButton />
```

---

## UI Components Detail

### `<App />`
```
Purpose:    Root application component
Children:   LoadingScreen, Canvas, UIOverlay
State:      Reads `phase` from store to conditionally render overlays
```

### `<LoadingScreen />`
```
Purpose:    Initial loading while Three.js assets load
Props:      progress: number (0-100)
Visibility: Only during initial load
Animation:  Block-pixel loading bar, fades out when complete
```

### `<UIOverlay />`
```
Purpose:    Container for all 2D UI, positioned absolute over Canvas
Children:   Phase-specific components (conditionally rendered)
State:      Reads `phase` from store
CSS:        pointer-events: none (pass-through), children opt-in
```

### `<LandingHero />`
```
Purpose:    First-impression screen with logo, tagline, CTA
Props:      none (reads store)
State:      phase === 'landing'
Elements:
  - Logo:        BlockForge AI in custom font, centered
  - Tagline:     "Describe it. Watch it build. Explore it."
  - CTA:         "Start Building →" button
  - Gallery:     Horizontal scroll of example builds
Events:
  - onCTAClick:  → store.setPhase('prompting')
```

### `<PromptPanel />`
```
Purpose:    Collects user's build description and preferences
Props:      none (reads/writes store)
State:      phase === 'prompting'
Children:   PromptInput, SuggestionChips, StyleSelector, SizeSelector, GenerateButton
Events:
  - onSubmit:    → validate → store.startGeneration()
```

### `<PromptInput />`
```
Purpose:    Text input for build description
Props:      value, onChange, onSubmit
State:      Local focus state, character count
Element:    <textarea> with auto-resize
Validation: 3-200 characters
Animation:  Glowing border on focus
```

### `<SuggestionChips />`
```
Purpose:    Quick-fill prompt suggestions
Props:      suggestions: string[], onSelect: (text) => void
Data:
  - "🏰 Medieval Castle on a Hill"
  - "🌴 Floating Island with Waterfall"
  - "🏙️ Cyberpunk Skyscraper"
  - "🏯 Japanese Pagoda Garden"
  - "⛏️ Underground Dwarven Hall"
  - "🌋 Volcano Fortress"
Animation:  Stagger fade-in, hover lift
```

### `<StyleSelector />`
```
Purpose:    Choose visual style for the build
Props:      value, onChange
Options:    Classic, Fantasy, Medieval, Sci-Fi, Modern, Steampunk
Element:    Custom dropdown or radio pills
```

### `<SizeSelector />`
```
Purpose:    Choose build complexity
Props:      value, onChange
Options:
  - Small:  ~500-1,000 blocks
  - Medium: ~1,500-3,000 blocks
  - Epic:   ~3,000-5,000 blocks
Element:    Segmented control
```

### `<GenerateButton />`
```
Purpose:    Submit prompt to AI
Props:      disabled: boolean, onClick: () => void
State:      Disabled when input invalid or generating
Animation:  Press depth effect, disabled state grayed out
Text:       "⛏️ Generate" → "Generating..." during API call
```

### `<GenerationOverlay />`
```
Purpose:    Show AI generation progress
Props:      none (reads store)
State:      phase === 'generating'
Children:   ProgressRing, StatusText, BlockPalettePreview
```

### `<ProgressRing />`
```
Purpose:    Circular progress indicator
Props:      progress: number (0-100)
Element:    SVG circle with stroke-dashoffset animation
Animation:  Smooth fill, shimmer overlay
```

### `<StatusText />`
```
Purpose:    Show what the AI is currently doing
Props:      messages: string[]
Animation:  Typewriter reveal for each message
Messages:
  - "Analyzing your prompt..."
  - "Designing structure: {name}"
  - "Selecting materials: {palette}"
  - "Planning {count} blocks..."
  - "Calculating assembly sequence..."
  - "Ready to build!"
```

### `<BuildHUD />`
```
Purpose:    Minimal info during block assembly
Props:      none (reads store)
State:      phase === 'assembling'
Children:   BuildInfo, BlockCounter, SkipButton
```

### `<BlockCounter />`
```
Purpose:    Show blocks placed / total
Props:      current: number, total: number
Animation:  Number rolls up smoothly (not jumpy)
Element:    Styled span with monospace font
```

### `<ExploreHUD />`
```
Purpose:    Controls and actions during world exploration
Props:      none (reads store)
State:      phase === 'exploring'
Children:   Crosshair, BuildInfoCard, ControlsHint, ActionBar
Auto-hide:  ControlsHint hides after 5s of no input
```

### `<ShareModal />`
```
Purpose:    Export and share creation
Props:      isOpen, onClose, screenshotUrl
State:      Triggered by share button in ExploreHUD
Children:   Preview, Download, CopyLink, BuildAgain
Animation:  Slide up with backdrop blur
```

---

## Three.js Components Detail

### `<Scene />`
```
Purpose:    Root 3D scene container
Children:   Environment, Terrain, BuildGroup, Particles, PostProcessing, Camera
```

### `<DynamicSky />`
```
Purpose:    Procedural sky with sun position
Props:      timeOfDay: number (0-24), turbidity, rayleigh
Library:    @react-three/drei Sky component
Updates:    Sun position shifts during flythrough for golden-hour effect
```

### `<AtmosphericFog />`
```
Purpose:    Distance fog for depth and atmosphere
Props:      color, near, far
Library:    Three.js Fog
Color:      Matches sky horizon color
```

### `<SceneLighting />`
```
Purpose:    All light sources
Children:
  - DirectionalLight (sun) — casts shadows, warm color
  - AmbientLight — fill light, cool blue tint
  - PointLight[] — build-specific lights (lanterns, glowing blocks)
Shadow:     DirectionalLight shadow map (1024x1024)
```

### `<Terrain />`
```
Purpose:    Ground plane with Minecraft-style grass blocks
Props:      size, heightmap (optional)
Method:     InstancedMesh for grass/dirt blocks
Size:       32x32 block area around build (expandable)
Blocks:     Grass top, dirt sides, stone below surface
```

### `<BuildGroup />`
```
Purpose:    Container for the AI-generated structure
Props:      buildPlan: BuildPlan
Children:   InstancedBlocks, AssemblyParticles
Position:   Centered on terrain
```

### `<InstancedBlocks />`
```
Purpose:    Renders all build blocks efficiently
Props:      blocks: Block[], assemblyProgress: number
Method:     One InstancedMesh per block type
Texture:    UV lookup from texture atlas
Animation:  Matrix updates per frame during assembly
Count:      Up to 5,000 instances
```

### `<AssemblyParticles />`
```
Purpose:    Impact particles when blocks land
Props:      impacts: ImpactEvent[]
Method:     Three.js Points with custom shader
Lifecycle:  Created on impact, fade and die over 0.5s
Budget:     Max 500 active particles
```

### `<AmbientParticles />`
```
Purpose:    Atmospheric dust and fireflies
Props:      type: 'dust' | 'fireflies'
Method:     Three.js Points
Count:      50-100 particles
Movement:   Perlin noise-based drift
```

### `<PostProcessing />`
```
Purpose:    Screen-space visual effects
Props:      phase: AppPhase (effects change per phase)
Library:    @react-three/postprocessing
Effects:
  - Bloom:      Always on, intensity varies by phase
  - Vignette:   Always on, subtle
  - DOF:        Active during flythrough only
  - SSAO:       Active during exploration only
  - ChromaticAberration: Very subtle, always on
```

### `<CameraController />`
```
Purpose:    Manages all camera behaviors
Props:      mode: 'orbit' | 'flythrough' | 'fps' | 'transition'
Modes:
  - Orbit:      OrbitControls, auto-rotate, landing page
  - Flythrough:  CatmullRomCurve3 path animation
  - FPS:        PointerLockControls, WASD movement
  - Transition: Smooth tween between modes
```

---

## State Store Shape (Zustand)

```typescript
interface AppStore {
  // UI State
  phase: 'loading' | 'landing' | 'prompting' | 'generating' | 'assembling' | 'flythrough' | 'exploring'
  setPhase: (phase) => void

  // Prompt State
  promptText: string
  style: 'classic' | 'fantasy' | 'medieval' | 'scifi' | 'modern' | 'steampunk'
  size: 'small' | 'medium' | 'epic'
  setPromptText: (text) => void
  setStyle: (style) => void
  setSize: (size) => void

  // Generation State
  isGenerating: boolean
  generationProgress: number
  statusMessages: string[]
  buildPlan: BuildPlan | null
  error: string | null
  startGeneration: () => Promise<void>

  // World State
  blocks: Block[]
  terrain: TerrainData
  
  // Animation State
  assemblyProgress: number  // 0.0 - 1.0
  blocksPlaced: number
  totalBlocks: number
  isAssembling: boolean

  // Camera State  
  cameraMode: 'orbit' | 'flythrough' | 'fps' | 'transition'
  setCameraMode: (mode) => void
}
```

---

## Component Dependency Map

```mermaid
graph LR
    Store["Zustand Store"] --> UIOverlay
    Store --> Scene
    
    UIOverlay --> LandingHero
    UIOverlay --> PromptPanel
    UIOverlay --> GenerationOverlay
    UIOverlay --> BuildHUD
    UIOverlay --> ExploreHUD
    UIOverlay --> ShareModal
    
    Scene --> DynamicSky
    Scene --> Terrain
    Scene --> BuildGroup
    Scene --> PostProcessing
    Scene --> CameraController
    
    BuildGroup --> InstancedBlocks
    BuildGroup --> AssemblyParticles
    
    PromptPanel --> PromptInput
    PromptPanel --> SuggestionChips
    PromptPanel --> GenerateButton
    
    ExploreHUD --> ActionBar
    ActionBar --> ScreenshotButton
    ActionBar --> ShareButton
```
