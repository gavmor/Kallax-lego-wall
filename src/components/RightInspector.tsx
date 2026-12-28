import {
  AlertTriangle,
  ArrowUpToLine,
  CheckCircle2,
  Copy,
  Lightbulb,
  RotateCw,
  Trash2,
  X,
} from "lucide-react";
import {
  CUBBY_INSERTS,
  CUBBY_INSERT_LIST,
  KALLAX_FINISH_LIST,
  KALLAX_MODELS,
  getCubbyState,
  getUnitDimensions,
  getUnitGrid,
} from "../data/kallax.ts";
import { findSetById } from "../data/legoCatalog.ts";
import { evaluatePlacedSet, getCubbyAvailableDims } from "../engine/fit.ts";
import { scoreWallLayout } from "../engine/scoring.ts";
import { formatDims, formatLength, formatSignedMargin } from "../engine/units.ts";
import type {
  CubbyInsertType,
  KallaxFinishId,
  MeasurementUnit,
  MountMode,
  PlannerState,
} from "../types/planner.ts";
import { LegoArtwork } from "./LegoArtwork.tsx";
import type { SelectionState } from "./WallCanvas.tsx";

interface RightInspectorProps {
  state: PlannerState;
  measurementUnit: MeasurementUnit;
  selection: SelectionState;
  onSelect: (sel: SelectionState) => void;
  onUpdateUnit: (
    unitId: string,
    patch: Partial<{
      finishId: KallaxFinishId;
      rotated: boolean;
      mountMode: MountMode;
      xCm: number;
      yCm: number;
    }>,
  ) => void;
  onDuplicateUnit: (unitId: string) => void;
  onDeleteUnit: (unitId: string) => void;
  onToggleUnitLeds: (unitId: string, ledOn: boolean) => void;
  onUpdateCubby: (
    unitId: string,
    row: number,
    col: number,
    patch: Partial<{ insert: CubbyInsertType; ledOn: boolean }>,
  ) => void;
  onUpdatePlacedSet: (
    setId: string,
    patch: Partial<{ sideways: boolean; useAltOrientation: boolean; offsetXCm: number }>,
  ) => void;
  onMoveSetToTop: (setId: string) => void;
  onRemovePlacedSet: (setId: string) => void;
}

export function RightInspector({
  state,
  measurementUnit,
  selection,
  onSelect,
  onUpdateUnit,
  onDuplicateUnit,
  onDeleteUnit,
  onToggleUnitLeds,
  onUpdateCubby,
  onUpdatePlacedSet,
  onMoveSetToTop,
  onRemovePlacedSet,
}: RightInspectorProps) {
  const score = scoreWallLayout(state);

  // 1. Placed Set Inspector
  if (selection.kind === "set") {
    const placed = state.placedSets.find((p) => p.setId === selection.setId);
    const set = findSetById(selection.setId, state.customSets);
    if (placed && set) {
      const fit = evaluatePlacedSet(placed, set, state.units, state.wall);
      const unit = state.units.find((u) => u.id === placed.target.unitId);
      const unitDims = unit ? getUnitDimensions(unit) : null;

      return (
        <aside className="sidebar-right" aria-label="Set Inspector">
          <div className="inspector-head">
            <div style={{ minWidth: 0 }}>
              <h2
                className="inspector-title"
                style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
              >
                {set.name}
              </h2>
              <p className="inspector-subtitle">
                #{set.setNumber} · {set.theme} · {set.pieces.toLocaleString()} pcs
              </p>
            </div>
            <button
              type="button"
              className="btn btn-icon btn-sm"
              onClick={() => onSelect({ kind: "none" })}
              aria-label="Close inspector"
            >
              <X size={14} />
            </button>
          </div>

          <div className="sidebar-scroll">
            <div
              style={{
                height: 108,
                background: "#f5f1ea",
                borderRadius: 10,
                border: "1px solid var(--border-hairline)",
                display: "grid",
                placeItems: "center",
                padding: 12,
              }}
            >
              <LegoArtwork
                silhouette={set.silhouette}
                primaryColor={set.primaryColor}
                accentColor={set.accentColor}
                height="84px"
              />
            </div>

            <div className={`fit-banner ${fit.severity}`}>
              <div className="fit-banner-title">
                {fit.severity === "perfect" ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <AlertTriangle size={14} />
                )}
                <span>{fit.label}</span>
              </div>
              <div className="fit-banner-detail">{fit.detail}</div>
              {fit.suggestion && <div className="fit-banner-tip">{fit.suggestion}</div>}
            </div>

            <h3 className="section-label">Clearance margins</h3>
            <div className="clearance-grid">
              <div className="clearance-box">
                <div
                  className={`clearance-val ${
                    fit.clearanceW < 0 ? "neg" : fit.clearanceW < 2 ? "warn" : ""
                  }`}
                >
                  {formatSignedMargin(fit.clearanceW, measurementUnit)}
                </div>
                <div className="clearance-key">Width</div>
              </div>
              <div className="clearance-box">
                <div
                  className={`clearance-val ${
                    fit.clearanceH < 0 ? "neg" : fit.clearanceH < 2 ? "warn" : ""
                  }`}
                >
                  {formatSignedMargin(fit.clearanceH, measurementUnit)}
                </div>
                <div className="clearance-key">
                  {placed.target.kind === "top" ? "Ceiling" : "Height"}
                </div>
              </div>
              <div className="clearance-box">
                <div
                  className={`clearance-val ${
                    fit.clearanceD < 0 ? "neg" : fit.clearanceD < 2 ? "warn" : ""
                  }`}
                >
                  {formatSignedMargin(fit.clearanceD, measurementUnit)}
                </div>
                <div className="clearance-key">Depth</div>
              </div>
            </div>

            <div className="placed-mini-item">
              <span style={{ color: "var(--ink-muted)", fontSize: 11 }}>Set size</span>
              <span className="mono" style={{ fontSize: 11.5, fontWeight: 600 }}>
                {formatDims(fit.effectiveDims, measurementUnit)}
              </span>
            </div>

            {placed.target.kind === "top" && unit && unitDims && (
              <div className="field">
                <label htmlFor="top-offset-slider">
                  Position on unit top{" "}
                  <span className="mono">
                    {formatLength(placed.target.offsetXCm, measurementUnit)}
                  </span>
                </label>
                <input
                  id="top-offset-slider"
                  type="range"
                  min={-12}
                  max={Math.max(0, Math.round(unitDims.widthCm - fit.effectiveDims.width + 12))}
                  step={0.5}
                  value={placed.target.offsetXCm}
                  onChange={(e) => onUpdatePlacedSet(set.id, { offsetXCm: Number(e.target.value) })}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    onUpdatePlacedSet(set.id, {
                      offsetXCm: Number(
                        ((unitDims.widthCm - fit.effectiveDims.width) / 2).toFixed(1),
                      ),
                    })
                  }
                >
                  Center on unit top
                </button>
              </div>
            )}

            {(set.canTurnSideways || set.altDims) && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <h3 className="section-label">Orientation</h3>
                {set.canTurnSideways && (
                  <button
                    type="button"
                    className={`btn btn-sm ${placed.sideways ? "btn-active" : ""}`}
                    onClick={() => onUpdatePlacedSet(set.id, { sideways: !placed.sideways })}
                  >
                    <RotateCw size={13} />
                    <span>
                      {placed.sideways ? "Sideways profile (active)" : "Turn sideways (swap W ↔ D)"}
                    </span>
                  </button>
                )}
                {set.altDims && (
                  <button
                    type="button"
                    className={`btn btn-sm ${placed.useAltOrientation ? "btn-active" : ""}`}
                    onClick={() =>
                      onUpdatePlacedSet(set.id, { useAltOrientation: !placed.useAltOrientation })
                    }
                  >
                    <RotateCw size={13} />
                    <span>
                      {placed.useAltOrientation
                        ? `${set.altLabel ?? "Alternate"} (active)`
                        : `Switch to ${set.altLabel ?? "Alternate"}`}
                    </span>
                  </button>
                )}
              </div>
            )}

            {set.notes && (
              <div className="tip-card">
                <Lightbulb
                  size={14}
                  style={{ flexShrink: 0, marginTop: 2, color: "var(--accent)" }}
                />
                <div className="tip-detail">{set.notes}</div>
              </div>
            )}

            <div className="divider" />

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {placed.target.kind === "cubby" && (
                <button type="button" className="btn btn-sm" onClick={() => onMoveSetToTop(set.id)}>
                  <ArrowUpToLine size={13} />
                  <span>Move to top of Kallax</span>
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => onRemovePlacedSet(set.id)}
              >
                <Trash2 size={13} />
                <span>Return to Lego tray</span>
              </button>
            </div>
          </div>
        </aside>
      );
    }
  }

  // 2. Cubby Inspector
  if (selection.kind === "cubby") {
    const unit = state.units.find((u) => u.id === selection.unitId);
    if (unit) {
      const cubby = getCubbyState(unit, selection.row, selection.col);
      const spec = CUBBY_INSERTS[cubby.insert];
      const availFull = getCubbyAvailableDims(cubby.insert, "full");
      const setsHere = state.placedSets.filter(
        (p) =>
          p.target.kind === "cubby" &&
          p.target.unitId === unit.id &&
          p.target.row === selection.row &&
          p.target.col === selection.col,
      );

      return (
        <aside className="sidebar-right" aria-label="Cubby Inspector">
          <div className="inspector-head">
            <div>
              <h2 className="inspector-title">
                Cubby R{selection.row + 1} · C{selection.col + 1}
              </h2>
              <p className="inspector-subtitle">
                {KALLAX_MODELS[unit.modelId].name} ·{" "}
                {spec.allowsDisplay ? formatDims(availFull, measurementUnit) : "Closed storage"}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-icon btn-sm"
              onClick={() => onSelect({ kind: "unit", unitId: unit.id })}
              aria-label="Back to unit inspector"
            >
              <X size={14} />
            </button>
          </div>

          <div className="sidebar-scroll">
            <h3 className="section-label">IKEA insert / accessory</h3>
            <div className="insert-grid">
              {CUBBY_INSERT_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`insert-btn ${cubby.insert === item.id ? "active" : ""}`}
                  onClick={() =>
                    onUpdateCubby(unit.id, selection.row, selection.col, { insert: item.id })
                  }
                >
                  <div className="insert-btn-name">{item.shortName}</div>
                  <div className="insert-btn-meta">
                    {item.priceEstimateUsd > 0 ? `$${item.priceEstimateUsd}` : "Included"}
                  </div>
                </button>
              ))}
            </div>
            <p className="inspector-subtitle" style={{ margin: 0 }}>
              {spec.description}
            </p>

            <div className="divider" />

            <label className="toggle-row">
              <span style={{ fontWeight: 600 }}>Warm LED strip light</span>
              <input
                type="checkbox"
                checked={cubby.ledOn}
                disabled={!spec.allowsDisplay}
                onChange={(e) =>
                  onUpdateCubby(unit.id, selection.row, selection.col, { ledOn: e.target.checked })
                }
              />
            </label>

            <div className="divider" />

            <h3 className="section-label">Sets in this cubby ({setsHere.length})</h3>
            {setsHere.length === 0 ? (
              <div className="empty-state">
                Drag a Lego set from the left catalog directly into this cubby.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {setsHere.map((p) => {
                  const set = findSetById(p.setId, state.customSets);
                  if (!set) return null;
                  const fit = evaluatePlacedSet(p, set, state.units, state.wall);
                  return (
                    <button
                      key={p.setId}
                      type="button"
                      className="placed-mini-item"
                      style={{ width: "100%", textAlign: "left" }}
                      onClick={() => onSelect({ kind: "set", setId: set.id })}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                        <span className={`fit-dot ${fit.severity}`} />
                        <span className="set-name">{set.name}</span>
                      </div>
                      <span className="mini-pill">{fit.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      );
    }
  }

  // 3. Kallax Unit Inspector
  if (selection.kind === "unit") {
    const unit = state.units.find((u) => u.id === selection.unitId);
    if (unit) {
      const model = KALLAX_MODELS[unit.modelId];
      const dims = getUnitDimensions(unit);
      const { cols, rows } = getUnitGrid(unit);
      const allLedsOn = Array.from({ length: rows }).every((_, r) =>
        Array.from({ length: cols }).every((__, c) => {
          const st = getCubbyState(unit, r, c);
          return !CUBBY_INSERTS[st.insert].allowsDisplay || st.ledOn;
        }),
      );

      return (
        <aside className="sidebar-right" aria-label="Kallax Unit Inspector">
          <div className="inspector-head">
            <div>
              <h2 className="inspector-title">{model.name}</h2>
              <p className="inspector-subtitle">
                {formatLength(dims.widthCm, measurementUnit)} W ×{" "}
                {formatLength(dims.frameHeightCm, measurementUnit)} H ×{" "}
                {formatLength(dims.depthCm, measurementUnit)} D
              </p>
            </div>
            <button
              type="button"
              className="btn btn-icon btn-sm"
              onClick={() => onSelect({ kind: "none" })}
              aria-label="Close inspector"
            >
              <X size={14} />
            </button>
          </div>

          <div className="sidebar-scroll">
            <h3 className="section-label">Finish</h3>
            <div className="swatch-grid">
              {KALLAX_FINISH_LIST.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`swatch-btn ${unit.finishId === f.id ? "active" : ""}`}
                  onClick={() => onUpdateUnit(unit.id, { finishId: f.id })}
                >
                  <span className="swatch-dot" style={{ background: f.frameColor }} />
                  <span>{f.shortName}</span>
                </button>
              ))}
            </div>

            {model.canRotate && (
              <button
                type="button"
                className={`btn btn-sm ${unit.rotated ? "btn-active" : ""}`}
                onClick={() => onUpdateUnit(unit.id, { rotated: !unit.rotated })}
              >
                <RotateCw size={13} />
                <span>{unit.rotated ? "Horizontal orientation" : "Rotate horizontal"}</span>
              </button>
            )}

            <h3 className="section-label">Mounting style</h3>
            <div className="segmented" style={{ width: "100%" }}>
              <button
                type="button"
                style={{ flex: 1 }}
                className={unit.mountMode === "floor" ? "active" : ""}
                onClick={() =>
                  onUpdateUnit(unit.id, {
                    mountMode: "floor",
                    yCm: state.wall.baseboardHeightCm,
                  })
                }
              >
                Floor
              </button>
              <button
                type="button"
                style={{ flex: 1 }}
                disabled={!model.canUseUnderframe}
                className={unit.mountMode === "underframe" ? "active" : ""}
                onClick={() =>
                  onUpdateUnit(unit.id, {
                    mountMode: "underframe",
                    yCm: state.wall.baseboardHeightCm + 18,
                  })
                }
              >
                Legs +18
              </button>
              <button
                type="button"
                style={{ flex: 1 }}
                disabled={!model.canWallMount}
                className={unit.mountMode === "wall-mounted" ? "active" : ""}
                onClick={() => onUpdateUnit(unit.id, { mountMode: "wall-mounted", yCm: 145 })}
              >
                Floating
              </button>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="unit-x">X offset</label>
                <input
                  id="unit-x"
                  className="input mono"
                  type="number"
                  min={0}
                  max={Math.max(0, state.wall.widthCm - dims.widthCm)}
                  value={Math.round(unit.xCm)}
                  onChange={(e) => onUpdateUnit(unit.id, { xCm: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="field">
                <label htmlFor="unit-y">Height</label>
                <input
                  id="unit-y"
                  className="input mono"
                  type="number"
                  disabled={unit.mountMode !== "wall-mounted"}
                  min={20}
                  max={Math.max(20, state.wall.heightCm - dims.frameHeightCm)}
                  value={Math.round(unit.yCm)}
                  onChange={(e) => onUpdateUnit(unit.id, { yCm: Number(e.target.value) || 120 })}
                />
              </div>
            </div>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onToggleUnitLeds(unit.id, !allLedsOn)}
            >
              <Lightbulb size={13} />
              <span>{allLedsOn ? "Turn off unit LEDs" : "Light up display cubbies"}</span>
            </button>

            <div className="tip-card">
              <div className="tip-detail">
                <strong>Spec:</strong> Max {model.maxLoadPerCubbyKg} kg/cubby · {model.maxTopLoadKg}{" "}
                kg top load. {model.recommendedNotes}
              </div>
            </div>

            <div className="divider" />

            <div className="field-row">
              <button type="button" className="btn btn-sm" onClick={() => onDuplicateUnit(unit.id)}>
                <Copy size={13} />
                <span>Duplicate</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => onDeleteUnit(unit.id)}
              >
                <Trash2 size={13} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </aside>
      );
    }
  }

  // 4. Default Overview: Aesthetic & Fit Coach
  const circumference = 2 * Math.PI * 29;
  const strokeDashoffset = circumference - (score.total / 100) * circumference;
  const ringColor = score.total >= 80 ? "#346c4c" : score.total >= 60 ? "#b8821d" : "#b85838";

  return (
    <aside className="sidebar-right" aria-label="Wall Score and Guidance">
      <div className="inspector-head">
        <div>
          <h2 className="inspector-title">Display Health</h2>
          <p className="inspector-subtitle">Live fit &amp; aesthetic balance</p>
        </div>
      </div>

      <div className="sidebar-scroll">
        <div className="score-hero">
          <div className="score-ring-wrap">
            <svg viewBox="0 0 68 68" width="68" height="68" aria-hidden="true">
              <circle cx="34" cy="34" r="29" fill="none" stroke="#e8e1d7" strokeWidth="6" />
              <circle
                cx="34"
                cy="34"
                r="29"
                fill="none"
                stroke={ringColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 34 34)"
                style={{ transition: "stroke-dashoffset 320ms ease" }}
              />
            </svg>
            <div className="score-ring-text">
              <span className="score-num">{score.total}</span>
              <span className="score-of">/ 100</span>
            </div>
          </div>
          <div>
            <div className="score-grade">{score.grade}</div>
            <div className="score-caption">
              {state.units.length} unit{state.units.length === 1 ? "" : "s"} ·{" "}
              {state.placedSets.length} set{state.placedSets.length === 1 ? "" : "s"} displayed
            </div>
          </div>
        </div>

        <div className="metric-list">
          {score.metrics.map((m) => {
            const pct = m.max > 0 ? Math.round((m.score / m.max) * 100) : 0;
            return (
              <div key={m.id} className="metric-item">
                <div className="metric-head">
                  <span>{m.label}</span>
                  <span className="mono">
                    {m.score}/{m.max}
                  </span>
                </div>
                <div className="metric-bar">
                  <div
                    className={`metric-fill ${pct < 65 ? "warn" : ""}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="metric-sub">{m.summary}</div>
              </div>
            );
          })}
        </div>

        <div className="divider" />

        <h3 className="section-label">Design notes</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {score.tips.map((tip) => (
            <div
              key={tip.id}
              className={`tip-card ${
                tip.tone === "warn" ? "warn" : tip.tone === "positive" ? "positive" : ""
              }`}
            >
              <div>
                <div className="tip-title">{tip.title}</div>
                <div className="tip-detail">{tip.detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="divider" />

        <p className="inspector-subtitle" style={{ margin: 0 }}>
          Click any <strong>Kallax frame</strong> to edit finish or mounting, any{" "}
          <strong>cubby</strong> to add glass doors/dividers/LEDs, or any <strong>Lego set</strong>{" "}
          to inspect clearances.
        </p>
      </div>
    </aside>
  );
}
