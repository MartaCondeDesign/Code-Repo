import { useEffect, useMemo, useState } from "react";
import { Background, Controls, ReactFlow } from "@xyflow/react";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n.jsx";
import { useMap } from "@/state/map-store.jsx";
import { buildFlowEdges, buildFlowNodes } from "./flow.js";
import { buildLayout } from "./layout.js";
import { ChipNode, LabeledEdge, LaneNode } from "./nodes.jsx";

const nodeTypes = { chip: ChipNode, lane: LaneNode };
const edgeTypes = { labeled: LabeledEdge };

function LoadingOverlay({ progress }) {
  const { t } = useI18n();
  return (
    <div role="status" aria-live="polite" className="absolute inset-0 z-10 grid place-items-center bg-background/85 backdrop-blur-sm">
      <div className="grid w-72 gap-3 text-center">
        <div className="flex items-center gap-3">
          <Progress value={Math.min(100, Math.max(5, progress))} className="flex-1" />
          <span className="w-9 text-right text-xs tabular-nums">{Math.round(progress)}%</span>
        </div>
        {/* Regla 34: ambas líneas a 14px, peso regular y negro puro */}
        <p className="loading-text m-0">
          {t.repoAnalyzing}
          <br />
          <span className="loading-text">{t.repoAnalyzingSub}</span>
        </p>
      </div>
    </div>
  );
}

function centerOn(flow, id, zoom) {
  const node = flow.getNode(id);
  if (!node) return;
  const width = node.measured?.width || node.width || 250;
  const height = node.measured?.height || node.height || 64;
  flow.setCenter(node.position.x + width / 2, node.position.y + height / 2, { zoom, duration: 400 });
}

export function MapCanvas({ busy, progress }) {
  const { lang, t } = useI18n();
  const { data, selection, relatedIds, categoryNodeIds, category, selectNode, clearSelection } = useMap();
  const [flow, setFlow] = useState(null);

  const { lanes, nodes: chips } = useMemo(() => buildLayout(data, lang), [data, lang]);
  const nodes = useMemo(
    () => buildFlowNodes({ lanes, chips, relatedIds, categoryNodeIds }),
    [lanes, chips, relatedIds, categoryNodeIds]
  );
  const edges = useMemo(() => buildFlowEdges(data.edges, { relatedIds, categoryNodeIds }), [data.edges, relatedIds, categoryNodeIds]);

  // Nuevo mapa → encuadre completo.
  useEffect(() => {
    if (!flow) return;
    const id = setTimeout(() => flow.fitView({ padding: 0.12, duration: 380 }), 120);
    return () => clearTimeout(id);
  }, [flow, data]);

  // Selección → centrar la tarjeta correspondiente.
  useEffect(() => {
    if (!flow || !selection.nodeId) return;
    centerOn(flow, selection.nodeId, 1.4);
  }, [flow, selection.nodeId, selection.focusKey]);

  // Categoría → encuadrar sus tarjetas.
  useEffect(() => {
    if (!flow || !category || categoryNodeIds.size === 0) return;
    flow.fitView({ nodes: [...categoryNodeIds].map((id) => ({ id })), padding: 0.12, duration: 400 });
  }, [flow, category, categoryNodeIds]);

  return (
    <section data-tour="canvas" className="flex h-full min-w-0 flex-col">
      <div className="px-4 pt-4 pb-2">
        <span className="meta-label">{t.map}</span>
      </div>
      <div className="relative min-h-0 flex-1">
        {busy && <LoadingOverlay progress={progress} />}
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onInit={setFlow}
          onNodeClick={(_, node) => node.type === "chip" && selectNode(node.id)}
          onPaneClick={clearSelection}
          fitView
          fitViewOptions={{ padding: 0.12 }}
          minZoom={0.05}
          nodesConnectable={false}
          elementsSelectable={false}
          onlyRenderVisibleElements
          proOptions={{ hideAttribution: true }}
          colorMode="light"
        >
          <Background color="var(--canvas-grid)" gap={24} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </section>
  );
}
