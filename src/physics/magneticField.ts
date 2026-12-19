/**
 * Scientifically accurate 2D magnetic field physics engine.
 * Models each bar magnet using a magnetic pole pair (+q at North, -q at South),
 * giving accurate textbook field shapes around finite-length bar magnets.
 */

export interface MagnetEntity {
  id: string;
  x: number;
  y: number;
  angle: number; // radians; 0 means South on left (-x), North on right (+x)
  length: number;
  height: number;
  strength: number;
}

export interface Vector2 {
  x: number;
  y: number;
}

export interface PolePositions {
  north: Vector2;
  south: Vector2;
}

export interface FieldSample {
  bx: number;
  by: number;
  magnitude: number;
  angle: number; // radians, direction North tip of compass should point
}

export interface FieldLinePath {
  points: Vector2[];
  arrows: { x: number; y: number; angle: number }[];
  magnetId: string;
}

export interface IronFiling {
  x: number;
  y: number;
  angle: number;
  length: number;
  strength: number;
  opacity: number;
}

export function getMagnetPoles(magnet: MagnetEntity): PolePositions {
  // Place effective poles slightly inside the physical ends (~84% half-length)
  const halfPoleSpan = (magnet.length * 0.84) / 2;
  const cos = Math.cos(magnet.angle);
  const sin = Math.sin(magnet.angle);
  return {
    north: {
      x: magnet.x + cos * halfPoleSpan,
      y: magnet.y + sin * halfPoleSpan,
    },
    south: {
      x: magnet.x - cos * halfPoleSpan,
      y: magnet.y - sin * halfPoleSpan,
    },
  };
}

/**
 * Returns true if point (px, py) lies inside (with optional padding) any magnet body.
 */
export function isInsideMagnet(
  px: number,
  py: number,
  magnets: MagnetEntity[],
  padding = 0
): boolean {
  for (const m of magnets) {
    const dx = px - m.x;
    const dy = py - m.y;
    const cos = Math.cos(-m.angle);
    const sin = Math.sin(-m.angle);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;
    if (
      Math.abs(localX) < m.length / 2 + padding &&
      Math.abs(localY) < m.height / 2 + padding
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Computes the magnetic field vector B(x, y) produced by all magnets.
 * By convention, B points away from North (+q) and toward South (-q).
 */
export function computeMagneticField(
  px: number,
  py: number,
  magnets: MagnetEntity[]
): FieldSample {
  let bx = 0;
  let by = 0;
  const softeningSq = 18 * 18; // keeps vector stable very close to pole tips

  for (const m of magnets) {
    const { north, south } = getMagnetPoles(m);

    // Contribution from North pole (+q, field radiates outward)
    const rnx = px - north.x;
    const rny = py - north.y;
    const distNSq = rnx * rnx + rny * rny + softeningSq;
    const invN3 = m.strength / (distNSq * Math.sqrt(distNSq));
    bx += rnx * invN3;
    by += rny * invN3;

    // Contribution from South pole (-q, field converges inward)
    const rsx = px - south.x;
    const rsy = py - south.y;
    const distSSq = rsx * rsx + rsy * rsy + softeningSq;
    const invS3 = m.strength / (distSSq * Math.sqrt(distSSq));
    bx -= rsx * invS3;
    by -= rsy * invS3;
  }

  const magnitude = Math.hypot(bx, by);
  const angle = Math.atan2(by, bx);
  return { bx, by, magnitude, angle };
}

function normalizedFieldDir(
  px: number,
  py: number,
  magnets: MagnetEntity[],
  direction: 1 | -1
): Vector2 | null {
  const { bx, by, magnitude } = computeMagneticField(px, py, magnets);
  if (magnitude < 1e-10) return null;
  return {
    x: (bx / magnitude) * direction,
    y: (by / magnitude) * direction,
  };
}

function rk4Step(
  p: Vector2,
  magnets: MagnetEntity[],
  stepSize: number,
  direction: 1 | -1
): Vector2 | null {
  const k1 = normalizedFieldDir(p.x, p.y, magnets, direction);
  if (!k1) return null;

  const k2 = normalizedFieldDir(
    p.x + k1.x * stepSize * 0.5,
    p.y + k1.y * stepSize * 0.5,
    magnets,
    direction
  );
  if (!k2) return null;

  const k3 = normalizedFieldDir(
    p.x + k2.x * stepSize * 0.5,
    p.y + k2.y * stepSize * 0.5,
    magnets,
    direction
  );
  if (!k3) return null;

  const k4 = normalizedFieldDir(
    p.x + k3.x * stepSize,
    p.y + k3.y * stepSize,
    magnets,
    direction
  );
  if (!k4) return null;

  return {
    x: p.x + (stepSize / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
    y: p.y + (stepSize / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
  };
}

function distanceToAnySouth(
  px: number,
  py: number,
  magnets: MagnetEntity[]
): number {
  let min = Infinity;
  for (const m of magnets) {
    const { south } = getMagnetPoles(m);
    const d = Math.hypot(px - south.x, py - south.y);
    if (d < min) min = d;
  }
  return min;
}

function distanceToAnyNorth(
  px: number,
  py: number,
  magnets: MagnetEntity[]
): number {
  let min = Infinity;
  for (const m of magnets) {
    const { north } = getMagnetPoles(m);
    const d = Math.hypot(px - north.x, py - north.y);
    if (d < min) min = d;
  }
  return min;
}

/**
 * Generates smooth curved magnetic field lines using RK4 integration starting
 * symmetrically from each magnet's North pole (outside the magnet -> South pole).
 * Also traces backward from South poles for open lines in multi-magnet repulsion setups.
 */
export function generateFieldLines(
  magnets: MagnetEntity[],
  width: number,
  height: number,
  seedsPerPole = 10
): FieldLinePath[] {
  const lines: FieldLinePath[] = [];
  const margin = 80;
  const stepSize = 6;
  const maxSteps = 220;

  const traceFromSeed = (
    seed: Vector2,
    direction: 1 | -1,
    magnetId: string
  ) => {
    const points: Vector2[] = [seed];
    let curr = seed;

    for (let i = 0; i < maxSteps; i++) {
      const next = rk4Step(curr, magnets, stepSize, direction);
      if (!next) break;

      if (
        next.x < -margin ||
        next.x > width + margin ||
        next.y < -margin ||
        next.y > height + margin
      ) {
        points.push(next);
        break;
      }

      if (i > 4 && isInsideMagnet(next.x, next.y, magnets, -2)) {
        points.push(next);
        break;
      }

      if (
        i > 6 &&
        ((direction === 1 && distanceToAnySouth(next.x, next.y, magnets) < 11) ||
          (direction === -1 && distanceToAnyNorth(next.x, next.y, magnets) < 11))
      ) {
        points.push(next);
        break;
      }

      points.push(next);
      curr = next;
    }

    if (direction === -1) {
      points.reverse();
    }

    if (points.length < 8) return;

    // Place directional arrows strictly pointing along N -> S (forward in array order)
    const arrows: { x: number; y: number; angle: number }[] = [];
    const totalLen = points.length;
    const arrowFractions = totalLen > 90 ? [0.28, 0.55, 0.8] : totalLen > 45 ? [0.38, 0.72] : [0.5];

    for (const frac of arrowFractions) {
      const idx = Math.max(2, Math.min(totalLen - 3, Math.floor(totalLen * frac)));
      const pPrev = points[idx - 1];
      const pNext = points[idx + 1];
      const pCurr = points[idx];
      if (
        pCurr.x < 18 ||
        pCurr.x > width - 18 ||
        pCurr.y < 18 ||
        pCurr.y > height - 18
      ) {
        continue;
      }
      if (isInsideMagnet(pCurr.x, pCurr.y, magnets, 6)) continue;
      const angle = Math.atan2(pNext.y - pPrev.y, pNext.x - pPrev.x);
      arrows.push({ x: pCurr.x, y: pCurr.y, angle });
    }

    lines.push({ points, arrows, magnetId });
  };

  for (const m of magnets) {
    const { north, south } = getMagnetPoles(m);
    const seedRadius = 15;

    // Symmetric angular distribution around the North pole (avoiding the internal magnet axis)
    const angles: number[] = [];
    for (let i = 0; i < seedsPerPole; i++) {
      // Spread from -140 deg to +140 deg relative to outward North axis
      const spread = ((i + 0.5) / seedsPerPole) * 2 - 1; // (-1..1)
      angles.push(spread * Math.PI * 0.78);
    }

    for (const relAngle of angles) {
      const worldAngle = m.angle + relAngle;
      const seed = {
        x: north.x + Math.cos(worldAngle) * seedRadius,
        y: north.y + Math.sin(worldAngle) * seedRadius,
      };
      if (!isInsideMagnet(seed.x, seed.y, magnets, -1)) {
        traceFromSeed(seed, 1, m.id);
      }
    }

    // For multi-magnet scenes, also seed a few rays backward from South so incoming lines appear complete
    if (magnets.length > 1) {
      const southSeeds = Math.min(6, seedsPerPole);
      for (let i = 0; i < southSeeds; i++) {
        const spread = ((i + 0.5) / southSeeds) * 2 - 1;
        const worldAngle = m.angle + Math.PI + spread * Math.PI * 0.72;
        const seed = {
          x: south.x + Math.cos(worldAngle) * seedRadius,
          y: south.y + Math.sin(worldAngle) * seedRadius,
        };
        if (!isInsideMagnet(seed.x, seed.y, magnets, -1)) {
          traceFromSeed(seed, -1, m.id);
        }
      }
    }
  }

  return lines;
}

/**
 * Generates deterministically distributed iron filings aligned tangentially to the magnetic field.
 * Filings show the field spectrum (pattern and density near poles) WITHOUT directional arrows.
 */
export function generateIronFilings(
  magnets: MagnetEntity[],
  width: number,
  height: number,
  spacing = 22
): IronFiling[] {
  const filings: IronFiling[] = [];
  const cols = Math.floor(width / spacing);
  const rows = Math.floor(height / spacing);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Deterministic pseudo-random jitter so filings feel organic like real lab iron powder
      const hash = Math.sin(r * 127.1 + c * 311.7) * 43758.5453;
      const jx = ((hash - Math.floor(hash)) - 0.5) * spacing * 0.68;
      const hash2 = Math.sin(r * 269.5 + c * 183.3) * 43758.5453;
      const jy = ((hash2 - Math.floor(hash2)) - 0.5) * spacing * 0.68;

      const x = (c + 0.5) * spacing + jx;
      const y = (r + 0.5) * spacing + jy;

      if (x < 12 || x > width - 12 || y < 12 || y > height - 12) continue;
      if (isInsideMagnet(x, y, magnets, 5)) continue;

      const field = computeMagneticField(x, y, magnets);
      // Normalize strength visually for opacity and filing length
      const normalized = Math.min(1, Math.pow(field.magnitude * 1100, 0.42));
      if (normalized < 0.08) continue;

      filings.push({
        x,
        y,
        angle: field.angle,
        length: 7 + normalized * 8,
        strength: normalized,
        opacity: 0.22 + normalized * 0.72,
      });
    }
  }

  return filings;
}

/**
 * Shortest signed angular difference from current to target in [-PI, PI].
 */
export function shortestAngleDelta(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Converts angle in radians to human-readable Vietnamese compass direction.
 */
export function describeDirectionVi(angleRad: number): string {
  const deg = ((angleRad * 180) / Math.PI + 360) % 360;
  if (deg >= 337.5 || deg < 22.5) return 'Sang phải (Đông →)';
  if (deg >= 22.5 && deg < 67.5) return 'Chếch xuống phải (Đông Nam ↘)';
  if (deg >= 67.5 && deg < 112.5) return 'Xuống dưới (Nam ↓)';
  if (deg >= 112.5 && deg < 157.5) return 'Chếch xuống trái (Tây Nam ↙)';
  if (deg >= 157.5 && deg < 202.5) return 'Sang trái (Tây ←)';
  if (deg >= 202.5 && deg < 247.5) return 'Chếch lên trái (Tây Bắc ↖)';
  if (deg >= 247.5 && deg < 292.5) return 'Lên trên (Bắc ↑)';
  return 'Chếch lên phải (Đông Bắc ↗)';
}

export function radToDegNormalized(angleRad: number): number {
  return Math.round((((angleRad * 180) / Math.PI) % 360 + 360) % 360);
}
