# BlockForge AI — Development Roadmap

## Overview

This roadmap is optimized for **hackathon velocity** — ship the most impressive demo in the shortest time. Each phase builds on the last and produces a demoable milestone.

---

## Timeline Summary

```
Phase 0: Foundation        ████░░░░░░░░░░░░  (Day 1, ~4 hrs)
Phase 1: The Money Shot    ░░░░████████░░░░  (Day 1-2, ~8 hrs)
Phase 2: Full Loop         ░░░░░░░░░░████░░  (Day 2-3, ~6 hrs)
Phase 3: Polish            ░░░░░░░░░░░░░░██  (Day 3, ~4 hrs)
                           ──────────────────
                           Total: ~22 hrs focused work
```

---

## Phase 0: Foundation (4 hours)

**Goal**: Project scaffolded, 3D scene rendering, core state management working.

**Milestone**: A browser window showing a rotating 3D voxel terrain with sky and lighting.

### Tasks

| # | Task | Time | Priority |
|---|---|---|---|
| 0.1 | Initialize Next.js project with TypeScript | 15 min | 🔴 |
| 0.2 | Install dependencies (three, @react-three/fiber, @react-three/drei, @react-three/postprocessing, zustand, gsap) | 15 min | 🔴 |
| 0.3 | Set up CSS design system (globals.css with all variables) | 30 min | 🔴 |
| 0.4 | Create Zustand store with all slices | 30 min | 🔴 |
| 0.5 | Create base `<Canvas>` + `<Scene>` component | 30 min | 🔴 |
| 0.6 | Implement `<DynamicSky>` + `<AtmosphericFog>` + `<SceneLighting>` | 30 min | 🔴 |
| 0.7 | Implement `<Terrain>` with InstancedMesh grass blocks | 45 min | 🔴 |
| 0.8 | Implement `<CameraController>` orbit mode | 30 min | 🔴 |
| 0.9 | Create block texture atlas (programmatic, 16x16 per block face) | 30 min | 🟡 |

### Deliverable
- 3D scene with terrain, sky, and orbiting camera
- Project structure established
- State management ready

---

## Phase 1: The Money Shot (8 hours)

**Goal**: Type a prompt → watch blocks fly into position. This is the entire demo.

**Milestone**: A complete prompt → generate → assembly pipeline. Even if the UI is rough, the 3D animation is impressive.

### Tasks

| # | Task | Time | Priority |
|---|---|---|---|
| 1.1 | Create Gemini API route (`/api/generate`) with structured output | 1 hr | 🔴 |
| 1.2 | Define BuildPlan TypeScript interface and validation | 30 min | 🔴 |
| 1.3 | Create `<PromptPanel>` with basic input and generate button | 45 min | 🔴 |
| 1.4 | Implement `<InstancedBlocks>` renderer | 1 hr | 🔴 |
| 1.5 | **Implement block assembly animation system** | 2 hr | 🔴🔴🔴 |
| 1.6 | Implement assembly timing (slow → fast → slow) | 30 min | 🔴 |
| 1.7 | Add block impact particles | 45 min | 🔴 |
| 1.8 | Implement `<GenerationOverlay>` with progress | 30 min | 🟡 |
| 1.9 | Connect full pipeline: prompt → API → parse → render → animate | 1 hr | 🔴 |

### Deliverable
- Type a prompt, get AI build, watch it assemble
- Block assembly animation is smooth and impressive
- Works end-to-end even if UI is minimal

### Risk Mitigation
- **Fallback builds**: Create 3-5 template BuildPlans (castle, tower, house, bridge, tree) to use if Gemini returns invalid JSON
- **Timeout handling**: 15-second timeout with fallback to best-matching template

---

## Phase 2: Full Loop (6 hours)

**Goal**: Complete the user journey — landing page, cinematic flythrough, exploration mode.

**Milestone**: The full experience from landing to explore is polished and continuous.

### Tasks

| # | Task | Time | Priority |
|---|---|---|---|
| 2.1 | Create `<LandingHero>` with logo, tagline, CTA | 1 hr | 🔴 |
| 2.2 | 3D hero scene: slow orbit of a showcase pre-built world | 30 min | 🔴 |
| 2.3 | Implement cinematic camera flythrough (spline paths) | 1.5 hr | 🔴 |
| 2.4 | Implement FPS exploration mode (PointerLock + WASD) | 1 hr | 🔴 |
| 2.5 | Create `<ExploreHUD>` with controls and action bar | 30 min | 🟡 |
| 2.6 | Implement screenshot capture (canvas.toDataURL) | 30 min | 🟡 |
| 2.7 | Phase transitions (animated UI changes between phases) | 1 hr | 🟡 |

### Deliverable
- Full user journey: Land → Prompt → Generate → Build → Flythrough → Explore → Screenshot
- Camera transitions are smooth
- Phase transitions feel cinematic

---

## Phase 3: Polish (4 hours)

**Goal**: Make everything feel premium. This phase separates "cool demo" from "wow, this is real."

**Milestone**: Demo-ready, visually stunning, handles edge cases.

### Tasks

| # | Task | Time | Priority |
|---|---|---|---|
| 3.1 | Post-processing: bloom, vignette, DOF | 45 min | 🟡 |
| 3.2 | Ambient particles (dust, fireflies) | 30 min | 🟡 |
| 3.3 | Suggestion chips on prompt page | 15 min | 🟢 |
| 3.4 | Style/size selectors | 15 min | 🟢 |
| 3.5 | Landing page gallery/examples | 30 min | 🟢 |
| 3.6 | Error handling and fallback builds | 30 min | 🟡 |
| 3.7 | Loading screen | 15 min | 🟢 |
| 3.8 | Performance optimization (profile and fix bottlenecks) | 30 min | 🟡 |
| 3.9 | Share modal | 15 min | 🟢 |
| 3.10 | Final visual pass (colors, spacing, animations) | 30 min | 🟡 |

### Deliverable
- Production-quality visuals
- Smooth 60 FPS
- All edge cases handled gracefully
- Share-worthy screenshots

---

## Phase 4: Stretch Goals (If Time Permits)

These are **not in MVP** but would elevate the demo significantly.

| # | Feature | Impact | Effort |
|---|---|---|---|
| 4.1 | Time-of-day cycle during flythrough | High | 1 hr |
| 4.2 | Multiple assembly pattern options | Medium | 1 hr |
| 4.3 | Build history / gallery page | Medium | 2 hrs |
| 4.4 | Sound effects (block placement sounds) | High | 1 hr |
| 4.5 | Biome-specific terrain (snow, desert, ocean) | Medium | 2 hrs |
| 4.6 | Water rendering (reflective plane) | High | 2 hrs |
| 4.7 | Block placement glow trails (custom shaders) | Medium | 1.5 hrs |
| 4.8 | Social share with OpenGraph image | Medium | 1 hr |

---

## Dependency Graph

```mermaid
graph TD
    A["0.1 Project Setup"] --> B["0.3 CSS Design System"]
    A --> C["0.4 Zustand Store"]
    A --> D["0.5 Canvas + Scene"]
    
    D --> E["0.6 Sky + Fog + Lighting"]
    D --> F["0.7 Terrain"]
    D --> G["0.8 Camera Orbit"]
    
    C --> H["1.1 Gemini API Route"]
    C --> I["1.3 Prompt Panel"]
    
    F --> J["1.4 InstancedBlocks"]
    J --> K["1.5 Assembly Animation ⭐"]
    K --> L["1.6 Assembly Timing"]
    K --> M["1.7 Impact Particles"]
    
    H --> N["1.9 Full Pipeline"]
    I --> N
    K --> N
    
    G --> O["2.3 Camera Flythrough"]
    G --> P["2.4 FPS Exploration"]
    
    B --> Q["2.1 Landing Hero"]
    N --> R["2.7 Phase Transitions"]
    
    O --> S["3.1 Post-Processing"]
    P --> T["3.8 Performance Optimization"]

    style K fill:#e94560,stroke:#fff,color:#fff
    style N fill:#533483,stroke:#fff,color:#fff
    style Q fill:#0f3460,stroke:#fff,color:#fff
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Gemini returns invalid JSON | Medium | High | Strict schema + template fallbacks |
| Assembly animation performance | Medium | Critical | InstancedMesh, limit block count |
| WebGL compatibility issues | Low | High | Feature detection, fallback page |
| Scope creep on "cool features" | High | Medium | Strict phase gates, MVP-first |
| Texture loading slow | Low | Medium | Programmatic textures, no external files |
| Camera flythrough feels robotic | Medium | Medium | Bezier curves, easing functions |

---

## Definition of Done (Per Phase)

### Phase 0 ✅
- [ ] 3D terrain renders at 60 FPS
- [ ] Sky + lighting look cinematic
- [ ] Camera orbits smoothly
- [ ] State store works (can log state changes)

### Phase 1 ✅
- [ ] Can type a prompt and get AI-generated build
- [ ] Blocks animate into position impressively
- [ ] Assembly has slow-start, acceleration, slow-finish
- [ ] Impact particles fire on block landing
- [ ] At least 3 template fallback builds ready

### Phase 2 ✅
- [ ] Landing page makes you want to try it
- [ ] Camera flythrough feels cinematic
- [ ] FPS exploration mode works (WASD + mouse)
- [ ] Phase transitions are smooth
- [ ] Screenshot capture works

### Phase 3 ✅
- [ ] Post-processing effects active
- [ ] No visible bugs or glitches
- [ ] Handles API errors gracefully
- [ ] Performance at 60 FPS on mid-range hardware
- [ ] Ready for demo
