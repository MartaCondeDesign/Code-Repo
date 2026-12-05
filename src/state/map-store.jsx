import { createContext, useCallback, useContext, useMemo, useReducer } from "react";
import { DEMO_MAP } from "@/lib/demo-map.js";
import { resolveCategory } from "@/lib/categories.js";

/**
 * Estado compartido del mapa: datos analizados, selección y categoría activa.
 * Árbol, canvas, inspector y guía leen y escriben aquí, por eso siempre
 * están sincronizados (reglas 3, 16, 17 y 22 de AGENTS.md).
 */
const MapContext = createContext(null);

const EMPTY_SELECTION = { nodeId: null, path: "", isFolder: false, focusKey: 0 };

const initialState = {
  map: null,
  selection: EMPTY_SELECTION,
  category: null,
};

function isFolderPath(data, path) {
  return Boolean(path) && !(data.files || []).includes(path);
}

function nodesForPath(data, path, isFolder) {
  if (!path) return [];
  return (data.nodes || []).filter((node) =>
    (node.files || []).some((file) => file === path || (isFolder && file.startsWith(`${path}/`)))
  );
}

function reducer(state, action) {
  const data = state.map || DEMO_MAP;
  switch (action.type) {
    case "loadMap":
      return { map: action.map, selection: EMPTY_SELECTION, category: null };
    case "reset":
      return initialState;
    case "selectNode": {
      const node = (data.nodes || []).find((n) => n.id === action.id);
      if (!node) return state;
      const path = node.files?.[0] || "";
      return {
        ...state,
        category: null,
        selection: { nodeId: node.id, path, isFolder: isFolderPath(data, path), focusKey: state.selection.focusKey + 1 },
      };
    }
    case "selectPath": {
      const isFolder = action.isFolder ?? isFolderPath(data, action.path);
      const match = nodesForPath(data, action.path, isFolder)[0];
      return {
        ...state,
        category: null,
        selection: { nodeId: match?.id || null, path: action.path, isFolder, focusKey: state.selection.focusKey + 1 },
      };
    }
    case "clearSelection":
      return { ...state, category: null, selection: { ...EMPTY_SELECTION, focusKey: state.selection.focusKey } };
    case "setCategory":
      return {
        ...state,
        category: action.category,
        selection: action.category ? { ...EMPTY_SELECTION, focusKey: state.selection.focusKey } : state.selection,
      };
    default:
      return state;
  }
}

export function MapProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const data = state.map || DEMO_MAP;

  const loadMap = useCallback((map) => dispatch({ type: "loadMap", map }), []);
  const resetMap = useCallback(() => dispatch({ type: "reset" }), []);
  const selectNode = useCallback((id) => dispatch({ type: "selectNode", id }), []);
  const selectPath = useCallback((path, isFolder) => dispatch({ type: "selectPath", path, isFolder }), []);
  const clearSelection = useCallback(() => dispatch({ type: "clearSelection" }), []);
  const setCategory = useCallback((category) => dispatch({ type: "setCategory", category }), []);

  const nodeById = useMemo(() => new Map((data.nodes || []).map((n) => [n.id, n])), [data.nodes]);
  const selectedNode = state.selection.nodeId ? nodeById.get(state.selection.nodeId) || null : null;

  const relatedIds = useMemo(() => {
    const { path, isFolder, nodeId } = state.selection;
    const ids = new Set(nodesForPath(data, path, isFolder).map((n) => n.id));
    if (nodeId) ids.add(nodeId);
    return ids;
  }, [data, state.selection]);

  const categoryMatch = useMemo(() => resolveCategory(data.nodes, state.category), [data.nodes, state.category]);

  const value = useMemo(
    () => ({
      data,
      isDemo: !state.map,
      selection: state.selection,
      selectedNode,
      relatedIds,
      category: state.category,
      categoryNodeIds: categoryMatch.nodeIds,
      categoryPaths: categoryMatch.paths,
      nodeById,
      loadMap,
      resetMap,
      selectNode,
      selectPath,
      clearSelection,
      setCategory,
    }),
    [data, state.map, state.selection, state.category, selectedNode, relatedIds, categoryMatch, nodeById, loadMap, resetMap, selectNode, selectPath, clearSelection, setCategory]
  );

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
}

export function useMap() {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error("useMap must be used inside MapProvider");
  return ctx;
}
