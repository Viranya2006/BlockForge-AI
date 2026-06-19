# BlockForge AI — Animation System

## Animation Philosophy

> **Every animation must serve the narrative.** The story is: "AI imagines → blocks fly → world exists." Animations should make this feel magical, not mechanical.

Key principles:
1. **Anticipation → Action → Settle** — classic animation principles
2. **Nothing pops in** — everything has an entrance
3. **Speed conveys intelligence** — faster = smarter AI
4. **Sound-sync ready** — animations timed for future SFX hooks

---

## Animation Categories

### Category 1: Block Assembly Animations (THE STAR)

These are the most important animations in the entire product. They must be jaw-dropping.

#### Assembly Patterns

| Pattern | Description | Best For | Visual |
|---|---|---|---|
| **Layer-by-Layer** | Blocks place bottom to top, one Y-level at a time | Castles, Buildings | Foundation rises like a timelapse |
| **Spiral** | Blocks spiral upward from center | Towers, Trees | Tornado-like formation |
| **Cascade** | Blocks rain from above and lock into position | Floating Islands | Magical gravity-defying feel |
| **Explosion-In** | Blocks fly from all directions to the center | Any structure | Dramatic convergence |
| **Wave** | Blocks ripple outward from a central point | Flat structures, Bases | Satisfying ripple effect |

#### Block Flight Animation (per block)

```
Phase 1: SPAWN (0.0s - 0.05s)
├── Block appears at origin point (off-screen or sky)
├── Scale: 0 → 0.3 (fast pop)
├── Opacity: 0 → 0.8
└── Glow: bright flash at spawn

Phase 2: FLIGHT (0.05s - 0.3s)
├── Block moves along curved path to target position
├── Path: Bezier curve with slight arc (not straight line)
├── Rotation: tumble during flight (random axis, 1-2 rotations)
├── Trail: thin luminous trail matching block color
└── Speed: accelerates then decelerates (ease-in-out)

Phase 3: IMPACT (0.3s - 0.4s)
├── Block overshoots target by 5% then settles back
├── Scale: 1.05 → 1.0 (bounce)
├── Impact particles: 4-8 tiny fragments burst outward
├── Flash: brief white flash on landing face
└── Camera: micro-shake if block is large/important

Phase 4: SETTLE (0.4s - 0.5s)
├── Block reaches final position
├── Scale: locked at 1.0
├── Opacity: 1.0
├── Glow fades
└── Block becomes part of static world
```

#### Assembly Timing Strategy

```
Time ────────────────────────────────────────────────►

Blocks/    │  ▓          ← slow start (10 blocks/sec)
Frame      │  ▓▓
           │  ▓▓▓
           │  ▓▓▓▓
           │  ▓▓▓▓▓▓
           │  ▓▓▓▓▓▓▓▓
           │  ▓▓▓▓▓▓▓▓▓▓▓▓   ← accelerating (50 blocks/sec)
           │  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  ← rush (200+ blocks/sec)
           │  ▓▓▓▓▓   ← final slow (last 20 blocks placed deliberately)
           └──────────────────────────────────────────

Total assembly time target: 8-15 seconds for medium build
```

- **Phase 1 (0-20%)**: Slow, deliberate placement. Let user see individual blocks fly in. Foundation establishing.
- **Phase 2 (20-80%)**: Rapidly accelerating. Creates "the AI is going fast" feeling. Most blocks placed here.
- **Phase 3 (80-95%)**: Rush — hundreds of blocks per second. Visually overwhelming in the best way.
- **Phase 4 (95-100%)**: Slow down for final detail blocks. Last block gets a special "crown" animation.

#### Last Block Animation

```
The final block:
├── Pauses in the air for 0.5s (anticipation)
├── Glows brighter than all others
├── Camera zooms in slightly
├── Slowly descends to position
├── Impact creates larger particle burst
├── All build lights "turn on" simultaneously
└── Camera pulls back to reveal complete build
```

---

### Category 2: Camera Animations

#### Camera Modes

| Mode | Usage | Control |
|---|---|---|
| **Orbit** | Landing page, idle showcase | Automatic slow rotation |
| **Flythrough** | Post-assembly cinematic | Spline-based automated path |
| **First-Person** | World exploration | WASD + mouse look |
| **Transition** | Between modes | Smooth interpolation |

#### Flythrough Path Design

```
Waypoint 1: Wide Establishing Shot
├── Position: Far back, elevated 45°
├── Duration: 3s
└── Effect: Slow zoom in

Waypoint 2: Close-Up Detail Pass
├── Position: Close to most detailed section
├── Duration: 3s
└── Effect: Shallow DOF, rack focus

Waypoint 3: Interior Pass (if applicable)
├── Position: Inside the structure
├── Duration: 3s
└── Effect: Reveal interior, look up

Waypoint 4: Dramatic Pull-Back
├── Position: Pulls away from structure
├── Duration: 4s
└── Effect: Full build revealed, sunset lighting shift

Path Interpolation: CatmullRom spline (smooth, no sharp corners)
```

#### Camera Shake System

```
Triggers:
├── Block impact (large blocks)     → intensity: 0.02, duration: 0.1s
├── Build phase transition          → intensity: 0.03, duration: 0.2s
├── Final block placement           → intensity: 0.05, duration: 0.3s
└── Explosion-in assembly start     → intensity: 0.04, duration: 0.5s

Implementation: Random offset to camera position, spring-damped decay
```

---

### Category 3: UI Animations

#### Phase Transitions

```
Landing → Prompt:
├── Logo: scale down + move to top-left (0.5s)
├── CTA: fade out (0.2s)
├── Prompt panel: slide up from bottom (0.4s)
├── 3D scene: camera zooms in + overlay dims (0.8s)
└── Total transition: 0.8s

Prompt → Generating:
├── Input panel: collapse height (0.3s)
├── Progress overlay: expand from center (0.4s)
├── 3D scene: camera shifts to wide angle (1s)
└── Total transition: 0.5s

Generating → Assembling:
├── Progress overlay: particles → dissolve (0.5s)
├── HUD elements: fade in corners (0.3s)
├── 3D scene: camera established, assembly begins
└── Total transition: 0.5s

Assembling → Flythrough:
├── HUD: fade out (0.3s)
├── Camera: smooth transition to first waypoint (1s)
├── Build: all lights activate (0.5s, stagger)
└── Total transition: 1s

Flythrough → Exploring:
├── Camera: ease to eye-level (1s)
├── Explore HUD: fade in (0.3s)
├── Crosshair: appear (0.1s)
├── Controls hint: slide in from bottom (0.3s)
└── Total transition: 1s
```

#### Micro-Animations

| Element | Animation | Trigger |
|---|---|---|
| CTA Button | Glow pulse (infinite) | Visible on screen |
| Input border | Shimmer on focus | Focus event |
| Suggestion chips | Hover lift + shadow | Mouse enter |
| Generate button | Press depth + release | Click |
| Progress ring | Smooth fill + shimmer | During generation |
| Block counter | Number roll-up | Each frame during assembly |
| Action buttons | Scale up + tooltip | Hover |
| Screenshot | Flash + shutter | Click |

---

### Category 4: Particle Effects

#### Block Assembly Particles

```
On Block Impact:
├── Count: 4-8 particles per block
├── Shape: Tiny cubes (1/8 block size)
├── Color: Match parent block color
├── Velocity: Burst outward from impact point
├── Lifetime: 0.3-0.8s
├── Gravity: Slight downward pull
└── Fade: Opacity 1.0 → 0.0 over lifetime
```

#### Ambient Particles

```
Floating Dust:
├── Count: 50-100 active particles
├── Shape: Points (no geometry)
├── Color: Warm white, low opacity (0.1-0.3)
├── Movement: Slow drift upward + Perlin noise wandering
├── Distribution: Around the build, within camera view
└── Purpose: Adds life, depth, atmosphere

Fireflies (dusk lighting):
├── Count: 20-30
├── Shape: Points with glow
├── Color: Warm amber
├── Movement: Random wandering, occasional pause
├── Glow: Pulsing opacity (0.3-1.0, random phase)
└── Purpose: Magical atmosphere during flythrough
```

#### Post-Processing Effects

```
During Assembly:
├── Bloom: Medium intensity on glowing blocks
├── DOF: Subtle, focus on active build area
└── Vignette: Light, adds cinematic frame

During Flythrough:
├── Bloom: Increased for dramatic lighting
├── DOF: Active, rack focus between fore/background
├── Vignette: Medium
├── Color grading: Warm shift toward golden hour
└── Film grain: Very subtle (2%)

During Exploration:
├── Bloom: Light
├── DOF: Off (or toggle in settings)
├── Vignette: Light
└── SSAO: Subtle ambient occlusion for depth
```

---

## Performance Guidelines

| Rule | Detail |
|---|---|
| Max simultaneous flying blocks | 100 (queue remainder) |
| Particle budget | 500 active particles max |
| Animation frame budget | All animations must complete work in < 4ms per frame |
| LOD for particles | Reduce count based on FPS (if <45 FPS, halve particles) |
| GPU instancing required | All block animations via InstancedMesh matrix updates |
| Avoid `new` in loops | Pre-allocate all Vector3, Matrix4, Color objects |

---

## Implementation Priority

1. 🔴 **Block assembly animation** — This IS the product
2. 🔴 **Camera flythrough** — The cinematic payoff
3. 🟡 **UI phase transitions** — Polish that makes it feel professional
4. 🟡 **Impact particles** — Adds satisfying weight to block placement
5. 🟢 **Ambient particles** — Atmosphere enhancer
6. 🟢 **Post-processing** — Final visual polish layer
7. 🟢 **Camera shake** — Subtle but impactful
