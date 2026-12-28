import { Drawer } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { useCallback, useEffect, useRef, useState } from "react";
import { CustomSetModal } from "./components/CustomSetModal.tsx";
import { LeftSidebar } from "./components/LeftSidebar.tsx";
import { RightInspector } from "./components/RightInspector.tsx";
import { ShoppingListModal } from "./components/ShoppingListModal.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { WallCanvas } from "./components/WallCanvas.tsx";
import type { SelectionState } from "./components/WallCanvas.tsx";
import {
  CUBBY_INSERTS,
  KALLAX_MODELS,
  cubbyKey,
  getCubbyState,
  getUnitDimensions,
  getUnitGrid,
} from "./data/kallax.ts";
import { findSetById } from "./data/legoCatalog.ts";
import { PRESET_LAYOUTS } from "./data/presets.ts";
import { autoArrangeSets } from "./engine/autoLayout.ts";
import { evaluateSetInCubby, isCubbySlotOccupied } from "./engine/fit.ts";
import type {
  CubbyInsertType,
  KallaxFinishId,
  KallaxModelId,
  KallaxUnitInstance,
  LegoSet,
  MeasurementUnit,
  MountMode,
  PlacedTarget,
  PlannerState,
  WallConfig,
} from "./types/planner.ts";

const STORAGE_KEY = "brickwall-kallax-planner-v1";

function cloneState(s: PlannerState): PlannerState {
  return JSON.parse(JSON.stringify(s)) as PlannerState;
}

function loadInitialState(): PlannerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlannerState;
      if (
        parsed &&
        parsed.wall &&
        Array.isArray(parsed.units) &&
        Array.isArray(parsed.placedSets)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors and fall back to default preset
  }
  return cloneState(PRESET_LAYOUTS[0].state);
}

export function App() {
  const [state, setState] = useState<PlannerState>(loadInitialState);
  const [history, setHistory] = useState<PlannerState[]>([]);
  const [future, setFuture] = useState<PlannerState[]>([]);
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>("cm");
  const [selection, setSelection] = useState<SelectionState>({ kind: "none" });
  const [draggingSetId, setDraggingSetId] = useState<string | null>(null);
  const [showShoppingModal, setShowShoppingModal] = useState(false);
  const [customSetModalMode, setCustomSetModalMode] = useState<"single" | "csv" | null>(null);
  // Narrow screens: canvas first, catalog and inspector as drawers over it.
  const isNarrow = useMediaQuery("(max-width: 840px)", false, { getInitialValueInEffect: false });
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const handleSelect = useCallback(
    (sel: SelectionState) => {
      setSelection(sel);
      if (isNarrow) {
        setCatalogOpen(false);
        setInspectorOpen(sel.kind !== "none");
      }
    },
    [isNarrow],
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = useCallback((msg: string) => {
    notifications.show({ message: msg, autoClose: 2400, withCloseButton: false });
  }, []);

  // Persist automatically to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const commit = useCallback((updater: (prev: PlannerState) => PlannerState) => {
    setState((prev) => {
      const next = updater(prev);
      setHistory((h) => [...h.slice(-29), cloneState(prev)]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setFuture((f) => [cloneState(state), ...f.slice(0, 29)]);
      setState(previous);
      return h.slice(0, -1);
    });
  }, [state]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h.slice(-29), cloneState(state)]);
      setState(next);
      return f.slice(1);
    });
  }, [state]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";
      if (inInput) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (e.key === "Escape") {
        setSelection({ kind: "none" });
        setShowShoppingModal(false);
        setCustomSetModalMode(null);
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selection.kind === "set") {
          commit((prev) => ({
            ...prev,
            placedSets: prev.placedSets.filter((p) => p.setId !== selection.setId),
            activePresetId: null,
          }));
          setSelection({ kind: "none" });
          notify("Returned set to Lego tray");
        } else if (selection.kind === "unit") {
          commit((prev) => ({
            ...prev,
            units: prev.units.filter((u) => u.id !== selection.unitId),
            placedSets: prev.placedSets.filter((p) => p.target.unitId !== selection.unitId),
            activePresetId: null,
          }));
          setSelection({ kind: "none" });
          notify("Removed Kallax unit");
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selection, handleUndo, handleRedo, commit, notify]);

  const handleSelectPreset = (presetId: string) => {
    const preset = PRESET_LAYOUTS.find((p) => p.id === presetId);
    if (!preset) return;
    commit(() => cloneState(preset.state));
    setSelection({ kind: "none" });
    notify(`Loaded "${preset.name}"`);
  };

  const handleUpdateWall = (patch: Partial<WallConfig>) => {
    const keys = Object.keys(patch);
    const viewOnly = keys.every(
      (k) => k === "nightPreview" || k === "showDimensions" || k === "showCenterGuide",
    );
    if (viewOnly) {
      setState((prev) => ({
        ...prev,
        wall: { ...prev.wall, ...patch },
      }));
      return;
    }
    commit((prev) => ({
      ...prev,
      wall: { ...prev.wall, ...patch },
      activePresetId: patch.paintId || patch.widthCm || patch.heightCm ? null : prev.activePresetId,
    }));
  };

  const handleAddUnit = (modelId: KallaxModelId) => {
    const model = KALLAX_MODELS[modelId];
    const dims = getUnitDimensions({
      modelId,
      rotated: false,
      mountMode: "floor",
    });
    const newId = `u-${Date.now().toString(36)}`;
    // Place gently near the right of existing units or centered
    const rightMost = state.units.reduce(
      (max, u) => Math.max(max, u.xCm + getUnitDimensions(u).widthCm),
      0,
    );
    const xCm =
      rightMost + dims.widthCm + 6 <= state.wall.widthCm
        ? Math.max(8, rightMost + 4)
        : Math.max(0, (state.wall.widthCm - dims.widthCm) / 2);

    const nextWallWidth = Math.max(state.wall.widthCm, Math.ceil(xCm + dims.widthCm + 10));
    const unit: KallaxUnitInstance = {
      id: newId,
      modelId,
      finishId: state.preferredFinish,
      rotated: false,
      mountMode: "floor",
      xCm: Number(xCm.toFixed(1)),
      yCm: state.wall.baseboardHeightCm,
      cubbies: {},
    };

    commit((prev) => ({
      ...prev,
      wall: { ...prev.wall, widthCm: nextWallWidth },
      units: [...prev.units, unit],
      activePresetId: null,
    }));
    setSelection({ kind: "unit", unitId: newId });
    notify(`Added ${model.name}`);
  };

  const handleMoveUnit = useCallback(
    (unitId: string, xCm: number, yCm: number, commitToHistory = false) => {
      if (commitToHistory) {
        commit((prev) => ({
          ...prev,
          units: prev.units.map((u) => (u.id === unitId ? { ...u, xCm, yCm } : u)),
          activePresetId: null,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          units: prev.units.map((u) => (u.id === unitId ? { ...u, xCm, yCm } : u)),
        }));
      }
    },
    [commit],
  );

  const handleUpdateUnit = (
    unitId: string,
    patch: Partial<{
      finishId: KallaxFinishId;
      rotated: boolean;
      mountMode: MountMode;
      xCm: number;
      yCm: number;
    }>,
  ) => {
    commit((prev) => ({
      ...prev,
      units: prev.units.map((u) => {
        if (u.id !== unitId) return u;
        const next = { ...u, ...patch };
        // Ensure cubby sets stay in bounds after rotation
        return next;
      }),
      activePresetId: null,
    }));
  };

  const handleDuplicateUnit = (unitId: string) => {
    const src = state.units.find((u) => u.id === unitId);
    if (!src) return;
    const dims = getUnitDimensions(src);
    const newId = `u-${Date.now().toString(36)}`;
    const clone: KallaxUnitInstance = {
      ...JSON.parse(JSON.stringify(src)),
      id: newId,
      xCm: Math.min(state.wall.widthCm - dims.widthCm, src.xCm + dims.widthCm + 3),
    };
    commit((prev) => ({
      ...prev,
      units: [...prev.units, clone],
      activePresetId: null,
    }));
    setSelection({ kind: "unit", unitId: newId });
    notify(`Duplicated ${KALLAX_MODELS[src.modelId].name}`);
  };

  const handleDeleteUnit = (unitId: string) => {
    commit((prev) => ({
      ...prev,
      units: prev.units.filter((u) => u.id !== unitId),
      placedSets: prev.placedSets.filter((p) => p.target.unitId !== unitId),
      activePresetId: null,
    }));
    setSelection({ kind: "none" });
    notify("Removed Kallax unit");
  };

  const handleToggleUnitLeds = (unitId: string, ledOn: boolean) => {
    commit((prev) => ({
      ...prev,
      units: prev.units.map((u) => {
        if (u.id !== unitId) return u;
        const { cols, rows } = getUnitGrid(u);
        const cubbies = { ...u.cubbies };
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const key = cubbyKey(r, c);
            const cur = getCubbyState(u, r, c);
            if (CUBBY_INSERTS[cur.insert].allowsDisplay) {
              cubbies[key] = { ...cur, ledOn };
            }
          }
        }
        return { ...u, cubbies };
      }),
    }));
  };

  const handleUpdateCubby = (
    unitId: string,
    row: number,
    col: number,
    patch: Partial<{ insert: CubbyInsertType; ledOn: boolean }>,
  ) => {
    commit((prev) => ({
      ...prev,
      units: prev.units.map((u) => {
        if (u.id !== unitId) return u;
        const key = cubbyKey(row, col);
        const cur = getCubbyState(u, row, col);
        return {
          ...u,
          cubbies: {
            ...u.cubbies,
            [key]: { ...cur, ...patch },
          },
        };
      }),
      activePresetId: null,
    }));
  };

  const handlePlaceSet = (setId: string, target: PlacedTarget) => {
    commit((prev) => {
      const existing = prev.placedSets.find((p) => p.setId === setId);
      const rest = prev.placedSets.filter((p) => p.setId !== setId);
      const nextPlaced = {
        setId,
        target,
        sideways: existing?.sideways,
        useAltOrientation: existing?.useAltOrientation,
      };
      return {
        ...prev,
        placedSets: [...rest, nextPlaced],
        activePresetId: null,
      };
    });
  };

  /** Clicking an unplaced set in the left tray finds the cleanest open cubby or top shelf */
  const handleQuickPlaceSet = (setId: string) => {
    const set = findSetById(setId, state.customSets);
    if (!set || state.units.length === 0) {
      notify("Add a Kallax unit first");
      return;
    }

    if (set.preferTop || set.dims.width > 33.5 || set.dims.height > 33.5) {
      const widest = [...state.units].sort(
        (a, b) => getUnitDimensions(b).widthCm - getUnitDimensions(a).widthCm,
      )[0];
      const dims = getUnitDimensions(widest);
      const offsetXCm = Number(((dims.widthCm - set.dims.width) / 2).toFixed(1));
      handlePlaceSet(setId, { kind: "top", unitId: widest.id, offsetXCm });
      setSelection({ kind: "set", setId });
      notify(`Placed ${set.name} on top of ${KALLAX_MODELS[widest.modelId].name}`);
      return;
    }

    // Find first open unoccupied cubby that fits cleanly
    for (const unit of state.units) {
      const { cols, rows } = getUnitGrid(unit);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const st = getCubbyState(unit, r, c);
          const spec = CUBBY_INSERTS[st.insert];
          if (!spec.allowsDisplay) continue;
          const tiers: Array<"full" | "bottom" | "top"> = spec.splitsHorizontally
            ? ["top", "bottom"]
            : ["full"];
          for (const tier of tiers) {
            if (isCubbySlotOccupied(state.placedSets, unit.id, r, c, tier)) continue;
            const fit = evaluateSetInCubby(set, unit, r, c, tier);
            if (fit.fits) {
              handlePlaceSet(setId, { kind: "cubby", unitId: unit.id, row: r, col: c, tier });
              setSelection({ kind: "set", setId });
              notify(`Placed ${set.name} in ${KALLAX_MODELS[unit.modelId].name}`);
              return;
            }
          }
        }
      }
    }

    // Fallback to top of widest unit
    const widest = state.units[0];
    const dims = getUnitDimensions(widest);
    handlePlaceSet(setId, {
      kind: "top",
      unitId: widest.id,
      offsetXCm: Number(((dims.widthCm - set.dims.width) / 2).toFixed(1)),
    });
    setSelection({ kind: "set", setId });
    notify(`All cubbies full — placed ${set.name} on top`);
  };

  const handleUpdatePlacedSet = (
    setId: string,
    patch: Partial<{ sideways: boolean; useAltOrientation: boolean; offsetXCm: number }>,
  ) => {
    commit((prev) => ({
      ...prev,
      placedSets: prev.placedSets.map((p) => {
        if (p.setId !== setId) return p;
        const nextTarget =
          p.target.kind === "top" && patch.offsetXCm !== undefined
            ? { ...p.target, offsetXCm: patch.offsetXCm }
            : p.target;
        return {
          ...p,
          sideways: patch.sideways ?? p.sideways,
          useAltOrientation: patch.useAltOrientation ?? p.useAltOrientation,
          target: nextTarget,
        };
      }),
      activePresetId: null,
    }));
  };

  const handleMoveSetToTop = (setId: string) => {
    const placed = state.placedSets.find((p) => p.setId === setId);
    const set = findSetById(setId, state.customSets);
    if (!placed || !set) return;
    const unit = state.units.find((u) => u.id === placed.target.unitId) ?? state.units[0];
    if (!unit) return;
    const dims = getUnitDimensions(unit);
    handlePlaceSet(setId, {
      kind: "top",
      unitId: unit.id,
      offsetXCm: Number(Math.max(0, (dims.widthCm - set.dims.width) / 2).toFixed(1)),
    });
    notify(`Moved ${set.name} to top shelf`);
  };

  const handleRemovePlacedSet = (setId: string) => {
    commit((prev) => ({
      ...prev,
      placedSets: prev.placedSets.filter((p) => p.setId !== setId),
      activePresetId: null,
    }));
    setSelection({ kind: "none" });
    notify("Returned set to Lego tray");
  };

  const handleAutoArrange = () => {
    const targetIds =
      state.placedSets.length > 0
        ? state.placedSets.map((p) => p.setId)
        : [
            "titanic-10294",
            "bonsai-10281",
            "orchid-10311",
            "boutique-hotel-10297",
            "r2d2-75379",
            "vader-helmet-75304",
          ];
    const arranged = autoArrangeSets(state, targetIds);
    commit((prev) => ({
      ...prev,
      placedSets: arranged,
      activePresetId: null,
    }));
    setSelection({ kind: "none" });
    notify(`Auto-arranged ${arranged.length} sets for balance & fit`);
  };

  const handleAddCustomSets = (sets: LegoSet[]) => {
    commit((prev) => ({
      ...prev,
      customSets: [...prev.customSets, ...sets],
    }));
    notify(`Added ${sets.length} custom set${sets.length === 1 ? "" : "s"} to catalog`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${state.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.brickwall.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Exported layout JSON");
  };

  const handleImportJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PlannerState;
        if (
          parsed &&
          parsed.wall &&
          Array.isArray(parsed.units) &&
          Array.isArray(parsed.placedSets)
        ) {
          commit(() => parsed);
          setSelection({ kind: "none" });
          notify(`Imported "${parsed.name}"`);
        } else {
          notify("Invalid BrickWall JSON file");
        }
      } catch {
        notify("Could not read JSON file");
      }
    };
    reader.readAsText(file);
  };

  const catalog = (
    <LeftSidebar
      state={state}
      measurementUnit={measurementUnit}
      selection={selection}
      onSelect={handleSelect}
      onAddUnit={(modelId) => {
        handleAddUnit(modelId);
        setCatalogOpen(false);
      }}
      onChangePreferredFinish={(finishId) =>
        commit((prev) => ({ ...prev, preferredFinish: finishId }))
      }
      onUpdateWall={handleUpdateWall}
      onOpenCustomSet={(mode) => setCustomSetModalMode(mode)}
      onQuickPlaceSet={(setId) => {
        handleQuickPlaceSet(setId);
        setCatalogOpen(false);
      }}
      onDragSetStart={(setId) => setDraggingSetId(setId)}
      onDragSetEnd={() => setDraggingSetId(null)}
    />
  );

  const inspector = (
    <RightInspector
      state={state}
      measurementUnit={measurementUnit}
      selection={selection}
      onSelect={handleSelect}
      onUpdateUnit={handleUpdateUnit}
      onDuplicateUnit={handleDuplicateUnit}
      onDeleteUnit={handleDeleteUnit}
      onToggleUnitLeds={handleToggleUnitLeds}
      onUpdateCubby={handleUpdateCubby}
      onUpdatePlacedSet={handleUpdatePlacedSet}
      onMoveSetToTop={handleMoveSetToTop}
      onRemovePlacedSet={handleRemovePlacedSet}
    />
  );

  return (
    <div className="app-shell">
      <h1
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: "hidden",
          clip: "rect(0,0,0,0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        BrickWall — IKEA Kallax &amp; Lego Display Wall Planner
      </h1>

      <TopBar
        activePresetId={state.activePresetId}
        measurementUnit={measurementUnit}
        nightPreview={state.wall.nightPreview}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        onSelectPreset={handleSelectPreset}
        onToggleUnit={setMeasurementUnit}
        onToggleNight={() => handleUpdateWall({ nightPreview: !state.wall.nightPreview })}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onAutoArrange={handleAutoArrange}
        onOpenShopping={() => setShowShoppingModal(true)}
        onExportJson={handleExportJson}
        onImportJson={() => fileInputRef.current?.click()}
        onOpenCatalog={() => setCatalogOpen(true)}
        onOpenInspector={() => setInspectorOpen(true)}
      />

      <div className="studio-body">
        {!isNarrow && catalog}
        <WallCanvas
          state={state}
          measurementUnit={measurementUnit}
          selection={selection}
          draggingSetId={draggingSetId}
          onSelect={handleSelect}
          onMoveUnit={handleMoveUnit}
          onPlaceSet={handlePlaceSet}
          onDragSetEnd={() => setDraggingSetId(null)}
        />
        {!isNarrow && inspector}
      </div>

      {isNarrow && (
        <>
          <Drawer
            opened={catalogOpen}
            onClose={() => setCatalogOpen(false)}
            position="left"
            size="min(340px, 92vw)"
            padding={0}
            keepMounted
            aria-label="Catalog drawer"
            styles={{
              header: { padding: "6px 10px 0" },
              body: { padding: 0, height: "calc(100% - 38px)" },
            }}
          >
            {catalog}
          </Drawer>
          <Drawer
            opened={inspectorOpen}
            onClose={() => setInspectorOpen(false)}
            position="right"
            size="min(340px, 92vw)"
            padding={0}
            keepMounted
            aria-label="Inspector drawer"
            styles={{
              header: { padding: "6px 10px 0" },
              body: { padding: 0, height: "calc(100% - 38px)" },
            }}
          >
            {inspector}
          </Drawer>
        </>
      )}

      {showShoppingModal && (
        <ShoppingListModal
          state={state}
          measurementUnit={measurementUnit}
          onClose={() => setShowShoppingModal(false)}
          onNotify={notify}
        />
      )}

      {customSetModalMode && (
        <CustomSetModal
          initialMode={customSetModalMode}
          onClose={() => setCustomSetModalMode(null)}
          onAddSets={handleAddCustomSets}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        style={{ display: "none" }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImportJsonFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export default App;
