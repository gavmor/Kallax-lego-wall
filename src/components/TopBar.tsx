import {
  Download,
  LayoutGrid,
  Moon,
  Redo2,
  ShoppingBag,
  Sparkles,
  Sun,
  Undo2,
  Upload,
} from "lucide-react";
import { PRESET_LAYOUTS } from "../data/presets.ts";
import type { MeasurementUnit } from "../types/planner.ts";

interface TopBarProps {
  activePresetId: string | null;
  measurementUnit: MeasurementUnit;
  nightPreview: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onSelectPreset: (presetId: string) => void;
  onToggleUnit: (unit: MeasurementUnit) => void;
  onToggleNight: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onAutoArrange: () => void;
  onOpenShopping: () => void;
  onExportJson: () => void;
  onImportJson: () => void;
}

export function TopBar({
  activePresetId,
  measurementUnit,
  nightPreview,
  canUndo,
  canRedo,
  onSelectPreset,
  onToggleUnit,
  onToggleNight,
  onUndo,
  onRedo,
  onAutoArrange,
  onOpenShopping,
  onExportJson,
  onImportJson,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <LayoutGrid size={16} strokeWidth={2.2} />
          </div>
          <div className="brand-text">
            <span className="brand-name">BrickWall</span>
            <span className="brand-sub">Kallax × Lego Studio</span>
          </div>
        </div>

        <label className="preset-select-wrap" htmlFor="preset-select">
          <span className="preset-label hide-sm">Preset</span>
          <select
            id="preset-select"
            className="preset-select"
            value={activePresetId ?? "custom"}
            onChange={(e) => {
              if (e.target.value !== "custom") onSelectPreset(e.target.value);
            }}
          >
            {PRESET_LAYOUTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
            {!activePresetId && <option value="custom">Custom Layout</option>}
          </select>
        </label>
      </div>

      <div className="topbar-center">
        <button
          id="btn-undo"
          className="btn btn-icon"
          title="Undo (Ctrl+Z)"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
        >
          <Undo2 size={15} />
        </button>
        <button
          id="btn-redo"
          className="btn btn-icon"
          title="Redo (Ctrl+Shift+Z)"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
        >
          <Redo2 size={15} />
        </button>

        <div className="segmented" role="group" aria-label="Measurement units">
          <button
            id="unit-cm"
            type="button"
            className={measurementUnit === "cm" ? "active" : ""}
            onClick={() => onToggleUnit("cm")}
          >
            cm
          </button>
          <button
            id="unit-in"
            type="button"
            className={measurementUnit === "in" ? "active" : ""}
            onClick={() => onToggleUnit("in")}
          >
            in
          </button>
        </div>

        <button
          id="btn-night-preview"
          type="button"
          className={`btn ${nightPreview ? "btn-night-active" : ""}`}
          onClick={onToggleNight}
          title="Preview warm LED shelf lighting at dusk"
          aria-label={nightPreview ? "Daylight" : "Night LED preview"}
          aria-pressed={nightPreview}
        >
          {nightPreview ? <Sun size={14} /> : <Moon size={14} />}
          <span className="hide-sm">{nightPreview ? "Daylight" : "Night LED"}</span>
        </button>
      </div>

      <div className="topbar-right">
        <button
          id="btn-auto-arrange"
          type="button"
          className="btn"
          onClick={onAutoArrange}
          title="Smartly arrange sets across your Kallax cubbies and top shelves"
          aria-label="Auto-arrange sets"
        >
          <Sparkles size={14} />
          <span className="hide-sm">Auto-Arrange</span>
        </button>
        <button
          id="btn-import-json"
          type="button"
          className="btn btn-icon"
          onClick={onImportJson}
          title="Import plan JSON"
          aria-label="Import plan JSON"
        >
          <Upload size={14} />
        </button>
        <button
          id="btn-export-json"
          type="button"
          className="btn btn-icon"
          onClick={onExportJson}
          title="Export plan JSON"
          aria-label="Export plan JSON"
        >
          <Download size={14} />
        </button>
        <button
          id="btn-shopping-list"
          type="button"
          className="btn btn-primary"
          onClick={onOpenShopping}
        >
          <ShoppingBag size={14} />
          <span>Shopping List</span>
        </button>
      </div>
    </header>
  );
}
