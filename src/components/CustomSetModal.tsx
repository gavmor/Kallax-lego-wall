import { X } from "lucide-react";
import { useState } from "react";
import { LEGO_THEMES, THEME_COLORS } from "../data/legoCatalog.ts";
import { parseLegoCsv } from "../engine/shoppingList.ts";
import type { LegoSet, LegoSilhouette, LegoTheme } from "../types/planner.ts";

interface CustomSetModalProps {
  initialMode: "single" | "csv";
  onClose: () => void;
  onAddSets: (sets: LegoSet[]) => void;
}

const SILHOUETTES: Array<[LegoSilhouette, string]> = [
  ["generic", "Display Model"],
  ["modular", "Building / Modular"],
  ["ship", "Spacecraft"],
  ["car", "Vehicle / Car"],
  ["bonsai", "Plant / Bonsai"],
  ["castle", "Castle / Fantasy"],
  ["tower", "Tall Tower"],
  ["helmet", "Helmet / Bust"],
  ["frame", "Wall Art / Frame"],
  ["diorama", "Diorama"],
  ["figures", "Figures / BrickHeadz"],
];

export function CustomSetModal({ initialMode, onClose, onAddSets }: CustomSetModalProps) {
  const [mode, setMode] = useState<"single" | "csv">(initialMode);
  const [name, setName] = useState("");
  const [setNumber, setSetNumber] = useState("");
  const [theme, setTheme] = useState<LegoTheme>("Icons & Modulars");
  const [silhouette, setSilhouette] = useState<LegoSilhouette>("modular");
  const [width, setWidth] = useState("26");
  const [depth, setDepth] = useState("22");
  const [height, setHeight] = useState("24");
  const [pieces, setPieces] = useState("1200");
  const [preferTop, setPreferTop] = useState(false);

  const [csvText, setCsvText] = useState(
    "Set Number,Name,Parts,Width,Depth,Height\n10305,Lion Knights Castle,4514,44,33,38\n76917,2 Fast 2 Furious Skyline,319,16,7,5",
  );
  const [csvError, setCsvError] = useState("");

  const handleCreateSingle = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const w = Math.max(4, Number.parseFloat(width) || 20);
    const d = Math.max(4, Number.parseFloat(depth) || 18);
    const h = Math.max(4, Number.parseFloat(height) || 18);
    const p = Math.max(1, Number.parseInt(pieces, 10) || 500);
    const color = THEME_COLORS[theme];

    const newSet: LegoSet = {
      id: `custom-${Date.now().toString(36)}`,
      setNumber: setNumber.trim() || "CUSTOM",
      name: trimmed,
      theme,
      pieces: p,
      dims: { width: w, depth: d, height: h },
      primaryColor: color,
      accentColor: "#d9c2a3",
      silhouette,
      preferTop: preferTop || w > 33.5 || h > 33.5,
      canTurnSideways: true,
      notes: "Custom set added to your collection.",
      isCustom: true,
    };

    onAddSets([newSet]);
    onClose();
  };

  const handleImportCsv = () => {
    const parsed = parseLegoCsv(csvText);
    if (parsed.length === 0) {
      setCsvError("Could not find valid rows. Include a header row like: Set Number,Name,Parts");
      return;
    }
    onAddSets(parsed);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-set-title"
      onClick={onClose}
    >
      <div className="modal-card narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="custom-set-title" className="modal-title">
              Add Lego Sets
            </h2>
            <p className="modal-sub">Add your exact builds or paste a Rebrickable CSV export</p>
          </div>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="segmented" style={{ width: "100%" }}>
            <button
              type="button"
              style={{ flex: 1 }}
              className={mode === "single" ? "active" : ""}
              onClick={() => setMode("single")}
            >
              Single Custom Set
            </button>
            <button
              type="button"
              style={{ flex: 1 }}
              className={mode === "csv" ? "active" : ""}
              onClick={() => setMode("csv")}
            >
              Paste CSV / Rebrickable
            </button>
          </div>

          {mode === "single" ? (
            <>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="cs-name">Set Name</label>
                  <input
                    id="cs-name"
                    className="input"
                    placeholder="e.g. Assembly Square"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="field">
                  <label htmlFor="cs-num">Set Number</label>
                  <input
                    id="cs-num"
                    className="input mono"
                    placeholder="e.g. 10255"
                    value={setNumber}
                    onChange={(e) => setSetNumber(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="cs-theme">Theme</label>
                  <select
                    id="cs-theme"
                    className="select"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value as LegoTheme)}
                  >
                    {LEGO_THEMES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="cs-sil">Display Silhouette</label>
                  <select
                    id="cs-sil"
                    className="select"
                    value={silhouette}
                    onChange={(e) => setSilhouette(e.target.value as LegoSilhouette)}
                  >
                    {SILHOUETTES.map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-row" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
                <div className="field">
                  <label htmlFor="cs-w">W (cm)</label>
                  <input
                    id="cs-w"
                    className="input mono"
                    type="number"
                    min={4}
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cs-d">D (cm)</label>
                  <input
                    id="cs-d"
                    className="input mono"
                    type="number"
                    min={4}
                    value={depth}
                    onChange={(e) => setDepth(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cs-h">H (cm)</label>
                  <input
                    id="cs-h"
                    className="input mono"
                    type="number"
                    min={4}
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cs-p">Pieces</label>
                  <input
                    id="cs-p"
                    className="input mono"
                    type="number"
                    min={1}
                    value={pieces}
                    onChange={(e) => setPieces(e.target.value)}
                  />
                </div>
              </div>

              <label className="toggle-row">
                <span>Prefer top of Kallax unit (hero piece)</span>
                <input
                  type="checkbox"
                  checked={preferTop}
                  onChange={(e) => setPreferTop(e.target.checked)}
                />
              </label>
            </>
          ) : (
            <>
              <p className="inspector-subtitle" style={{ margin: 0 }}>
                Paste rows with headers like <code>Set Number,Name,Parts,Width,Depth,Height</code>.
                If physical dimensions are omitted, BrickWall estimates size from piece count.
              </p>
              <textarea
                className="textarea"
                value={csvText}
                onChange={(e) => {
                  setCsvText(e.target.value);
                  setCsvError("");
                }}
              />
              {csvError && (
                <div style={{ color: "var(--status-error)", fontSize: 12 }}>{csvError}</div>
              )}
            </>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          {mode === "single" ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!name.trim()}
              onClick={handleCreateSingle}
            >
              Add to Catalog
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={handleImportCsv}>
              Import Sets
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
