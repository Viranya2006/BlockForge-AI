/* ==============================================
   BlockForge AI — Dynamic Generation API Route
   ============================================== */

import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { buildVoxelWorld, GeminiLayout, GeminiStructure } from '@/lib/proceduralGenerator';
import fs from 'fs';
import path from 'path';

const SYSTEM_PROMPT = `You are a Minecraft build layout planner AI. Given a user's description, generate a high-level layout plan as JSON.

RULES:
- A layout plan consists of a list of structures.
- Supported structure types: "pool", "tower", "castle", "house", "island", "city", "bridge", "garden", "volcano", "dungeon".
- All structures are centered around (x=0, z=0) at base ground level y=1, unless they are placed in relation to one another.
- Coordinate Y is up. High structures or floating islands should have Y offset greater than 1 (e.g. Y=8 for floating island). Pools or dungeons can start at Y=1 and extend downward (using depth).
- Set appropriate sizes (width, height, length, depth) matching the requested build size (small: max size 8-10, medium: max size 15-20, epic: max size 25-30).
- Choose appropriate block types for material and secondaryMaterial from the allowed Minecraft block types:
  Natural: grass, dirt, stone, cobblestone, sand, gravel, snow, moss
  Wood: oak_log, oak_planks, dark_oak, dark_oak_planks, birch_planks, spruce_planks
  Stone variants: stone_bricks, mossy_stone_bricks, deepslate, bricks, nether_bricks, quartz, sandstone, prismarine
  Special/Metal: iron, gold, diamond, emerald, copper, obsidian, crying_obsidian, purpur, end_stone
  Glass: glass, stained_glass_blue, stained_glass_red, stained_glass_purple
  Lights: glowstone, sea_lantern, lantern, redstone_lamp
  Decorations: leaves, dark_leaves, flowering_leaves, vine, wool_white, wool_red, wool_blue, concrete_white, concrete_black, concrete_cyan
  Liquids: water, lava, ice
- Specify an assemblyPattern: "layer_by_layer", "spiral", "cascade", "explosion_in", or "wave".

Respond with ONLY valid JSON matching this schema:
{
  "theme": "string describing the layout overall theme",
  "assemblyPattern": "layer_by_layer",
  "structures": [
    {
      "type": "tower",
      "x": 0,
      "y": 1,
      "z": 0,
      "width": 8,
      "height": 18,
      "length": 8,
      "material": "stone_bricks",
      "secondaryMaterial": "dark_oak_planks"
    }
  ]
}`;

function getLocalLayout(prompt: string, style: string, size: string): GeminiLayout {
  const lower = prompt.toLowerCase();
  const structures: GeminiStructure[] = [];

  // Determine size limits
  let maxDim = 10;
  let height = 8;
  if (size === 'medium') {
    maxDim = 18;
    height = 14;
  } else if (size === 'epic') {
    maxDim = 26;
    height = 24;
  }

  // Style material mapping
  let mainMat = 'stone_bricks';
  let secMat = 'dark_oak_planks';

  if (style === 'fantasy') {
    mainMat = 'prismarine';
    secMat = 'quartz';
  } else if (style === 'medieval') {
    mainMat = 'stone_bricks';
    secMat = 'cobblestone';
  } else if (style === 'scifi') {
    mainMat = 'concrete_cyan';
    secMat = 'concrete_black';
  } else if (style === 'modern') {
    mainMat = 'concrete_white';
    secMat = 'quartz';
  } else if (style === 'steampunk') {
    mainMat = 'copper';
    secMat = 'spruce_planks';
  }

  let found = false;

  if (lower.includes('pool') || lower.includes('swimming') || lower.includes('pond')) {
    structures.push({
      type: 'pool',
      x: 0, y: 1, z: 0,
      width: maxDim, length: maxDim, depth: Math.min(5, Math.max(2, Math.floor(height / 4))),
      material: mainMat,
      secondaryMaterial: secMat,
      water: true
    });
    found = true;
  }

  if (lower.includes('tower') || lower.includes('wizard') || lower.includes('spire') || lower.includes('lighthouse')) {
    structures.push({
      type: 'tower',
      x: 0, y: 1, z: 0,
      width: Math.min(12, Math.max(6, Math.floor(maxDim * 0.6))),
      length: Math.min(12, Math.max(6, Math.floor(maxDim * 0.6))),
      height: height,
      material: mainMat,
      secondaryMaterial: secMat
    });
    found = true;
  }

  if (lower.includes('castle') || lower.includes('fortress') || lower.includes('keep') || lower.includes('bastion')) {
    structures.push({
      type: 'castle',
      x: 0, y: 1, z: 0,
      width: maxDim, length: maxDim, height: Math.min(12, Math.max(5, Math.floor(height * 0.6))),
      material: mainMat,
      secondaryMaterial: secMat
    });
    found = true;
  }

  if (lower.includes('house') || lower.includes('home') || lower.includes('cabin') || lower.includes('cottage') || lower.includes('mansion')) {
    structures.push({
      type: 'house',
      x: 0, y: 1, z: 0,
      width: Math.min(18, Math.max(8, Math.floor(maxDim * 0.8))),
      length: Math.min(18, Math.max(8, Math.floor(maxDim * 0.8))),
      height: Math.min(8, Math.max(4, Math.floor(height * 0.4))),
      material: style === 'classic' || style === 'medieval' ? 'oak_planks' : mainMat,
      secondaryMaterial: secMat
    });
    found = true;
  }

  if (lower.includes('island') || lower.includes('floating') || lower.includes('sky')) {
    structures.push({
      type: 'island',
      x: 0, y: 8, z: 0,
      width: maxDim, length: maxDim, depth: Math.min(8, Math.max(4, Math.floor(height * 0.4))),
      material: 'grass',
      secondaryMaterial: 'dirt',
      water: true
    });
    found = true;
  }

  if (lower.includes('city') || lower.includes('cyberpunk') || lower.includes('metropolis') || lower.includes('town')) {
    structures.push({
      type: 'city',
      x: 0, y: 1, z: 0,
      width: maxDim, length: maxDim, height: height,
      material: mainMat,
      secondaryMaterial: secMat
    });
    found = true;
  }

  if (lower.includes('bridge') || lower.includes('viaduct') || lower.includes('overpass')) {
    structures.push({
      type: 'bridge',
      x: 0, y: 1, z: 0,
      width: Math.min(8, Math.max(4, Math.floor(maxDim * 0.4))),
      length: maxDim,
      height: Math.min(6, Math.max(2, Math.floor(height * 0.3))),
      material: mainMat,
      secondaryMaterial: secMat
    });
    found = true;
  }

  if (lower.includes('garden') || lower.includes('park') || lower.includes('forest') || lower.includes('courtyard')) {
    structures.push({
      type: 'garden',
      x: 0, y: 1, z: 0,
      width: maxDim, length: maxDim,
      material: 'moss',
      secondaryMaterial: 'sand'
    });
    found = true;
  }

  if (lower.includes('volcano') || lower.includes('lava') || lower.includes('crater')) {
    structures.push({
      type: 'volcano',
      x: 0, y: 1, z: 0,
      width: maxDim, length: maxDim, height: height,
      material: 'obsidian',
      secondaryMaterial: 'crying_obsidian'
    });
    found = true;
  }

  if (lower.includes('dungeon') || lower.includes('ruins') || lower.includes('crypt') || lower.includes('tomb')) {
    structures.push({
      type: 'dungeon',
      x: 0, y: 1, z: 0,
      width: maxDim, length: maxDim, height: Math.min(6, Math.max(3, Math.floor(height * 0.3))),
      material: 'mossy_stone_bricks',
      secondaryMaterial: 'cobblestone'
    });
    found = true;
  }

  if (!found) {
    // If no keywords matched, try to infer some structures from the words
    structures.push({
      type: style === 'scifi' ? 'city' : style === 'fantasy' ? 'island' : 'house',
      x: 0, y: style === 'fantasy' ? 8 : 1, z: 0,
      width: Math.min(18, maxDim), length: Math.min(18, maxDim), height: Math.min(16, height),
      material: mainMat,
      secondaryMaterial: secMat
    });
  }

  return {
    theme: prompt,
    assemblyPattern: lower.includes('spiral') ? 'spiral' : lower.includes('wave') ? 'wave' : 'layer_by_layer',
    structures
  };
}

export async function POST(request: NextRequest) {
  const tStart = performance.now();
  let tApiEnd = tStart;
  let prompt = '';
  let style = 'classic';
  let size = 'medium';
  let rawResponseText = '';
  let layoutPlan: GeminiLayout | null = null;
  let isLocalFallback = false;

  try {
    const body = await request.json();
    prompt = body.prompt;
    style = body.style || 'classic';
    size = body.size || 'medium';

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.log('No GEMINI_API_KEY set, using local parser fallback');
      isLocalFallback = true;
      layoutPlan = getLocalLayout(prompt, style, size);
      rawResponseText = JSON.stringify(layoutPlan, null, 2);
    } else {
      const ai = new GoogleGenAI({ apiKey });
      const userPrompt = `Build style: ${style}. Size: ${size}. Description: ${prompt}`;

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.0-flash',
          contents: userPrompt,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            temperature: 0.6,
            maxOutputTokens: 2048,
          },
        });

        const text = response.text ?? '';
        rawResponseText = text;

        // Extract JSON
        let jsonStr = text;
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
          jsonStr = jsonMatch[1].trim();
        }

        layoutPlan = JSON.parse(jsonStr.trim()) as GeminiLayout;

        if (!layoutPlan.structures || !Array.isArray(layoutPlan.structures) || layoutPlan.structures.length === 0) {
          throw new Error('Invalid layout plan: no structures');
        }
      } catch (aiError) {
        console.error('Gemini layout planning failed, using local parser fallback:', aiError);
        isLocalFallback = true;
        layoutPlan = getLocalLayout(prompt, style, size);
        if (!rawResponseText) {
          rawResponseText = `Error during AI Call: ${aiError instanceof Error ? aiError.message : String(aiError)}`;
        }
      }
    }

    tApiEnd = performance.now();

    // Build the final voxel plan using the procedural compiler
    if (!layoutPlan) {
      layoutPlan = getLocalLayout(prompt, style, size);
      isLocalFallback = true;
    }

    const plan = buildVoxelWorld(layoutPlan);
    const tVoxelEnd = performance.now();

    const apiTime = tApiEnd - tStart;
    const voxelTime = tVoxelEnd - tApiEnd;

    // Attach timing analytics to plan
    (plan as any).analytics = {
      apiTime: Math.round(apiTime),
      voxelTime: Math.round(voxelTime),
      rawJsonPlan: JSON.stringify(layoutPlan, null, 2),
    };

    // Write real-time debug report GENERATION_DEBUG.md in workspace root
    try {
      const workspaceRoot = path.resolve(process.cwd(), '..');
      const debugFilePath = path.join(workspaceRoot, 'GENERATION_DEBUG.md');

      const debugContent = `# BlockForge AI — Generation Debug Report

## Last Run: ${new Date().toLocaleString()}

### Prompt & Settings
- **Prompt**: "${prompt}"
- **Style**: ${style}
- **Size**: ${size}
- **Pipeline Source**: ${isLocalFallback ? 'Local Parsing Fallback' : 'Gemini 2.0 Flash Layout Planner'}

### Raw AI Layout Response / Input Log
\`\`\`
${rawResponseText}
\`\`\`

### Parsed Layout Structures JSON
\`\`\`json
${JSON.stringify(layoutPlan, null, 2)}
\`\`\`

### Procedural Voxel Compilation Stats
- **Structure Types Count**: ${layoutPlan.structures.length}
- **Structure Details**: ${layoutPlan.structures.map(s => `${s.type} (x:${s.x}, y:${s.y}, z:${s.z}, w:${s.width ?? 'N/A'}, h:${s.height ?? 'N/A'}, l:${s.length ?? 'N/A'}, mat:${s.material ?? 'default'})`).join(', ')}
- **Total Blocks Generated**: ${plan.blocks.length.toLocaleString()}
- **Calculated Bounding Box**: ${plan.dimensions.width}x${plan.dimensions.height}x${plan.dimensions.depth}
- **Assembly Pattern**: ${plan.assemblyPattern}
- **Voxel Palette**: ${plan.palette.join(', ')}
- **API Call Time**: ${Math.round(apiTime)}ms
- **Voxel Compile Time**: ${Math.round(voxelTime)}ms

### World Generation Flow
1. **User Request**: User sends \`${prompt}\` from web UI.
2. **Planning Engine**: Prompt converted into a list of 3D primitive structures (via Gemini AI or backup local keyword compiler).
3. **Voxel Engine**: The structure primitives are procedurally translated into specific voxel coordinates and materials.
4. **Cinematic Math**: Dynamic bounding-box analysis generates custom camera sweep coordinates centered on the structures.
5. **WebGL Assembly**: Voxel list dispatched to client; R3F engine renders block-by-block animations.
`;

      fs.writeFileSync(debugFilePath, debugContent, 'utf-8');
      console.log(`Updated debug report at: ${debugFilePath}`);
    } catch (fsErr) {
      console.error('Failed to write GENERATION_DEBUG.md:', fsErr);
    }

    return NextResponse.json(plan);

  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error instanceof Error ? error.message : String(error)) },
      { status: 500 }
    );
  }
}
