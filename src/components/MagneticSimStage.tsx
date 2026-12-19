import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeMagneticField,
  describeDirectionVi,
  generateFieldLines,
  generateIronFilings,
  isInsideMagnet,
  MagnetEntity,
  radToDegNormalized,
  shortestAngleDelta,
} from '../physics/magneticField';

export interface CompassEntity {
  id: string;
  x: number;
  y: number;
  label?: string;
}

export interface ExplorationZone {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
}

interface MagneticSimStageProps {
  magnets: MagnetEntity[];
  onMagnetsChange?: (magnets: MagnetEntity[]) => void;
  compasses?: CompassEntity[];
  onCompassesChange?: (compasses: CompassEntity[]) => void;
  showFieldLines: boolean;
  showIronFilings: boolean;
  animateFieldLines?: boolean;
  showFieldArrows?: boolean;
  reverseArrowsForQuiz?: boolean;
  allowDragMagnet?: boolean;
  allowDragCompass?: boolean;
  highlightMagnetId?: string | null;
  explorationZones?: ExplorationZone[];
  visitedZoneIds?: string[];
  onZoneVisited?: (zoneId: string) => void;
  targetCompassAngle?: number | null; // radians
  targetMatchToleranceDeg?: number;
  onTargetMatchChange?: (matched: boolean, angleDeg: number) => void;
  presetSpots?: { id: string; label: string; x: number; y: number }[];
  onPresetClick?: (spot: { id: string; label: string; x: number; y: number }) => void;
  showCompassReadout?: boolean;
  heightClass?: string;
  onPointerInteract?: () => void;
}

const STAGE_WIDTH = 800;
const STAGE_HEIGHT = 460;

interface CompassSpringState {
  angle: number;
  velocity: number;
}

export const MagneticSimStage: React.FC<MagneticSimStageProps> = ({
  magnets,
  onMagnetsChange,
  compasses = [],
  onCompassesChange,
  showFieldLines,
  showIronFilings,
  animateFieldLines = true,
  showFieldArrows = true,
  reverseArrowsForQuiz = false,
  allowDragMagnet = true,
  allowDragCompass = true,
  explorationZones = [],
  visitedZoneIds = [],
  onZoneVisited,
  targetCompassAngle = null,
  targetMatchToleranceDeg = 28,
  onTargetMatchChange,
  presetSpots = [],
  onPresetClick,
  showCompassReadout = true,
  heightClass = 'h-[360px] sm:h-[430px] lg:h-[460px]',
  onPointerInteract,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<{
    type: 'magnet' | 'compass';
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // Damped spring animation state for every compass needle
  const springsRef = useRef<Record<string, CompassSpringState>>({});
  const [renderedAngles, setRenderedAngles] = useState<Record<string, number>>({});

  // Latest props in refs for rAF loop
  const magnetsRef = useRef(magnets);
  const compassesRef = useRef(compasses);
  magnetsRef.current = magnets;
  compassesRef.current = compasses;

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const currentCompasses = compassesRef.current;
      const currentMagnets = magnetsRef.current;
      const nextAngles: Record<string, number> = {};
      let changed = false;

      // Remove stale spring entries
      const validIds = new Set(currentCompasses.map((c) => c.id));
      for (const id of Object.keys(springsRef.current)) {
        if (!validIds.has(id)) {
          delete springsRef.current[id];
        }
      }

      for (const c of currentCompasses) {
        const sample = computeMagneticField(c.x, c.y, currentMagnets);
        const target = sample.angle;

        let state = springsRef.current[c.id];
        if (!state) {
          state = { angle: target + 0.35, velocity: 0 };
          springsRef.current[c.id] = state;
        }

        const delta = shortestAngleDelta(state.angle, target);
        const stiffness = 68;
        const damping = 10.5;
        const accel = delta * stiffness - state.velocity * damping;
        state.velocity += accel * dt;
        state.angle += state.velocity * dt;

        if (Math.abs(delta) > 0.001 || Math.abs(state.velocity) > 0.001) {
          changed = true;
        } else {
          state.angle = target;
          state.velocity = 0;
        }

        nextAngles[c.id] = state.angle;
      }

      if (changed || Object.keys(renderedAngles).length !== currentCompasses.length) {
        setRenderedAngles(nextAngles);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compasses.length]);

  // Check zone visits and target angle match whenever primary compass moves
  useEffect(() => {
    if (compasses.length === 0) return;
    const primary = compasses[0];

    if (explorationZones.length > 0 && onZoneVisited) {
      for (const z of explorationZones) {
        if (!visitedZoneIds.includes(z.id)) {
          const dist = Math.hypot(primary.x - z.x, primary.y - z.y);
          if (dist <= z.radius + 16) {
            onZoneVisited(z.id);
          }
        }
      }
    }

    if (targetCompassAngle !== null && onTargetMatchChange) {
      const sample = computeMagneticField(primary.x, primary.y, magnets);
      const diffRad = Math.abs(shortestAngleDelta(sample.angle, targetCompassAngle));
      const diffDeg = (diffRad * 180) / Math.PI;
      const matched = diffDeg <= targetMatchToleranceDeg && !isInsideMagnet(primary.x, primary.y, magnets, 10);
      onTargetMatchChange(matched, radToDegNormalized(sample.angle));
    }
  }, [
    compasses,
    magnets,
    explorationZones,
    visitedZoneIds,
    onZoneVisited,
    targetCompassAngle,
    targetMatchToleranceDeg,
    onTargetMatchChange,
  ]);

  const fieldLines = useMemo(() => {
    if (!showFieldLines) return [];
    return generateFieldLines(magnets, STAGE_WIDTH, STAGE_HEIGHT, magnets.length > 1 ? 8 : 10);
  }, [magnets, showFieldLines]);

  const ironFilings = useMemo(() => {
    if (!showIronFilings) return [];
    return generateIronFilings(magnets, STAGE_WIDTH, STAGE_HEIGHT, 24);
  }, [magnets, showIronFilings]);

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  const handlePointerDownMagnet = (e: React.PointerEvent, magnet: MagnetEntity) => {
    if (!allowDragMagnet || !onMagnetsChange) return;
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const p = toSvgCoords(e.clientX, e.clientY);
    setDragging({
      type: 'magnet',
      id: magnet.id,
      offsetX: p.x - magnet.x,
      offsetY: p.y - magnet.y,
    });
    onPointerInteract?.();
  };

  const handlePointerDownCompass = (e: React.PointerEvent, compass: CompassEntity) => {
    if (!allowDragCompass || !onCompassesChange) return;
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const p = toSvgCoords(e.clientX, e.clientY);
    setDragging({
      type: 'compass',
      id: compass.id,
      offsetX: p.x - compass.x,
      offsetY: p.y - compass.y,
    });
    onPointerInteract?.();
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const p = toSvgCoords(e.clientX, e.clientY);

    if (dragging.type === 'magnet' && onMagnetsChange) {
      const nx = Math.max(92, Math.min(STAGE_WIDTH - 92, p.x - dragging.offsetX));
      const ny = Math.max(46, Math.min(STAGE_HEIGHT - 46, p.y - dragging.offsetY));
      onMagnetsChange(
        magnets.map((m) => (m.id === dragging.id ? { ...m, x: nx, y: ny } : m))
      );
    }

    if (dragging.type === 'compass' && onCompassesChange) {
      const nx = Math.max(30, Math.min(STAGE_WIDTH - 30, p.x - dragging.offsetX));
      const ny = Math.max(30, Math.min(STAGE_HEIGHT - 30, p.y - dragging.offsetY));
      onCompassesChange(
        compasses.map((c) => (c.id === dragging.id ? { ...c, x: nx, y: ny } : c))
      );
    }
  };

  const handlePointerUp = () => {
    setDragging(null);
  };

  const primaryCompass = compasses[0];
  const primarySample = primaryCompass
    ? computeMagneticField(primaryCompass.x, primaryCompass.y, magnets)
    : null;

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-cyan-500/25 bg-[#081329] shadow-[inset_0_0_40px_rgba(6,182,212,0.08)]">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
        className={`w-full ${heightClass} touch-none select-none block`}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label="Mô phỏng 2D tương tác từ trường thanh nam châm, đường sức từ, mạt sắt và kim la bàn"
      >
        <defs>
          <radialGradient id="labCenterGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
            <stop offset="55%" stopColor="#312e81" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#071022" stopOpacity="0" />
          </radialGradient>

          <pattern id="labSubGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(56, 189, 248, 0.08)"
              strokeWidth="1"
            />
          </pattern>

          <linearGradient id="poleNorthGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>

          <linearGradient id="poleSouthGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>

          <filter id="fieldGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#020617" floodOpacity="0.7" />
          </filter>
        </defs>

        {/* Backdrop */}
        <rect width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="url(#labSubGrid)" />
        <rect width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="url(#labCenterGlow)" />

        {/* Subtle exploration zones (Mission 2) */}
        {explorationZones.map((zone) => {
          const visited = visitedZoneIds.includes(zone.id);
          return (
            <g key={zone.id}>
              <circle
                cx={zone.x}
                cy={zone.y}
                r={zone.radius}
                fill={visited ? 'rgba(16, 185, 129, 0.14)' : 'rgba(34, 211, 238, 0.08)'}
                stroke={visited ? '#34d399' : '#22d3ee'}
                strokeWidth="2"
                strokeDasharray={visited ? undefined : '6 6'}
              />
              <text
                x={zone.x}
                y={zone.y + zone.radius + 17}
                textAnchor="middle"
                fill={visited ? '#6ee7b7' : '#bae6fd'}
                fontSize="12"
                fontWeight="600"
              >
                {visited ? `✓ ${zone.label}` : zone.label}
              </text>
            </g>
          );
        })}

        {/* Iron filings layer (Mạt sắt - NO arrows!) */}
        {showIronFilings && (
          <g aria-label="Hình ảnh mạt sắt">
            {ironFilings.map((f, idx) => {
              const half = f.length / 2;
              const dx = Math.cos(f.angle) * half;
              const dy = Math.sin(f.angle) * half;
              return (
                <line
                  key={idx}
                  x1={f.x - dx}
                  y1={f.y - dy}
                  x2={f.x + dx}
                  y2={f.y + dy}
                  stroke={f.strength > 0.65 ? '#e2e8f0' : '#94a3b8'}
                  strokeWidth={f.strength > 0.65 ? 2.1 : 1.5}
                  strokeLinecap="round"
                  opacity={f.opacity}
                />
              );
            })}
          </g>
        )}

        {/* Magnetic field lines layer (Đường sức từ - curved WITH N -> S directional arrows) */}
        {showFieldLines && (
          <g aria-label="Đường sức từ">
            {fieldLines.map((line, i) => {
              const d = line.points
                .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                .join(' ');
              return (
                <g key={i}>
                  <path
                    d={d}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2.1"
                    strokeOpacity="0.48"
                    filter="url(#fieldGlow)"
                  />
                  {animateFieldLines && (
                    <path
                      d={d}
                      fill="none"
                      stroke="#a5f3fc"
                      strokeWidth="1.4"
                      strokeOpacity="0.7"
                      className="field-line-flow"
                      style={
                        reverseArrowsForQuiz
                          ? { animationDirection: 'reverse' }
                          : undefined
                      }
                    />
                  )}
                  {showFieldArrows &&
                    line.arrows.map((arrow, ai) => {
                      const deg =
                        (arrow.angle * 180) / Math.PI +
                        (reverseArrowsForQuiz ? 180 : 0);
                      return (
                        <polygon
                          key={ai}
                          points="-5,-4 6,0 -5,4 -2.5,0"
                          fill="#67e8f9"
                          stroke="#082f49"
                          strokeWidth="0.6"
                          transform={`translate(${arrow.x.toFixed(1)}, ${arrow.y.toFixed(1)}) rotate(${deg.toFixed(1)})`}
                        />
                      );
                    })}
                </g>
              );
            })}
          </g>
        )}

        {/* Preset placement spots (Mission 3) */}
        {presetSpots.map((spot) => (
          <g
            key={spot.id}
            onClick={() => onPresetClick?.(spot)}
            className="cursor-pointer"
          >
            <circle
              cx={spot.x}
              cy={spot.y}
              r="14"
              fill="rgba(129, 140, 248, 0.14)"
              stroke="#818cf8"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <circle cx={spot.x} cy={spot.y} r="3.5" fill="#c7d2fe" />
            <text
              x={spot.x}
              y={spot.y + 28}
              textAnchor="middle"
              fill="#c7d2fe"
              fontSize="11.5"
              fontWeight="600"
            >
              {spot.label}
            </text>
          </g>
        ))}

        {/* Bar Magnets */}
        {magnets.map((m) => {
          const deg = (m.angle * 180) / Math.PI;
          const hw = m.length / 2;
          const hh = m.height / 2;
          return (
            <g
              key={m.id}
              transform={`translate(${m.x}, ${m.y}) rotate(${deg})`}
              filter="url(#softShadow)"
              onPointerDown={(e) => handlePointerDownMagnet(e, m)}
              className={allowDragMagnet ? 'cursor-grab active:cursor-grabbing' : ''}
            >
              {/* South half (blue, -x) */}
              <path
                d={`M 0 ${-hh} L ${-hw + 7} ${-hh} Q ${-hw} ${-hh} ${-hw} ${-hh + 7} L ${-hw} ${hh - 7} Q ${-hw} ${hh} ${-hw + 7} ${hh} L 0 ${hh} Z`}
                fill="url(#poleSouthGrad)"
                stroke="#93c5fd"
                strokeWidth="1.2"
              />
              {/* North half (red, +x) */}
              <path
                d={`M 0 ${-hh} L ${hw - 7} ${-hh} Q ${hw} ${-hh} ${hw} ${-hh + 7} L ${hw} ${hh - 7} Q ${hw} ${hh} ${hw - 7} ${hh} L 0 ${hh} Z`}
                fill="url(#poleNorthGrad)"
                stroke="#fca5a5"
                strokeWidth="1.2"
              />
              {/* Center seam */}
              <line x1="0" y1={-hh} x2="0" y2={hh} stroke="#0f172a" strokeWidth="2" />
              {/* Subtle top bevel highlight */}
              <rect
                x={-hw + 4}
                y={-hh + 3}
                width={m.length - 8}
                height="5"
                rx="2.5"
                fill="rgba(255,255,255,0.2)"
              />
              {/* Pole Labels - counter-rotated so S/N remain upright */}
              <text
                x={-hw / 2}
                y="6"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="20"
                fontWeight="800"
                transform={`rotate(${-deg}, ${-hw / 2}, 0)`}
              >
                S
              </text>
              <text
                x={hw / 2}
                y="6"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="20"
                fontWeight="800"
                transform={`rotate(${-deg}, ${hw / 2}, 0)`}
              >
                N
              </text>
              {/* Pole names in subtle sub-caption if magnet wide enough */}
              {m.length >= 150 && (
                <>
                  <text
                    x={-hw / 2}
                    y={hh + 15}
                    textAnchor="middle"
                    fill="#93c5fd"
                    fontSize="10.5"
                    fontWeight="600"
                    transform={`rotate(${-deg}, ${-hw / 2}, ${hh + 15})`}
                  >
                    Cực Nam
                  </text>
                  <text
                    x={hw / 2}
                    y={hh + 15}
                    textAnchor="middle"
                    fill="#fca5a5"
                    fontSize="10.5"
                    fontWeight="600"
                    transform={`rotate(${-deg}, ${hw / 2}, ${hh + 15})`}
                  >
                    Cực Bắc
                  </text>
                </>
              )}
            </g>
          );
        })}

        {/* Compass(es) */}
        {compasses.map((c) => {
          const sample = computeMagneticField(c.x, c.y, magnets);
          const needleRad = renderedAngles[c.id] ?? sample.angle;
          const needleDeg = (needleRad * 180) / Math.PI;
          const radius = 26;
          return (
            <g
              key={c.id}
              transform={`translate(${c.x}, ${c.y})`}
              filter="url(#softShadow)"
              onPointerDown={(e) => handlePointerDownCompass(e, c)}
              className={allowDragCompass ? 'cursor-grab active:cursor-grabbing' : ''}
            >
              {/* Outer glass ring */}
              <circle
                r={radius + 3}
                fill="#0b1730"
                stroke="#38bdf8"
                strokeWidth="2"
              />
              <circle
                r={radius}
                fill="#0f1f3d"
                stroke="rgba(148, 163, 184, 0.35)"
                strokeWidth="1"
              />
              {/* Dial ticks */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((tickDeg) => (
                <line
                  key={tickDeg}
                  x1={radius - (tickDeg % 90 === 0 ? 6 : 3.5)}
                  y1="0"
                  x2={radius - 1}
                  y2="0"
                  stroke={tickDeg % 90 === 0 ? '#94a3b8' : '#475569'}
                  strokeWidth={tickDeg % 90 === 0 ? 1.5 : 1}
                  transform={`rotate(${tickDeg})`}
                />
              ))}
              {/* Rotating Magnetic Needle (red tip = North end pointing along B vector!) */}
              <g transform={`rotate(${needleDeg.toFixed(1)})`}>
                {/* North (Red) pointing right (+x) at 0 deg */}
                <polygon
                  points={`0,-5.5 ${radius - 5},0 0,5.5`}
                  fill="#ef4444"
                  stroke="#fecaca"
                  strokeWidth="0.6"
                />
                {/* South (White/Blue) pointing left (-x) at 0 deg */}
                <polygon
                  points={`0,-5.5 ${-(radius - 5)},0 0,5.5`}
                  fill="#e2e8f0"
                  stroke="#94a3b8"
                  strokeWidth="0.6"
                />
                <circle r="4" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.2" />
              </g>
              {c.label && (
                <text
                  y={radius + 17}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="11"
                  fontWeight="600"
                >
                  {c.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Corner Legend inside stage */}
        <g transform="translate(14, 14)">
          <rect
            width="238"
            height="28"
            rx="6"
            fill="rgba(7, 16, 34, 0.82)"
            stroke="rgba(56, 189, 248, 0.25)"
          />
          <circle cx="16" cy="14" r="4.5" fill="#ef4444" />
          <text x="26" y="18" fill="#e2e8f0" fontSize="11" fontWeight="600">
            N (Bắc · Đỏ)
          </text>
          <circle cx="118" cy="14" r="4.5" fill="#3b82f6" />
          <text x="128" y="18" fill="#e2e8f0" fontSize="11" fontWeight="600">
            S (Nam · Xanh)
          </text>
        </g>
      </svg>

      {/* Live readout strip at bottom of stage */}
      {showCompassReadout && primaryCompass && primarySample && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/20 bg-[#060f20]/95 px-4 py-2 text-xs text-slate-300">
          <div className="flex items-center gap-4">
            <span>
              Hướng đầu đỏ (cực Bắc) kim la bàn:{' '}
              <strong className="text-cyan-300">
                {describeDirectionVi(primarySample.angle)}
              </strong>
            </span>
            <span className="hidden sm:inline text-slate-500">·</span>
            <span className="hidden sm:inline font-mono tabular-nums text-slate-400">
              Góc: {radToDegNormalized(primarySample.angle)}°
            </span>
          </div>
          <div className="text-slate-400">
            {allowDragMagnet && allowDragCompass
              ? 'Kéo thả nam châm hoặc la bàn để quan sát'
              : allowDragCompass
              ? 'Kéo thả la bàn đến các vị trí khác nhau'
              : 'Quan sát mô phỏng tương tác'}
          </div>
        </div>
      )}
    </div>
  );
};
