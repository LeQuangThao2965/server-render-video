// Coordinates in the same world space, before camera shake or projection.
// Straight is zero. A single grounded foot is insufficient for a neutral two-foot stand.
export function kneeFlexion(hip, knee, ankle) {
  const x = knee.x - hip.x, y = knee.y - hip.y;
  const u = ankle.x - knee.x, v = ankle.y - knee.y;
  if (!(Math.hypot(x,y) > 1e-6 && Math.hypot(u,v) > 1e-6)) throw Error('Collapsed bone');
  return Math.atan2(Math.abs(x*v - y*u), x*u + y*v) * 180 / Math.PI;
}

export function measurePose(actor, camera, sceneH, sceneW = 1074) {
  const {j, style, ground, sole} = actor;
  if (!(camera.z > 0 && sceneH > 0 && sceneW > 0)) throw Error('Invalid camera');
  const screenY = y => .5 + (y - camera.y) * camera.z / sceneH;
  const screenX = x => .5 + (x - camera.x) * camera.z / sceneW;
  const footY = Math.max(
    j.ankleL.y, j.ankleR.y,
    j.footL?.y ?? j.ankleL.y, j.footR?.y ?? j.ankleR.y
  ) + sole;
  const top = screenY(j.head.y - style.headRadius), bottom = screenY(footY);
  const groundBottom = screenY(ground);
  const padXs = Object.entries(j).flatMap(([k, p]) => {
    const r = k === 'head' ? style.headRadius : sole;
    return [p.x - r, p.x + r];
  });
  const left = screenX(Math.min(...padXs)), right = screenX(Math.max(...padXs));
  const standingHeight = (style.thighLength ?? 68) + (style.shinLength ?? 66)
    + (style.torsoLength ?? 95) + style.headRadius * 2 + 10 + sole;
  return {
    top, bottom, groundBottom, frameShare: bottom - top,
    left, right, inFrameHorizontal: left >= 0 && right <= 1,
    normalizedScaleShare: (standingHeight * camera.z) / sceneH,
    lean: actor.pose.torsoAngle,
    planted: [j.ankleL,j.ankleR].every(p => Math.abs(p.y+sole-ground) <= 1),
    kneeL: kneeFlexion(j.hip,j.kneeL,j.ankleL),
    kneeR: kneeFlexion(j.hip,j.kneeR,j.ankleR),
  };
}

export function checkIntent(samples, {
  maxShare,
  maxNormalizedShare = null,
  checkHorizontal = false,
  upright,
  maxKnee,
  maxLean,
  minUprightFrames = 1,
}) {
  if (!samples.length) return ['No samples in intended range'];
  const issues = [];
  if (maxShare != null && samples.some(s =>
    !(s.top >= 0 && s.bottom <= 1 && s.frameShare > 0 && s.frameShare <= maxShare)
    || (checkHorizontal && !s.inFrameHorizontal)
    || (maxNormalizedShare != null && s.normalizedScaleShare > maxNormalizedShare)
  )) {
    issues.push('Full figure outside the frame or larger than the intended share');
  }
  if (upright) {
    let streak = 0, best = 0;
    for (const s of samples) {
      if (s.planted && Math.max(s.kneeL, s.kneeR) <= maxKnee && Math.abs(s.lean) <= maxLean) {
        streak++;
        if (streak > best) best = streak;
      } else {
        streak = 0;
      }
    }
    if (best < minUprightFrames) {
      issues.push('No simultaneous two-foot plant, knee extension and upright trunk');
    }
  }
  return issues;
}

export function elbowFlexion(shoulder, elbow, wrist, facing = 1) {
  const x = elbow.x - shoulder.x, y = elbow.y - shoulder.y;
  const u = wrist.x - elbow.x, v = wrist.y - elbow.y;
  if (!(Math.hypot(x, y) > 1e-6 && Math.hypot(u, v) > 1e-6)) throw Error('Collapsed arm bone');
  return (x * v - y * u) * (facing < 0 ? -1 : 1);
}

export function checkArmAnatomy(actor, {facing = actor.facing ?? 1, requireActiveArms = false} = {}) {
  const {j} = actor;
  const issues = [];
  const fx = facing < 0 ? -1 : 1;
  for (const [side, s, e, w] of [['L', j.shoulder, j.elbowL, j.wristL], ['R', j.shoulder, j.elbowR, j.wristR]]) {
    if ((w.x - s.x) * fx > 25) {
      const cross = elbowFlexion(s, e, w, fx);
      if (cross > 120) {
        issues.push(`Backward chicken-wing elbow on ${side} arm`);
      }
    }
    if (w.y >= s.y - 12 && e.y < s.y - 18) {
      issues.push(`Inverted-V upward elbow spike on ${side} arm`);
    }
  }
  if (requireActiveArms) {
    const trappedL = Math.abs(j.wristL.x - j.hip.x) < 38 && Math.abs(j.wristL.y - j.hip.y) < 48;
    const trappedR = Math.abs(j.wristR.x - j.hip.x) < 38 && Math.abs(j.wristR.y - j.hip.y) < 48;
    if (trappedL && trappedR) {
      issues.push('Both hands trapped/glued near stomach during active frame');
    }
  }
  return issues;
}

export function checkActorOverlap(actors, {minSeparation = 72, allowedPairs = []} = {}) {
  const issues = [];
  const visible = actors.filter(a => (a.opacity ?? 1) > 0.2);
  const isAllowed = (aId, bId) => allowedPairs.some(([x, y]) => (x === aId && y === bId) || (x === bId && y === aId));
  for (let i = 0; i < visible.length; i++) {
    for (let k = i + 1; k < visible.length; k++) {
      const a = visible[i], b = visible[k];
      if (isAllowed(a.id, b.id)) continue;
      if (Math.abs(a.j.hip.x - b.j.hip.x) < minSeparation && Math.abs(a.j.hip.y - b.j.hip.y) < 80) {
        issues.push(`Actors '${a.id}' and '${b.id}' overlap (${Math.abs(a.j.hip.x - b.j.hip.x).toFixed(1)}px < ${minSeparation}px)`);
      }
    }
  }
  return issues;
}

export function checkMoonwalk(actor, prevX, {minSpeed = 2.0} = {}) {
  const dx = actor.j.hip.x - prevX;
  const fx = (actor.facing ?? 1) < 0 ? -1 : 1;
  if (Math.abs(dx) >= minSpeed && Math.sign(dx) !== fx) {
    return [`Actor '${actor.id}' moonwalking: dx=${dx.toFixed(2)} while facing=${fx}`];
  }
  return [];
}
