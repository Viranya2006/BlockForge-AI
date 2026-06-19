/* ====================================
   BlockForge AI — Gemini API Route
   ==================================== */

import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { selectTemplateBuild } from '@/lib/templates';

const SYSTEM_PROMPT = `You are a Minecraft build architect AI. Given a user's description, generate a voxel build plan as JSON.

RULES:
- Maximum block count: small=800, medium=2000, epic=4000
- All coordinates are integers, Y is up
- Center the build around x=0, z=0. Ground level is y=0.
- Use ONLY these block types: grass, dirt, stone, cobblestone, sand, gravel, snow, oak_log, oak_planks, dark_oak, dark_oak_planks, birch_planks, spruce_planks, stone_bricks, mossy_stone_bricks, deepslate, bricks, nether_bricks, quartz, sandstone, prismarine, iron, gold, diamond, emerald, copper, glass, stained_glass_blue, stained_glass_red, stained_glass_purple, glowstone, sea_lantern, lantern, redstone_lamp, leaves, dark_leaves, flowering_leaves, moss, vine, wool_white, wool_red, wool_blue, terracotta, concrete_white, concrete_black, concrete_cyan, water, lava, ice, end_stone, purpur, obsidian, crying_obsidian
- Choose an assembly pattern: layer_by_layer, spiral, cascade, explosion_in, or wave
- Provide 3-4 camera waypoints for cinematic flythrough. Positions should be 15-30 units from center, varying heights.

Respond with ONLY valid JSON matching this schema:
{
  "name": "string",
  "description": "string",
  "dimensions": { "width": number, "height": number, "depth": number },
  "palette": ["block_type_1", "block_type_2"],
  "blocks": [{ "x": 0, "y": 0, "z": 0, "type": "stone" }],
  "assemblyPattern": "layer_by_layer",
  "cameraWaypoints": [{ "position": [x, y, z], "target": [x, y, z], "duration": 3 }]
}`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, style, size } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // No API key — use template fallback
      console.log('No GEMINI_API_KEY set, using template fallback');
      const plan = selectTemplateBuild(prompt);
      return NextResponse.json(plan);
    }

    const ai = new GoogleGenAI({ apiKey });
    const userPrompt = `Build style: ${style || 'classic'}. Size: ${size || 'medium'}. Description: ${prompt}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      });

      const text = response.text ?? '';

      // Extract JSON from response (handle markdown code blocks)
      let jsonStr = text;
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1].trim();
      }

      const plan = JSON.parse(jsonStr);

      // Validate required fields
      if (!plan.blocks || !Array.isArray(plan.blocks) || plan.blocks.length === 0) {
        throw new Error('Invalid build plan: no blocks');
      }

      // Ensure all required fields exist
      plan.name = plan.name || 'AI Build';
      plan.description = plan.description || prompt;
      plan.dimensions = plan.dimensions || { width: 10, height: 10, depth: 10 };
      plan.palette = plan.palette || ['stone'];
      plan.assemblyPattern = plan.assemblyPattern || 'layer_by_layer';
      plan.cameraWaypoints = plan.cameraWaypoints || [
        { position: [25, 20, 25], target: [0, 5, 0], duration: 3 },
        { position: [-20, 15, 0], target: [0, 5, 0], duration: 3 },
        { position: [0, 25, -20], target: [0, 5, 0], duration: 4 },
      ];

      return NextResponse.json(plan);
    } catch (aiError) {
      console.error('AI generation failed, using template fallback:', aiError);
      const plan = selectTemplateBuild(prompt);
      return NextResponse.json(plan);
    }
  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
