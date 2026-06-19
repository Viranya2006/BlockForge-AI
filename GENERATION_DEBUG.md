# BlockForge AI — Generation Debug Report

## Last Run: 6/19/2026, 8:11:30 PM

### Prompt & Settings
- **Prompt**: "Build a wizard tower"
- **Style**: classic
- **Size**: medium
- **Pipeline Source**: Local Parsing Fallback

### Raw AI Layout Response / Input Log
```
Error during AI Call: {"error":{"code":429,"message":"You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://ai.google.dev/gemini-api/docs/rate-limits. To monitor your current usage, head to: https://ai.dev/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_input_token_count, limit: 0, model: gemini-2.0-flash\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0, model: gemini-2.0-flash\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0, model: gemini-2.0-flash\nPlease retry in 29.519797275s.","status":"RESOURCE_EXHAUSTED","details":[{"@type":"type.googleapis.com/google.rpc.Help","links":[{"description":"Learn more about Gemini API quotas","url":"https://ai.google.dev/gemini-api/docs/rate-limits"}]},{"@type":"type.googleapis.com/google.rpc.QuotaFailure","violations":[{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_input_token_count","quotaId":"GenerateContentInputTokensPerModelPerMinute-FreeTier","quotaDimensions":{"model":"gemini-2.0-flash","location":"global"}},{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_requests","quotaId":"GenerateRequestsPerMinutePerProjectPerModel-FreeTier","quotaDimensions":{"model":"gemini-2.0-flash","location":"global"}},{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_requests","quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier","quotaDimensions":{"model":"gemini-2.0-flash","location":"global"}}]},{"@type":"type.googleapis.com/google.rpc.RetryInfo","retryDelay":"29s"}]}}
```

### Parsed Layout Structures JSON
```json
{
  "theme": "Build a wizard tower",
  "assemblyPattern": "layer_by_layer",
  "structures": [
    {
      "type": "tower",
      "x": 0,
      "y": 1,
      "z": 0,
      "width": 10,
      "length": 10,
      "height": 14,
      "material": "stone_bricks",
      "secondaryMaterial": "dark_oak_planks"
    }
  ]
}
```

### Procedural Voxel Compilation Stats
- **Structure Types Count**: 1
- **Structure Details**: tower (x:0, y:1, z:0, w:10, h:14, l:10, mat:stone_bricks)
- **Total Blocks Generated**: 1,347
- **Calculated Bounding Box**: 13x23x13
- **Assembly Pattern**: layer_by_layer
- **Voxel Palette**: stone_bricks, glass, dark_oak_planks, glowstone
- **API Call Time**: 1170ms
- **Voxel Compile Time**: 31ms

### World Generation Flow
1. **User Request**: User sends `Build a wizard tower` from web UI.
2. **Planning Engine**: Prompt converted into a list of 3D primitive structures (via Gemini AI or backup local keyword compiler).
3. **Voxel Engine**: The structure primitives are procedurally translated into specific voxel coordinates and materials.
4. **Cinematic Math**: Dynamic bounding-box analysis generates custom camera sweep coordinates centered on the structures.
5. **WebGL Assembly**: Voxel list dispatched to client; R3F engine renders block-by-block animations.
