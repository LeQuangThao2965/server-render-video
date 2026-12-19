---
title: svg-ik-guardrails
category: experiences
source_type: local_production_run
source_ref: shorts-memory/experiences/production-log.md
confidence: verified_data
observed_at: 2026-12-17T16:59:10Z
tags: [action]
---

# svg-ik-guardrails

```action-lesson
{
  "id": "svg-ik-guardrails",
  "mistake": "Wrong SVG +Y-down IK bendDir, regrowing broken blades, or lingering sword-parented slash crescents.",
  "prevent": "Use knee bendDir=-1 and elbow bendDir=+1 in SVG +Y-down space, step-interpolate bladeLength, and keep world-space slash trails <=5f.",
  "verify": "Automated rig & spatial verification gates (verify_25d_duel.mjs).",
  "appliesTo": [
    "2d-sword-duel",
    "svg-ik"
  ],
  "enforcement": "automated"
}
```
