# BlockForge AI — UI Architecture

## Design Philosophy

The UI is a **minimal, cinematic overlay** on a full-screen 3D experience. The interface should feel like a game HUD — present when needed, invisible when not. Every UI element uses the glassmorphism + dark theme to maintain immersion.

> **Rule**: The 3D scene is always the star. UI elements are supporting cast.

---

## Screen Map

```mermaid
graph TB
    subgraph "Full-Screen Canvas (always present)"
        A["3D Scene"]
    end

    subgraph "Overlay Layers"
        B["Landing Hero Overlay"]
        C["Prompt Input Panel"]
        D["Generation Progress"]
        E["Assembly HUD"]
        F["Flythrough Controls"]
        G["Explore HUD"]
        H["Share Modal"]
    end

    A --- B
    A --- C
    A --- D
    A --- E
    A --- F
    A --- G
    A --- H
```

Only ONE overlay is active at a time. Transitions between overlays use choreographed CSS animations.

---

## Layout System

### Base Layout (All Phases)

```
┌──────────────────────────────────────────────┐
│                                              │
│           FULL-SCREEN 3D CANVAS              │
│           (always behind everything)         │
│                                              │
│   ┌──────────────────────────────────────┐   │
│   │        OVERLAY LAYER (phase-dependent)│   │
│   │                                      │   │
│   │   Content changes per phase but      │   │
│   │   the canvas always stays behind     │   │
│   │                                      │   │
│   └──────────────────────────────────────┘   │
│                                              │
└──────────────────────────────────────────────┘
```

### Landing Layout

```
┌──────────────────────────────────────────────┐
│                                              │
│        ╔══════════════════════════╗           │
│        ║    B L O C K F O R G E  ║           │
│        ║          A I            ║           │
│        ╚══════════════════════════╝           │
│                                              │
│        Describe it. Watch it build.          │
│             Explore it.                      │
│                                              │
│        ┌──────────────────────┐              │
│        │   Start Building →   │              │
│        └──────────────────────┘              │
│                                              │
│  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐        │
│  │Demo │  │Demo │  │Demo │  │Demo │  ← Scroll│
│  │  1  │  │  2  │  │  3  │  │  4  │        │
│  └─────┘  └─────┘  └─────┘  └─────┘        │
│                                              │
└──────────────────────────────────────────────┘
```

### Prompt Input Layout

```
┌──────────────────────────────────────────────┐
│                                              │
│              (3D scene dimmed)               │
│                                              │
│    ┌─────────────────────────────────────┐   │
│    │ 🔮 Describe your world...           │   │
│    │                                     │   │
│    │ "a floating castle with waterfalls" │   │
│    └─────────────────────────────────────┘   │
│                                              │
│    🏰 Castle  🌴 Island  🏙️ Tower  🏯 Temple │
│                                              │
│    Style: [Classic ▾]   Size: [Medium ▾]     │
│                                              │
│        ┌──────────────────────┐              │
│        │    ⛏️ Generate       │              │
│        └──────────────────────┘              │
│                                              │
└──────────────────────────────────────────────┘
```

### Assembly HUD Layout

```
┌──────────────────────────────────────────────┐
│ ┌──────────────────┐                         │
│ │ Gothic Cathedral │                 [Skip]  │
│ │ 1,247 / 2,847 ▓▓▓▓▓▓▒▒▒▒        │        │
│ └──────────────────┘                         │
│                                              │
│           (3D block assembly in progress)     │
│                                              │
│                                              │
│                                              │
│                                              │
│                                              │
└──────────────────────────────────────────────┘
```

### Explore HUD Layout

```
┌──────────────────────────────────────────────┐
│                    ┌──────────────┐           │
│                    │ Gothic       │           │
│                    │ Cathedral    │           │
│                    │ 2,847 blocks │           │
│                    └──────────────┘           │
│                                              │
│                       +                       │
│                   (crosshair)                │
│                                              │
│                                              │
│                                              │
│ WASD to move                  📸  🔄  🔗  ⚙️ │
│ Mouse to look                                │
└──────────────────────────────────────────────┘
```

---

## Component Specifications

### 1. LandingHero

```
Purpose: First impression. Must wow within 3 seconds.
State: phase === 'landing'
Background: 3D scene with slow orbit camera

Elements:
├── Logo (BlockForge AI) — large, centered, glowing block-pixel font
├── Tagline — subtle fade-in, 1s delay
├── CTA Button — pulsing glow border, appears after 2s
└── Gallery Strip — horizontal scroll, appears on scroll-down

Animations:
├── Logo: typewriter block-by-block reveal (0.5s)
├── Tagline: fade up (0.3s, 1s delay)
├── CTA: scale-in + glow pulse loop (0.5s, 2s delay)
└── Gallery: slide-up on scroll trigger

Transitions:
├── CTA click → zoom camera into scene → fade out overlay (0.8s)
└── scroll → parallax shift on logo
```

### 2. PromptInput

```
Purpose: Capture user's build description
State: phase === 'prompting'
Background: 3D scene dimmed (overlay opacity)

Elements:
├── Input Field — large, glassmorphic panel, glowing border
├── Suggestion Chips — row of pre-made prompts
├── Style Selector — dropdown/radio: Classic, Fantasy, Sci-Fi, etc.
├── Size Selector — Small / Medium / Epic
└── Generate Button — block-textured, prominent

Animations:
├── Panel: slide up from bottom (0.4s, ease-out)
├── Chips: stagger fade-in (0.05s each, 0.3s delay)
├── Input focus: border glow intensifies
└── Generate press: scale(0.95) → scale(1.0) with haptic feel

Transitions:
├── Generate click → collapse panel → expand generation overlay
└── Chip click → fill input text with animation
```

### 3. GenerationOverlay

```
Purpose: Show AI is working, build anticipation
State: phase === 'generating'

Elements:
├── Progress Ring — circular progress indicator
├── Status Text — streaming messages about what AI is planning
├── Block Preview — small 3D preview of selected block palette
└── Cancel Button — subtle, allows returning to prompt

Animations:
├── Progress: smooth fill with shimmer effect
├── Status: typewriter text reveal
├── Preview: blocks rotate and float
└── Complete: ring explodes into particles → transitions

Transitions:
├── Complete → generation overlay dissolves → assembly begins
└── Error → shake + error message → retry button
```

### 4. BuildHUD

```
Purpose: Minimal info during the assembly show
State: phase === 'assembling'

Elements:
├── Build Name — top-left, small
├── Block Counter — "N / Total" with progress bar
└── Skip Button — top-right, subtle

Animations:
├── Counter: number rolls up smoothly
├── Progress bar: fills with block-texture pattern
└── All elements: very subtle entry, no distraction from 3D

Transitions:
├── Skip click → fast-forward to final state → flythrough
└── Complete → elements fade → flythrough begins
```

### 5. ExploreHUD

```
Purpose: Navigation help + actions during exploration
State: phase === 'exploring'

Elements:
├── Build Info — top-right card (name, block count)
├── Controls Hint — bottom-left (WASD / Mouse)
├── Action Bar — bottom-right (screenshot, new build, share, settings)
└── Crosshair — center, thin + minimal

Animations:
├── All elements: fade in with stagger (0.1s each)
├── Controls hint: auto-hides after 5s, shows on movement
└── Action buttons: hover scale + tooltip

Transitions:
├── Screenshot → flash + capture
├── New Build → confirm dialog → prompt phase
├── Share → share modal slides in
└── Pointer lock: UI dims when looking around
```

### 6. ShareModal

```
Purpose: Export and share the creation
State: Triggered from explore phase

Elements:
├── Screenshot Preview — large, centered
├── Download Button — PNG export
├── Copy Link Button — (MVP: just copies screenshot)
├── Social Buttons — Twitter/X, Reddit
└── Build Again CTA

Animations:
├── Modal: slide up with backdrop blur
├── Preview: fade in
├── Buttons: stagger slide-in
└── Close: slide down + backdrop clear
```

---

## Responsive Strategy

| Breakpoint | Behavior |
|---|---|
| Desktop (>1024px) | Full experience, all features |
| Tablet (768-1024px) | Slightly smaller UI, same 3D |
| Mobile (<768px) | Post-MVP — simplified UI, touch controls |

---

## Accessibility

| Feature | Implementation |
|---|---|
| Keyboard navigation | Tab through UI elements, Enter to activate |
| Screen reader | ARIA labels on all interactive elements |
| Reduced motion | `prefers-reduced-motion` disables 3D animations, shows static result |
| High contrast | CSS variable overrides for all colors |
| Focus indicators | Visible focus rings on all interactive elements |

---

## Z-Index Stack

```
z-index: 0    → 3D Canvas
z-index: 10   → Phase overlays (landing, prompt, HUDs)
z-index: 20   → Modals (share, settings)
z-index: 30   → Notifications / toasts
z-index: 100  → Loading screen (initial)
```
