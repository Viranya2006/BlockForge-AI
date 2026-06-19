# BlockForge AI — User Flow

## Overview

The user journey is a linear cinematic pipeline: **Land → Prompt → Generate → Build → Explore → Share**. Every transition is animated. There are no dead ends.

---

## Flow Diagram

```mermaid
flowchart TD
    A["🌐 Landing Page"] -->|"Scroll or Click CTA"| B["✍️ Prompt Input"]
    B -->|"Submit Prompt"| C["🤖 AI Generation"]
    C -->|"Build Plan Ready"| D["🏗️ Block Assembly"]
    D -->|"Build Complete"| E["🎬 Cinematic Flythrough"]
    E -->|"Flythrough Ends"| F["🎮 Explore World"]
    F -->|"Export Button"| G["📸 Screenshot / Share"]
    F -->|"New Build Button"| B
    G -->|"Build Again"| B

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#16213e,stroke:#0f3460,color:#fff
    style C fill:#0f3460,stroke:#533483,color:#fff
    style D fill:#533483,stroke:#e94560,color:#fff
    style E fill:#e94560,stroke:#f5c518,color:#fff
    style F fill:#1a1a2e,stroke:#00d2ff,color:#fff
    style G fill:#16213e,stroke:#00d2ff,color:#fff
```

---

## Phase 1: Landing Page

### What the User Sees
- Full-screen 3D voxel scene slowly rotating — a pre-built showcase world (gothic castle, floating island, or cyberpunk city)
- Atmospheric particles, volumetric fog, golden-hour lighting
- Title: **"BlockForge AI"** with glowing block-pixel font
- Subtitle: *"Describe it. Watch it build. Explore it."*
- Large pulsing CTA button: **"Start Building →"**
- Below fold: example gallery carousel showing 3-4 AI-generated builds

### Interactions
- Mouse parallax on the 3D scene (subtle camera movement tracking cursor)
- Scroll reveals example builds with horizontal scroll animation
- CTA click transitions to prompt input with a camera zoom-in effect

### Transition to Next Phase
- Camera zooms into the 3D world, scene fades → prompt input screen emerges

---

## Phase 2: Prompt Input

### What the User Sees
- Dark, focused interface — the 3D scene dims in background
- Large text input with glowing border: *"Describe your world..."*
- Suggestion chips below: `🏰 Medieval Castle` `🌴 Floating Island` `🏙️ Cyberpunk Tower` `🏯 Japanese Temple` `⛏️ Underground Base`
- Style selector: `Classic` `Fantasy` `Sci-Fi` `Medieval` `Modern`
- Size selector: `Small` `Medium` `Epic`
- Generate button with block-texture pattern

### Interactions
- Clicking a suggestion chip fills the prompt input
- Typing shows real-time character count
- Generate button has a satisfying press animation (block pushes in)
- Keyboard shortcut: `Enter` to submit (with `Ctrl+Enter` for multiline)

### Validation
- Minimum 3 characters
- Maximum 200 characters
- Empty prompt → shake animation on input

### Transition to Next Phase
- Button press → input collapses → generation UI expands

---

## Phase 3: AI Generation

### What the User Sees
- "Thinking" animation: wireframe grid appears, blocks sketch themselves in outline form
- Streaming text showing what the AI is planning:
  - *"Analyzing prompt..."*
  - *"Designing structure: Gothic Cathedral"*
  - *"Planning blocks: 2,847 blocks"*
  - *"Choosing materials: Stone, Glass, Dark Oak"*
- Progress bar fills based on stream progress
- Small 3D preview showing block palette being selected

### Under the Hood
- Gemini API call with structured output schema
- Response streams as JSON chunks
- Build plan includes: block positions, block types, assembly order, camera waypoints

### Error Handling
- API timeout → "Let's try a different approach" with retry button
- Invalid response → fall back to template build matching keywords
- Rate limit → queue with position indicator

### Transition to Next Phase
- Progress bar hits 100% → "Ready to Build!" → auto-transition to assembly

---

## Phase 4: Block Assembly (THE MONEY SHOT)

### What the User Sees
- Camera pulls back to wide angle showing empty terrain
- Blocks begin flying in from off-screen, assembling the structure
- Assembly patterns (configurable per build):
  - **Layer-by-layer**: Foundation first, walls rise, roof caps
  - **Explosion-in**: All blocks fly from edges to center
  - **Spiral**: Blocks spiral upward like a tornado
  - **Cascade**: Blocks rain down from above and lock into place
- Each block has:
  - Motion trail (subtle glow matching block color)
  - Landing impact particles (tiny block fragments)
  - Satisfying "lock-in" micro-animation (slight overshoot + settle)
- Block count ticker in corner: "847 / 2,847 blocks placed"
- Assembly speed accelerates over time (slow start → increasingly rapid)

### Camera During Assembly
- Starts wide establishing shot
- Slowly orbits during build
- Occasionally cuts to detail shots of interesting sections
- Ends with a dramatic pull-back to reveal the complete build

### Transition to Next Phase
- Last block places → dramatic pause → all lights in the build "turn on" → camera begins flythrough

---

## Phase 5: Cinematic Flythrough

### What the User Sees
- Automated camera path around and through the completed build
- Camera follows a spline path with:
  - Wide establishing orbit
  - Close-up detail pass
  - Interior fly-through (if applicable)
  - Final dramatic pullback with the whole build in frame
- Depth-of-field shifts focus between foreground and background
- Time-of-day shifts during flythrough (sunrise → golden hour)
- Subtle particle effects (floating dust, fireflies at dusk)

### Interactions
- Click anywhere or press `Space` to skip → jump to explore mode
- Camera path takes ~15-20 seconds

### Transition to Next Phase
- Flythrough ends → camera smoothly transitions to FPS perspective → explore mode

---

## Phase 6: World Exploration

### What the User Sees
- First-person perspective with Minecraft-style crosshair
- WASD movement + mouse look (or touch controls on mobile)
- The completed build is fully explorable
- Terrain extends around the build
- Sky box with dynamic clouds
- Time-of-day cycle (subtle)

### HUD Elements
- Top-right: Build name & block count
- Bottom-left: Controls hint (WASD to move, Mouse to look)
- Bottom-right: Action buttons:
  - 📸 Screenshot
  - 🔄 New Build
  - 🔗 Share
  - ⚙️ Settings (camera speed, FOV)

### Interactions
- Walk around and through the build
- Look at blocks (tooltip shows block type)
- Screenshot captures current view with UI hidden
- Share generates a link (or downloads image)

---

## Phase 7: Export & Share

### What the User Sees
- Screenshot mode: UI hides, screen flash → image saved
- Share modal:
  - Preview of screenshot
  - Copy link button
  - Download PNG button
  - Social share buttons (Twitter/X, Reddit)
  - "Build Again" CTA

### Future (Post-MVP)
- Blueprint export (JSON format for re-importing)
- Build gallery page
- Embed code for websites

---

## Error States & Edge Cases

| Scenario | Handling |
|---|---|
| WebGL not supported | Show static fallback page with demo video |
| API key missing | Show demo mode with pre-built worlds |
| Very slow connection | Aggressive loading states, reduced block count |
| User resizes window | Three.js renderer auto-resizes |
| User navigates away during build | Pause animation, resume on return |
| Prompt is gibberish | AI generates creative interpretation or falls back to random template |
| Build too large for device | Auto-reduce quality, show performance warning |

---

## Mobile Considerations (Post-MVP)

- Touch joystick for movement
- Gyroscope for camera look
- Reduced block count
- Simplified shaders
- Portrait-optimized UI layout
