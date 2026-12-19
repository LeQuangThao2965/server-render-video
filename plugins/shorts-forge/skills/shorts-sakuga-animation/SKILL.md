---
name: shorts-sakuga-animation
description: 2-bone analytical IK, smooth curved Bezier anatomy, zero-dead-frame combat choreography, sprint cycles, aerial flips, and secondary scarf physics for 30fps Remotion. Use when rigging or animating stylized characters.
---

# Shorts Sakuga Animation

1. **Curved Organic Anatomy:** Build characters with smooth Bezier (`C`/`Q`) tapered limbs, sculpted shoulders, and directional rim-lighting—never boxy wireframe rectangles.
2. **2-Bone Analytical IK:** Use law-of-cosines IK (`solveTwoBoneIK`) for legs/feet so knees bend naturally and feet plant cleanly on the floor plane.
3. **Zero Dead Frames & Acting Beats:** Add subtle secondary life, but never rely on breathing/camera shake (`addCombatLife`) alone to satisfy an acting beat; use posture-based standing and asymmetric weight shift.
4. **Dense Phrasing & 4-Phase Sword Attacks:** Never use `easeOutExpo` across `>12f` gaps (causes 1fps stop-motion freeze). Every sword attack requires an explicit 4-phase **Wind-Up -> Strike -> Lock -> Follow-Through** curve, paired with velocity-driven sprint stride, `easeInBack` anticipation, 2–3 frame hitstop, and `easeOutBack` recoil.
5. **Symmetrical Call-and-Response Combat:** Never animate one fighter swinging while the opponent stands still. Every attack MUST have a synchronized opponent block, parry, clash, dodge, or counter at the exact same frame window.
6. **3D Cinematic Action (`@remotion/three`):** Prefer Three.js 3D rigs & orbiting cameras for high-impact action Shorts with real depth, blade point-lights, and 3D physics. Always drive the `@react-three/fiber` active camera via `useThree().camera`—never a dead `<perspectiveCamera>` JSX tag.
