# BlockForge AI — Generation Debug Report

## Last Run: 6/19/2026, 8:02:23 PM

### Prompt & Settings
- **Prompt**: "Build a floating island"
- **Style**: classic
- **Size**: medium
- **Pipeline Source**: Local Parsing Fallback

### Raw AI Layout Response / Input Log
```
Error during AI Call: {"error":{"code":429,"message":"You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://ai.google.dev/gemini-api/docs/rate-limits. To monitor your current usage, head to: https://ai.dev/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_input_token_count, limit: 0, model: gemini-2.0-flash\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0, model: gemini-2.0-flash\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0, model: gemini-2.0-flash\nPlease retry in 36.032604607s.","status":"RESOURCE_EXHAUSTED","details":[{"@type":"type.googleapis.com/google.rpc.Help","links":[{"description":"Learn more about Gemini API quotas","url":"https://ai.google.dev/gemini-api/docs/rate-limits"}]},{"@type":"type.googleapis.com/google.rpc.QuotaFailure","violations":[{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_input_token_count","quotaId":"GenerateContentInputTokensPerModelPerMinute-FreeTier","quotaDimensions":{"location":"global","model":"gemini-2.0-flash"}},{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_requests","quotaId":"GenerateRequestsPerMinutePerProjectPerModel-FreeTier","quotaDimensions":{"location":"global","model":"gemini-2.0-flash"}},{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_requests","quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier","quotaDimensions":{"location":"global","model":"gemini-2.0-flash"}}]},{"@type":"type.googleapis.com/google.rpc.RetryInfo","retryDelay":"36s"}]}}
```

### Parsed Layout Structures JSON
```json
{
  "theme": "Build a floating island",
  "assemblyPattern": "layer_by_layer",
  "structures": [
    {
      "type": "island",
      "x": 0,
      "y": 8,
      "z": 0,
      "width": 18,
      "length": 18,
      "depth": 5,
      "material": "grass",
      "secondaryMaterial": "dirt",
      "water": true
    }
  ]
}
```

### Procedural Voxel Compilation Stats
- **Structure Types Count**: 1
- **Structure Details**: island (x:0, y:8, z:0, w:18, h:N/A, l:18, mat:grass)
- **Total Blocks Generated**: 837
- **Calculated Bounding Box**: 27x18x19
- **Assembly Pattern**: layer_by_layer
- **Voxel Palette**: grass, water, dirt, stone, oak_log, leaves, wool_white

### World Generation Flow
1. **User Request**: User sends `Build a floating island` from web UI.
2. **Planning Engine**: Prompt converted into a list of 3D primitive structures (via Gemini AI or backup local keyword compiler).
3. **Voxel Engine**: The structure primitives are procedurally translated into specific voxel coordinates and materials.
4. **Cinematic Math**: Dynamic bounding-box analysis generates custom camera sweep coordinates centered on the structures.
5. **WebGL Assembly**: Voxel list dispatched to client; R3F engine renders block-by-block animations.
