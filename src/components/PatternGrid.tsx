import React, { useCallback, useEffect, useRef, useState } from 'react';

export type PatternStatus = 'idle' | 'drawing' | 'recorded' | 'error';

interface PatternGridProps {
  pattern: number[];
  status?: PatternStatus;
  visible?: boolean;
  disabled?: boolean;
  size?: number;
  darkBackgroundDots?: boolean;
  onChange?: (next: number[]) => void;
  onComplete?: (finalPattern: number[]) => void;
}

const NODE_COORDS: { x: number; y: number }[] = Array.from({ length: 9 }, (_, i) => {
  const row = Math.floor(i / 3);
  const col = i % 3;
  return {
    x: 45 + col * 90,
    y: 45 + row * 90,
  };
});

function getIntermediateNode(a: number, b: number): number | null {
  const ar = Math.floor(a / 3);
  const ac = a % 3;
  const br = Math.floor(b / 3);
  const bc = b % 3;
  if ((ar + br) % 2 === 0 && (ac + bc) % 2 === 0) {
    const mr = (ar + br) / 2;
    const mc = (ac + bc) / 2;
    const mid = mr * 3 + mc;
    if (mid !== a && mid !== b) return mid;
  }
  return null;
}

export const PatternGrid: React.FC<PatternGridProps> = ({
  pattern,
  status = 'idle',
  visible = true,
  disabled = false,
  size = 264,
  darkBackgroundDots = true,
  onChange,
  onComplete,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState(false);
  const [pointerSvg, setPointerSvg] = useState<{ x: number; y: number } | null>(null);
  const patternRef = useRef<number[]>(pattern);
  patternRef.current = pattern;

  const clientToSvg = useCallback((clientX: number, clientY: number) => {
    const el = svgRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 270,
      y: ((clientY - rect.top) / rect.height) * 270,
    };
  }, []);

  const hitTestNode = (x: number, y: number): number | null => {
    for (let i = 0; i < NODE_COORDS.length; i++) {
      const dx = x - NODE_COORDS[i].x;
      const dy = y - NODE_COORDS[i].y;
      if (dx * dx + dy * dy <= 28 * 28) {
        return i;
      }
    }
    return null;
  };

  const appendNode = useCallback(
    (nodeIdx: number) => {
      const cur = patternRef.current;
      if (cur.includes(nodeIdx)) return;
      const next = [...cur];
      if (next.length > 0) {
        const mid = getIntermediateNode(next[next.length - 1], nodeIdx);
        if (mid !== null && !next.includes(mid)) {
          next.push(mid);
        }
      }
      next.push(nodeIdx);
      patternRef.current = next;
      onChange?.(next);
    },
    [onChange]
  );

  const finishDrag = useCallback(() => {
    if (!dragging) return;
    setDragging(false);
    setPointerSvg(null);
    if (patternRef.current.length > 0) {
      onComplete?.(patternRef.current);
    }
  }, [dragging, onComplete]);

  useEffect(() => {
    if (!dragging) return;
    const onWinUp = () => finishDrag();
    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinUp);
    return () => {
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinUp);
    };
  }, [dragging, finishDrag]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled) return;
    const pt = clientToSvg(e.clientX, e.clientY);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setPointerSvg(pt);
    patternRef.current = [];
    onChange?.([]);
    const hit = hitTestNode(pt.x, pt.y);
    if (hit !== null) {
      appendNode(hit);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || disabled) return;
    const pt = clientToSvg(e.clientX, e.clientY);
    if (!pt) return;
    setPointerSvg(pt);
    const hit = hitTestNode(pt.x, pt.y);
    if (hit !== null) {
      appendNode(hit);
    }
  };

  const showTrace = visible || status === 'error';
  const ringColor = status === 'error' ? '#eb144c' : '#7ae800';
  const arrowColor = status === 'error' ? '#ff3c6d' : '#96f233';

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 270 270"
      width={size}
      height={size}
      role="application"
      aria-label="Cuadrícula de patrón de desbloqueo 3 por 3"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      className="touch-none select-none cursor-crosshair"
    >
      <defs>
        <radialGradient id="eclair-pattern-dot" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#e1e3e6" />
          <stop offset="100%" stopColor="#9da0a5" />
        </radialGradient>
      </defs>

      {/* Node halo circles (rendered underneath connecting lines) */}
      {NODE_COORDS.map((c, idx) => {
        const isSelected = showTrace && pattern.includes(idx);
        return (
          <g key={`halo-${idx}`}>
            {darkBackgroundDots && (
              <circle
                cx={c.x}
                cy={c.y}
                r={34}
                fill="rgba(0, 0, 0, 0.42)"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="1"
              />
            )}
            {isSelected && (
              <circle
                cx={c.x}
                cy={c.y}
                r={34}
                fill="rgba(0, 0, 0, 0.52)"
                stroke={ringColor}
                strokeWidth="3.2"
              />
            )}
          </g>
        );
      })}

      {/* Translucent wide grey pattern trail */}
      {showTrace && pattern.length > 0 && (
        <g stroke="rgba(218, 222, 226, 0.48)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {pattern.length > 1 && (
            <polyline
              points={pattern.map((id) => `${NODE_COORDS[id].x},${NODE_COORDS[id].y}`).join(' ')}
            />
          )}
          {dragging && pointerSvg && status !== 'error' && (
            <line
              x1={NODE_COORDS[pattern[pattern.length - 1]].x}
              y1={NODE_COORDS[pattern[pattern.length - 1]].y}
              x2={pointerSvg.x}
              y2={pointerSvg.y}
            />
          )}
        </g>
      )}

      {/* Center 3D white dots + directional arrow indicators */}
      {NODE_COORDS.map((c, idx) => {
        const posInPattern = pattern.indexOf(idx);
        const hasNext = showTrace && posInPattern !== -1 && posInPattern < pattern.length - 1;
        let angleDeg = 0;
        if (hasNext) {
          const next = NODE_COORDS[pattern[posInPattern + 1]];
          angleDeg = (Math.atan2(next.y - c.y, next.x - c.x) * 180) / Math.PI;
        }

        return (
          <g key={`dot-${idx}`}>
            <circle
              cx={c.x}
              cy={c.y}
              r={12.5}
              fill="url(#eclair-pattern-dot)"
              stroke="rgba(0,0,0,0.35)"
              strokeWidth="0.8"
            />
            {hasNext && (
              <g transform={`translate(${c.x}, ${c.y}) rotate(${angleDeg})`}>
                <polygon points="18,-6 27,0 18,6" fill={arrowColor} />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};
