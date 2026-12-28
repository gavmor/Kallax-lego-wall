import { Box, FileSpreadsheet, Layers, PaintBucket, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { KALLAX_FINISHES, KALLAX_FINISH_LIST, KALLAX_MODEL_LIST } from "../data/kallax.ts";
import { LEGO_THEMES, getAllSets } from "../data/legoCatalog.ts";
import { WALL_PAINT_LIST } from "../data/presets.ts";
import { evaluatePlacedSet } from "../engine/fit.ts";
import { formatDims, formatLength } from "../engine/units.ts";
import type {
  KallaxFinishId,
  KallaxModelId,
  LedWarmth,
  LegoTheme,
  MeasurementUnit,
  PlannerState,
  WallConfig,
} from "../types/planner.ts";
import { LegoArtwork } from "./LegoArtwork.tsx";
import type { SelectionState } from "./WallCanvas.tsx";

interface LeftSidebarProps {
  state: PlannerState;
  measurementUnit: MeasurementUnit;
  selection: SelectionState;
  onSelect: (sel: SelectionState) => void;
  onAddUnit: (modelId: KallaxModelId) => void;
  onChangePreferredFinish: (finishId: KallaxFinishId) => void;
  onUpdateWall: (patch: Partial<WallConfig>) => void;
  onOpenCustomSet: (mode: "single" | "csv") => void;
  onQuickPlaceSet: (setId: string) => void;
  onDragSetStart: (setId: string) => void;
  onDragSetEnd: () => void;
}

type LeftTab = "sets" | "kallax" | "wall";

export function LeftSidebar({
  state,
  measurementUnit,
  selection,
  onSelect,
  onAddUnit,
  onChangePreferredFinish,
  onUpdateWall,
  onOpenCustomSet,
  onQuickPlaceSet,
  onDragSetStart,
  onDragSetEnd,
}: LeftSidebarProps) {
  const [tab, setTab] = useState<LeftTab>("sets");
  const [query, setQuery] = useState("");
  const [themeFilter, setThemeFilter] = useState<LegoTheme | "ALL">("ALL");
  const [placementFilter, setPlacementFilter] = useState<"all" | "unplaced" | "placed">("all");

  const allSets = useMemo(() => getAllSets(state.customSets), [state.customSets]);
  const placedMap = useMemo(
    () => new Map(state.placedSets.map((p) => [p.setId, p])),
    [state.placedSets],
  );

  const filteredSets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSets.filter((set) => {
      if (themeFilter !== "ALL" && set.theme !== themeFilter) return false;
      const isPlaced = placedMap.has(set.id);
      if (placementFilter === "unplaced" && isPlaced) return false;
      if (placementFilter === "placed" && !isPlaced) return false;
      if (!q) return true;
      return (
        set.name.toLowerCase().includes(q) ||
        set.setNumber.toLowerCase().includes(q) ||
        set.theme.toLowerCase().includes(q)
      );
    });
  }, [allSets, themeFilter, placementFilter, query, placedMap]);

  return (
    <aside className="sidebar-left" aria-label="Catalog and Wall Setup">
      <nav className="sidebar-tabs" aria-label="Catalog tabs">
        <button
          id="tab-sets"
          type="button"
          className={`sidebar-tab ${tab === "sets" ? "active" : ""}`}
          onClick={() => setTab("sets")}
        >
          <Box size={13} />
          <span>Lego ({allSets.length})</span>
        </button>
        <button
          id="tab-kallax"
          type="button"
          className={`sidebar-tab ${tab === "kallax" ? "active" : ""}`}
          onClick={() => setTab("kallax")}
        >
          <Layers size={13} />
          <span>Kallax</span>
        </button>
        <button
          id="tab-wall"
          type="button"
          className={`sidebar-tab ${tab === "wall" ? "active" : ""}`}
          onClick={() => setTab("wall")}
        >
          <PaintBucket size={13} />
          <span>Wall</span>
        </button>
      </nav>

      {tab === "sets" && (
        <div className="sidebar-scroll">
          <div className="sidebar-header-row">
            <h2 className="section-label">Drag onto wall</h2>
            <div style={{ display: "flex", gap: 4 }}>
              <button
                id="btn-import-csv"
                type="button"
                className="btn btn-sm"
                onClick={() => onOpenCustomSet("csv")}
                title="Import Rebrickable CSV"
              >
                <FileSpreadsheet size={12} />
                <span>CSV</span>
              </button>
              <button
                id="btn-add-custom-set"
                type="button"
                className="btn btn-sm btn-accent"
                onClick={() => onOpenCustomSet("single")}
              >
                <Plus size={12} />
                <span>Custom</span>
              </button>
            </div>
          </div>

          <div className="search-box">
            <Search size={13} />
            <input
              id="set-search"
              className="search-input"
              placeholder="Search set, # or theme..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="filter-row">
            <select
              className="select"
              aria-label="Filter by theme"
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value as LegoTheme | "ALL")}
            >
              <option value="ALL">All themes</option>
              {LEGO_THEMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              className="select"
              aria-label="Filter by placement status"
              value={placementFilter}
              onChange={(e) => setPlacementFilter(e.target.value as "all" | "unplaced" | "placed")}
              style={{ maxWidth: 108 }}
            >
              <option value="all">All</option>
              <option value="unplaced">Tray ({allSets.length - state.placedSets.length})</option>
              <option value="placed">On wall ({state.placedSets.length})</option>
            </select>
          </div>

          <div className="set-list">
            {filteredSets.map((set) => {
              const placed = placedMap.get(set.id);
              const fit = placed ? evaluatePlacedSet(placed, set, state.units, state.wall) : null;
              const isSelected = selection.kind === "set" && selection.setId === set.id;

              return (
                <div
                  key={set.id}
                  className={`set-card ${placed ? "is-placed" : ""} ${isSelected ? "is-selected" : ""}`}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/lego-set-id", set.id);
                    e.dataTransfer.effectAllowed = "move";
                    onDragSetStart(set.id);
                  }}
                  onDragEnd={() => onDragSetEnd()}
                  onClick={() => {
                    if (placed) {
                      onSelect({ kind: "set", setId: set.id });
                    } else {
                      onQuickPlaceSet(set.id);
                    }
                  }}
                  title={
                    placed
                      ? "Click to inspect on wall or drag to move"
                      : "Click to quick-place or drag onto a specific cubby / top"
                  }
                >
                  <div className="set-thumb">
                    <LegoArtwork
                      silhouette={set.silhouette}
                      primaryColor={set.primaryColor}
                      accentColor={set.accentColor}
                    />
                  </div>
                  <div className="set-info">
                    <div className="set-title-row">
                      <span className="set-name">{set.name}</span>
                      {fit ? (
                        <span
                          className={`mini-pill ${
                            fit.severity === "perfect"
                              ? "placed"
                              : fit.severity === "too-large" || fit.severity === "blocked"
                                ? "err"
                                : "warn"
                          }`}
                        >
                          {fit.severity === "perfect" ? "Placed" : fit.label}
                        </span>
                      ) : set.preferTop ? (
                        <span className="mini-pill top">Top</span>
                      ) : null}
                    </div>
                    <span className="set-meta">
                      #{set.setNumber} · {formatDims(set.dims, measurementUnit)}
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredSets.length === 0 && (
              <div className="empty-state">No sets match your filter.</div>
            )}
          </div>
        </div>
      )}

      {tab === "kallax" && (
        <div className="sidebar-scroll">
          <div>
            <h2 className="section-label" style={{ marginBottom: 6 }}>
              Default finish for new units
            </h2>
            <div className="swatch-grid">
              {KALLAX_FINISH_LIST.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`swatch-btn ${state.preferredFinish === f.id ? "active" : ""}`}
                  onClick={() => onChangePreferredFinish(f.id)}
                >
                  <span className="swatch-dot" style={{ background: f.frameColor }} />
                  <span>{f.shortName}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="divider" />

          <h2 className="section-label">Click to add unit to wall</h2>
          <div className="unit-grid">
            {KALLAX_MODEL_LIST.map((model) => {
              const finish = KALLAX_FINISHES[state.preferredFinish];
              const cell = 7;
              const gap = 1.5;
              const frame = 3;
              const pw = model.cols * cell + (model.cols - 1) * gap + frame * 2;
              const ph = model.rows * cell + (model.rows - 1) * gap + frame * 2;

              return (
                <button
                  key={model.id}
                  id={`add-unit-${model.id}`}
                  type="button"
                  className="unit-card"
                  onClick={() => onAddUnit(model.id)}
                >
                  <div className="unit-card-preview">
                    <svg
                      viewBox={`0 0 ${pw} ${ph}`}
                      style={{ maxWidth: "100%", maxHeight: "100%" }}
                      aria-hidden="true"
                    >
                      <rect
                        x="0"
                        y="0"
                        width={pw}
                        height={ph}
                        rx="1.5"
                        fill={finish.frameColor}
                        stroke={finish.frameEdge}
                        strokeWidth="1"
                      />
                      {Array.from({ length: model.rows }).map((_, r) =>
                        Array.from({ length: model.cols }).map((__, c) => (
                          <rect
                            key={`${r}-${c}`}
                            x={frame + c * (cell + gap)}
                            y={frame + r * (cell + gap)}
                            width={cell}
                            height={cell}
                            fill="#eae4da"
                            opacity="0.92"
                          />
                        )),
                      )}
                    </svg>
                  </div>
                  <div>
                    <div className="unit-card-title">{model.name}</div>
                    <div className="unit-card-sub">
                      {model.articleHint} · ${model.priceEstimateUsd}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="tip-card" style={{ marginTop: 4 }}>
            <div>
              <div className="tip-title">Real Kallax Inner Dimensions</div>
              <div className="tip-detail">
                Every cubby is modeled at <strong>33.5 × 33.5 × 39 cm</strong> (13⅛" × 13⅛" × 15⅜")
                with 4.2 cm outer frames and 1.4 cm inner dividers.
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "wall" && (
        <div className="sidebar-scroll">
          <h2 className="section-label">Wall dimensions</h2>
          <div className="field-row">
            <div className="field">
              <label htmlFor="wall-width">
                Width{" "}
                <span className="mono">{formatLength(state.wall.widthCm, measurementUnit)}</span>
              </label>
              <input
                id="wall-width"
                className="input mono"
                type="number"
                min={120}
                max={700}
                step={5}
                value={state.wall.widthCm}
                onChange={(e) =>
                  onUpdateWall({
                    widthCm: Math.max(120, Math.min(700, Number(e.target.value) || 300)),
                  })
                }
              />
            </div>
            <div className="field">
              <label htmlFor="wall-height">
                Height{" "}
                <span className="mono">{formatLength(state.wall.heightCm, measurementUnit)}</span>
              </label>
              <input
                id="wall-height"
                className="input mono"
                type="number"
                min={180}
                max={400}
                step={5}
                value={state.wall.heightCm}
                onChange={(e) =>
                  onUpdateWall({
                    heightCm: Math.max(180, Math.min(400, Number(e.target.value) || 245)),
                  })
                }
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="wall-baseboard">
              Baseboard height{" "}
              <span className="mono">
                {formatLength(state.wall.baseboardHeightCm, measurementUnit)}
              </span>
            </label>
            <input
              id="wall-baseboard"
              type="range"
              min={0}
              max={24}
              step={1}
              value={state.wall.baseboardHeightCm}
              onChange={(e) => onUpdateWall({ baseboardHeightCm: Number(e.target.value) })}
            />
          </div>

          <div className="divider" />

          <h2 className="section-label">Wall paint tone</h2>
          <div className="swatch-grid">
            {WALL_PAINT_LIST.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`swatch-btn ${state.wall.paintId === p.id ? "active" : ""}`}
                onClick={() => onUpdateWall({ paintId: p.id })}
              >
                <span className="swatch-dot" style={{ background: p.surface }} />
                <span>{p.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>

          <div className="divider" />

          <h2 className="section-label">LED strip temperature</h2>
          <div className="segmented" style={{ width: "100%" }}>
            {(
              [
                ["warm", "2700K Warm"],
                ["soft-amber", "2200K Amber"],
                ["neutral", "4000K Crisp"],
              ] as Array<[LedWarmth, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                style={{ flex: 1 }}
                className={state.wall.ledWarmth === id ? "active" : ""}
                onClick={() => onUpdateWall({ ledWarmth: id })}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="divider" />

          <h2 className="section-label">Canvas guides</h2>
          <label className="toggle-row">
            <span>Show dimensions</span>
            <input
              type="checkbox"
              checked={state.wall.showDimensions}
              onChange={(e) => onUpdateWall({ showDimensions: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>Center symmetry line</span>
            <input
              type="checkbox"
              checked={state.wall.showCenterGuide}
              onChange={(e) => onUpdateWall({ showCenterGuide: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>Night LED lighting preview</span>
            <input
              type="checkbox"
              checked={state.wall.nightPreview}
              onChange={(e) => onUpdateWall({ nightPreview: e.target.checked })}
            />
          </label>
        </div>
      )}
    </aside>
  );
}
