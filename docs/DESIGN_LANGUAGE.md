# BlockForge AI — Design Language

## Brand Identity

### Name & Voice
- **Name**: BlockForge AI
- **Voice**: Creative, magical, confident. Not corporate. Feels like a gifted friend built this.
- **Tone words**: Wonder, Power, Craft, Magic, Create

### Logo Concept
- Stylized anvil/forge made of Minecraft-style blocks
- "BlockForge" in a custom pixel-inspired display font
- "AI" as a glowing accent, slightly smaller
- Can be rendered as 3D blocks in the hero scene

---

## Color System

### Core Palette

| Token | Value | Usage |
|---|---|---|
| `--bg-primary` | `#0a0a12` | Main background, deepest dark |
| `--bg-secondary` | `#12122a` | Card backgrounds, panels |
| `--bg-tertiary` | `#1a1a3e` | Hover states, elevated surfaces |
| `--surface-glass` | `rgba(255, 255, 255, 0.05)` | Glassmorphic panels |
| `--surface-glass-border` | `rgba(255, 255, 255, 0.1)` | Glass panel borders |

### Accent Colors

| Token | Value | Usage |
|---|---|---|
| `--accent-primary` | `#7c3aed` | Main brand purple (buttons, focus) |
| `--accent-primary-glow` | `rgba(124, 58, 237, 0.4)` | Glow effects |
| `--accent-secondary` | `#06b6d4` | Cyan highlights (info, links) |
| `--accent-warm` | `#f59e0b` | Amber (warnings, lantern glow) |
| `--accent-success` | `#10b981` | Green (success, complete) |
| `--accent-danger` | `#ef4444` | Red (errors, destructive) |

### Block-Inspired Colors (used in 3D scene & themed UI elements)

| Token | Value | Inspiration |
|---|---|---|
| `--block-grass` | `#5d8c3e` | Minecraft grass top |
| `--block-dirt` | `#8b6914` | Minecraft dirt |
| `--block-stone` | `#7f7f7f` | Minecraft stone |
| `--block-oak` | `#a0724a` | Oak plank |
| `--block-dark-oak` | `#3e2912` | Dark oak |
| `--block-cobblestone` | `#6b6b6b` | Cobblestone |
| `--block-glass` | `rgba(180, 220, 255, 0.3)` | Glass block |
| `--block-glowstone` | `#ffcc00` | Glowstone |
| `--block-water` | `#3366cc` | Water surface |
| `--block-lava` | `#ff4400` | Lava glow |

### Gradient Presets

```css
/* Hero background gradient */
--gradient-hero: linear-gradient(135deg, #0a0a12 0%, #1a0a2e 50%, #0a1a2e 100%);

/* Button gradient */
--gradient-button: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);

/* Ambient glow */
--gradient-glow: radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%);

/* Golden hour (scene lighting reference) */
--gradient-golden: linear-gradient(180deg, #ffd89b 0%, #e6846e 50%, #8b5e8b 100%);
```

---

## Typography

### Font Stack

```css
/* Display / Headers — Pixel-inspired, bold */
--font-display: 'Press Start 2P', 'Silkscreen', monospace;

/* UI / Body — Clean, modern, readable */
--font-body: 'Inter', 'SF Pro', -apple-system, sans-serif;

/* Code / Data — Technical readouts */
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

### Type Scale

| Token | Size | Weight | Usage |
|---|---|---|---|
| `--text-hero` | 3rem (48px) | 700 | Main title only |
| `--text-h1` | 2rem (32px) | 700 | Section headers |
| `--text-h2` | 1.5rem (24px) | 600 | Sub-headers |
| `--text-h3` | 1.25rem (20px) | 600 | Card titles |
| `--text-body` | 1rem (16px) | 400 | Body text |
| `--text-small` | 0.875rem (14px) | 400 | Captions, labels |
| `--text-xs` | 0.75rem (12px) | 400 | HUD data, counters |

### Text Colors

| Token | Value | Usage |
|---|---|---|
| `--text-primary` | `#f0f0f5` | Main text |
| `--text-secondary` | `#9ca3af` | Subdued text |
| `--text-muted` | `#6b7280` | Disabled / tertiary |
| `--text-accent` | `var(--accent-primary)` | Links, highlights |

---

## Spacing & Layout

### Spacing Scale (8px base)

| Token | Value |
|---|---|
| `--space-xs` | `4px` |
| `--space-sm` | `8px` |
| `--space-md` | `16px` |
| `--space-lg` | `24px` |
| `--space-xl` | `32px` |
| `--space-2xl` | `48px` |
| `--space-3xl` | `64px` |
| `--space-4xl` | `96px` |

### Border Radius

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | `4px` | Small elements, chips |
| `--radius-md` | `8px` | Cards, inputs |
| `--radius-lg` | `12px` | Panels, modals |
| `--radius-xl` | `16px` | Large panels |
| `--radius-full` | `9999px` | Pills, circular elements |

---

## Component Styles

### Glassmorphic Panel

```css
.glass-panel {
  background: var(--surface-glass);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--surface-glass-border);
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}
```

### Primary Button

```css
.btn-primary {
  background: var(--gradient-button);
  color: white;
  font-family: var(--font-body);
  font-weight: 600;
  padding: var(--space-md) var(--space-xl);
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px var(--accent-primary-glow);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 25px var(--accent-primary-glow);
}

.btn-primary:active {
  transform: translateY(0);
  box-shadow: 0 2px 10px var(--accent-primary-glow);
}
```

### Input Field

```css
.input-field {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: var(--text-body);
  padding: var(--space-md) var(--space-lg);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.input-field:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-glow);
}
```

### Suggestion Chip

```css
.chip {
  background: var(--surface-glass);
  backdrop-filter: blur(10px);
  border: 1px solid var(--surface-glass-border);
  border-radius: var(--radius-full);
  padding: var(--space-sm) var(--space-md);
  color: var(--text-secondary);
  font-size: var(--text-small);
  cursor: pointer;
  transition: all 0.2s ease;
}

.chip:hover {
  background: rgba(124, 58, 237, 0.15);
  border-color: var(--accent-primary);
  color: var(--text-primary);
  transform: translateY(-2px);
}
```

---

## 3D Scene Visual Direction

### Lighting Reference (from images)

| Property | Setting | Rationale |
|---|---|---|
| Sun angle | 30-45° elevation | Golden-hour warmth, long shadows |
| Sun color | `#ffd89b` | Warm amber, reference image 2 |
| Ambient color | `#4466aa` | Cool blue fill, contrast with warm sun |
| Ambient intensity | 0.3 | Dark enough for drama, light enough to see |
| Shadow softness | Soft (PCF) | Realistic, not harsh |
| Fog color | `#c8a882` | Warm haze, reference image 2 |
| Fog near/far | 50 / 200 | Close enough for atmosphere, far enough for builds |

### Block Aesthetic

- **Texture resolution**: 16×16 pixels per face (classic Minecraft)
- **Texture style**: Flat colors with subtle noise, not photo-realistic
- **Edge treatment**: Slight dark border on block edges (0.5px line)
- **Block size**: 1 unit³ in Three.js world space

### Terrain Style

- **Grass**: Bright green top, brown sides (classic Minecraft)
- **Terrain shape**: Gentle hills, 1-3 block variation, not flat
- **Extent**: 48×48 blocks visible around build
- **Sub-surface**: 3 layers: grass → dirt → stone

### Sky Reference

- **Type**: Procedural gradient sky with sun disc
- **Clouds**: Sparse, Minecraft-style blocky or soft volumetric
- **Stars**: Visible in darker sky regions (tiny points)
- **Time**: Default to ~4:30pm (golden hour)

---

## Motion Design Principles

1. **Easing**: Use `cubic-bezier(0.22, 1, 0.36, 1)` for most UI animations (fast start, smooth end)
2. **Duration**: 
   - Micro-interactions: 150-200ms
   - Transitions: 300-500ms
   - 3D camera moves: 1000-3000ms
3. **Stagger**: Multi-element reveals use 50ms stagger between items
4. **Spring**: Block placement uses spring physics (slight overshoot + settle)
5. **Parallax**: Landing page elements shift at different rates on mouse move

---

## Responsive Breakpoints

```css
/* Mobile first, then scale up */
--breakpoint-sm: 640px;
--breakpoint-md: 768px;
--breakpoint-lg: 1024px;
--breakpoint-xl: 1280px;
--breakpoint-2xl: 1536px;
```

---

## Iconography

- **Style**: Emoji for MVP (🏰 🌴 📸 ⚙️) — fast, universal, no asset loading
- **Future**: Custom pixel-art icon set matching Minecraft aesthetic
- **Action buttons**: Outlined icons, 24px, with hover fill

---

## Do's and Don'ts

### ✅ Do
- Use dark backgrounds — the 3D scene pops against dark
- Use glow effects sparingly — they signal interactive elements
- Keep UI minimal during 3D experiences — never compete with the scene
- Use the pixel font for headers only — body text must be readable
- Animate with purpose — every animation should guide attention

### ❌ Don't
- Use light/white backgrounds — kills the cinematic mood
- Cover more than 30% of screen with UI during 3D phases
- Use more than 2 fonts on screen simultaneously
- Add UI elements without clear function
- Use default browser styles for any visible element
