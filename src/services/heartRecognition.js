/**
 * Parametric Heart Curve & Geometric Shape Recognition
 * -----------------------------------------------------------------------------
 * Generates the exact glowing heart outline points and scores how closely a
 * user's freehand stroke(s) match the heart using two balanced metrics:
 *
 *  1. Coverage  — What fraction of the target heart perimeter was traced near?
 *  2. Precision — What fraction of the user's stroke points stay near the curve?
 *                 (Prevents random scribbles or giant filled circles from passing.)
 */

export function sampleHeartPoints(width, height, count = 120) {
  const cx = width / 2;
  const cy = height / 2 - height * 0.03;
  const scale = Math.min(width, height) * 0.0235;
  const pts = [];

  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    pts.push({
      x: cx + x * scale,
      y: cy - y * scale,
    });
  }
  return pts;
}

export function distanceSq(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/**
 * Evaluates drawn strokes against the target heart curve.
 * @param {Array<{x:number,y:number}>} drawnPoints - Flattened user points
 * @param {Array<{x:number,y:number}>} targetPoints - Reference heart perimeter
 * @param {number} width - Canvas logical width
 * @param {number} height - Canvas logical height
 * @param {object} thresholds - { minCoverage, minPrecision }
 */
export function evaluateHeartDrawing(
  drawnPoints,
  targetPoints,
  width,
  height,
  thresholds = {}
) {
  const minCoverage = thresholds.minCoverage ?? 0.68;
  const minPrecision = thresholds.minPrecision ?? 0.68;

  if (!Array.isArray(drawnPoints) || drawnPoints.length < 18) {
    return {
      matched: false,
      coverage: 0,
      precision: 0,
      score: 0,
      reason: 'too_short',
    };
  }

  const refSize = Math.min(width, height);
  // Touch-friendly band for Android fingers while still rejecting wide scribbles
  const coverRadius = refSize * 0.095;
  const precisionRadius = refSize * 0.095;
  const coverRadiusSq = coverRadius * coverRadius;
  const precisionRadiusSq = precisionRadius * precisionRadius;

  // 1. Coverage: fraction of heart guide points touched closely
  let coveredCount = 0;
  for (let i = 0; i < targetPoints.length; i++) {
    const tp = targetPoints[i];
    let hit = false;
    for (let j = 0; j < drawnPoints.length; j++) {
      if (distanceSq(tp, drawnPoints[j]) <= coverRadiusSq) {
        hit = true;
        break;
      }
    }
    if (hit) coveredCount += 1;
  }
  const coverage = coveredCount / targetPoints.length;

  // 2. Precision: fraction of user stroke points staying reasonably near the heart
  let nearCount = 0;
  for (let j = 0; j < drawnPoints.length; j++) {
    const dp = drawnPoints[j];
    let near = false;
    for (let i = 0; i < targetPoints.length; i++) {
      if (distanceSq(dp, targetPoints[i]) <= precisionRadiusSq) {
        near = true;
        break;
      }
    }
    if (near) nearCount += 1;
  }
  const precision = nearCount / drawnPoints.length;

  // 3. Bounding box sanity check (must span both width & height meaningfully)
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of drawnPoints) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const spanOk = maxX - minX >= refSize * 0.42 && maxY - minY >= refSize * 0.36;

  const score = Math.round((coverage * 0.65 + precision * 0.35) * 100);
  const matched = spanOk && coverage >= minCoverage && precision >= minPrecision;

  return {
    matched,
    coverage,
    precision,
    score: Math.min(100, score),
    spanOk,
    reason: matched
      ? 'matched'
      : !spanOk
        ? 'too_small'
        : coverage < minCoverage
          ? 'incomplete'
          : 'off_path',
  };
}
