import { edgeLabelOffsetY } from "@/lib/tokens.js";
import { memo } from "react";
import { BaseEdge, EdgeLabelRenderer, Handle, Position, getBezierPath } from "@xyflow/react";
import { cn } from "@/lib/utils";

/** Tarjeta de recurso (archivo, componente, token…). */
export const ChipNode = memo(function ChipNode({ data }) {
  const color = data.color;
  return (
    <div
      style={{ width: data.width, borderColor: color, "--chip-color": color }}
      className={cn(
        "cursor-pointer rounded-lg border bg-card px-3 py-2.5 shadow-xs transition-[opacity,box-shadow]",
        data.selected && "shadow-[0_0_0_3px_var(--chip-color)]",
        data.dimmed && "opacity-40"
      )}
    >
      <Handle type="target" position={Position.Top} style={{ background: color }} />
      <Handle type="source" position={Position.Bottom} style={{ background: color }} />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 text-card-title leading-tight font-semibold break-words">{data.title}</div>
        <span className="shrink-0 rounded px-1.5 py-0.5 text-micro font-semibold" style={{ background: `${color}1f`, color }}>
          {data.tag}
        </span>
      </div>
      {data.sub && <div className="mt-1 truncate text-caption text-muted-foreground">{data.sub}</div>}
    </div>
  );
});

/** Carril contenedor de una capa. Siempre por debajo (zIndex -1) de tarjetas y conexiones. */
export const LaneNode = memo(function LaneNode({ data }) {
  return (
    <div
      className="pointer-events-none rounded-xl border-2 border-dashed"
      style={{ width: data.width, height: data.height, borderColor: data.color, background: `${data.color}0f` }}
    >
      <div className="grid max-w-[300px] gap-1 p-4">
        <span className="text-sm font-bold" style={{ color: data.color }}>
          {data.label}
        </span>
        <span className="text-caption text-muted-foreground">{data.sub}</span>
      </div>
    </div>
  );
});

/** Conexión con etiqueta opaca. Las etiquetas hacia un mismo destino se apilan cada 18px. */
export const LabeledEdge = memo(function LabeledEdge({ id, sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, markerEnd, style, data }) {
  const [path] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      {!data?.hideLabel && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-none absolute rounded-full border px-2 py-0.5 text-micro font-semibold"
            style={{
              transform: `translate(-50%, -50%) translate(${targetX}px, ${targetY + (data?.labelOffsetY ?? edgeLabelOffsetY(0))}px)`,
              color: data.color,
              borderColor: data.color,
              background: "var(--edge-label-bg)",
            }}
          >
            {data.verb}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
});
