import React from 'react';

export type Point = { x: number; y: number };
export type LabelSpec = Point & { text: string };

export type CutLine = {
  from: Point;
  to: Point;
  label?: string;
};

export type RectilinearPolygonSpec = {
  type: 'rectilinear_polygon';
  unit?: string;
  vertices: Point[];
  labels?: LabelSpec[];
  right_angles?: Point[];
  cut_line?: CutLine;
};

export type DiagramSpec = RectilinearPolygonSpec;

type Props = {
  spec: DiagramSpec;
};

function computeBounds(vertices: Point[]) {
  const xs = vertices.map((v) => v.x);
  const ys = vertices.map((v) => v.y);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

export default function DiagramRenderer({ spec }: Props) {
  if (!spec || spec.type !== 'rectilinear_polygon' || !spec.vertices?.length) {
    return null;
  }

  const vertices = spec.vertices;
  const { minX, maxX, minY, maxY } = computeBounds(vertices);
  const pad = 2.5;
  const width = Math.max(maxX - minX + pad * 2, 10);
  const height = Math.max(maxY - minY + pad * 2, 10);

  // Coordinate transformation: math coordinates to SVG coordinates
  const toSvgX = (x: number) => x - minX + pad;
  const toSvgY = (y: number) => height - (y - minY) - pad;

  const pointsStr = vertices
    .map((v) => `${toSvgX(v.x)},${toSvgY(v.y)}`)
    .join(' ');

  const svgWidth = 560;
  const svgHeight = Math.round((svgWidth * height) / width);
  const angleSize = Math.max(Math.min(width, height) * 0.03, 0.4);

  function renderRightAngle(center: Point, idx: number) {
    const prev = vertices[(idx - 1 + vertices.length) % vertices.length];
    const next = vertices[(idx + 1) % vertices.length];
    if (!prev || !next) return null;

    const dx1 = Math.sign(prev.x - center.x);
    const dy1 = Math.sign(prev.y - center.y);
    const dx2 = Math.sign(next.x - center.x);
    const dy2 = Math.sign(next.y - center.y);

    const p1 = { x: center.x + dx1 * angleSize, y: center.y + dy1 * angleSize };
    const p2 = { x: center.x + dx2 * angleSize, y: center.y + dy2 * angleSize };
    const p3 = { x: center.x + (dx1 + dx2) * angleSize, y: center.y + (dy1 + dy2) * angleSize };

    const d = `M ${toSvgX(p1.x)} ${toSvgY(p1.y)} L ${toSvgX(p3.x)} ${toSvgY(p3.y)} L ${toSvgX(p2.x)} ${toSvgY(p2.y)}`;
    return (
      <path
        key={`ra-${idx}`}
        d={d}
        fill="none"
        stroke="#3e3226"
        strokeWidth={0.12}
        vectorEffect="non-scaling-stroke"
      />
    );
  }

  return (
    <div style={{ margin: '1.5rem 0', textAlign: 'center' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={svgWidth}
        height={svgHeight}
        style={{
          maxWidth: '100%',
          background: '#fdfbf7',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
        }}
        role="img"
        aria-label="Diagram"
      >
        {/* Polygon itself */}
        <polygon
          points={pointsStr}
          fill="#faf6ee"
          stroke="#3e3226"
          strokeWidth={0.18}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Right angle markers */}
        {(spec.right_angles ?? []).map((pt, idx) => {
          const vertexIdx = vertices.findIndex(
            (v) => Math.abs(v.x - pt.x) < 1e-6 && Math.abs(v.y - pt.y) < 1e-6
          );
          if (vertexIdx === -1) return null;
          return renderRightAngle(pt, vertexIdx);
        })}

        {/* Answer: Cutting line */}
        {spec.cut_line && (
          <>
            <line
              x1={toSvgX(spec.cut_line.from.x)}
              y1={toSvgY(spec.cut_line.from.y)}
              x2={toSvgX(spec.cut_line.to.x)}
              y2={toSvgY(spec.cut_line.to.y)}
              stroke="#6b5842"
              strokeWidth={0.15}
              strokeDasharray="0.5 0.35"
              vectorEffect="non-scaling-stroke"
            />
            {spec.cut_line.label && (
              <text
                x={toSvgX((spec.cut_line.from.x + spec.cut_line.to.x) / 2)}
                y={toSvgY((spec.cut_line.from.y + spec.cut_line.to.y) / 2) - 0.5}
                fontSize={0.9}
                fill="#3e3226"
                textAnchor="middle"
              >
                {spec.cut_line.label}
              </text>
            )}
          </>
        )}

        {/* Labeling */}
        {(spec.labels ?? []).map((l, idx) => (
          <text
            key={`lbl-${idx}`}
            x={toSvgX(l.x)}
            y={toSvgY(l.y)}
            fontSize={1}
            fill="#3e3226"
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            {l.text}
          </text>
        ))}
      </svg>
    </div>
  );
}