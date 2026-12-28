import { Check, Copy, Download, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { buildShoppingList, exportShoppingListMarkdown } from "../engine/shoppingList.ts";
import { formatLength } from "../engine/units.ts";
import type { MeasurementUnit, PlannerState } from "../types/planner.ts";

interface ShoppingListModalProps {
  state: PlannerState;
  measurementUnit: MeasurementUnit;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function ShoppingListModal({
  state,
  measurementUnit,
  onClose,
  onNotify,
}: ShoppingListModalProps) {
  const [copied, setCopied] = useState(false);
  const summary = buildShoppingList(state);

  const handleCopyMarkdown = async () => {
    const md = exportShoppingListMarkdown(state);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      onNotify("Copied shopping list as Markdown");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify("Clipboard unavailable — use Download Markdown");
    }
  };

  const handleDownloadMd = () => {
    const md = exportShoppingListMarkdown(state);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${state.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-shopping-list.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify("Downloaded Markdown build sheet");
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="shop-title" className="modal-title">
              IKEA Shopping &amp; Build Sheet
            </h2>
            <p className="modal-sub">
              {state.name} · {formatLength(state.wall.widthCm, measurementUnit)} ×{" "}
              {formatLength(state.wall.heightCm, measurementUnit)} wall
            </p>
          </div>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="summary-strip">
            <div className="summary-stat">
              <div className="summary-stat-val">${summary.totalEstimateUsd.toFixed(0)}</div>
              <div className="summary-stat-label">Est. IKEA &amp; LED subtotal (USD)</div>
            </div>
            <div className="summary-stat">
              <div className="summary-stat-val">{state.units.length}</div>
              <div className="summary-stat-label">Kallax units</div>
            </div>
            <div className="summary-stat">
              <div className="summary-stat-val">{summary.placements.length}</div>
              <div className="summary-stat-label">Mapped Lego sets</div>
            </div>
          </div>

          <div>
            <h3 className="section-label" style={{ marginBottom: 8 }}>
              Shopping List
            </h3>
            <div className="table-wrap">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th style={{ width: 52 }}>Qty</th>
                    <th>Item</th>
                    <th style={{ width: 120 }}>Category</th>
                    <th style={{ width: 92, textAlign: "right" }}>Est. Price</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.items.map((item) => (
                    <tr key={item.id}>
                      <td className="mono" style={{ fontWeight: 700 }}>
                        {item.quantity}×
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>{item.detail}</div>
                      </td>
                      <td style={{ color: "var(--ink-secondary)" }}>{item.category}</td>
                      <td className="mono" style={{ textAlign: "right" }}>
                        {item.totalPriceUsd > 0 ? `$${item.totalPriceUsd.toFixed(2)}` : "Included"}
                      </td>
                    </tr>
                  ))}
                  {summary.items.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                        Add a Kallax unit to generate a shopping list.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="tip-card warn">
            <ShieldAlert
              size={16}
              style={{ flexShrink: 0, marginTop: 1, color: "var(--status-overhang)" }}
            />
            <div>
              <div className="tip-title">Wall Anchoring &amp; Safety Checklist</div>
              <div className="tip-detail">
                Anchor all tall and floating units with at least{" "}
                <strong>{summary.anchorBracketsNeeded} bracket points</strong>. Locate wall studs
                (typically 40.6 cm / 16" OC) or use rated snap-toggle drywall anchors. Note: IKEA
                price estimates are approximate and vary by region.
              </div>
            </div>
          </div>

          <div>
            <h3 className="section-label" style={{ marginBottom: 8 }}>
              Placement Checklist
            </h3>
            <div className="table-wrap">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th style={{ width: 76 }}>Set #</th>
                    <th>Set</th>
                    <th>Assigned Location</th>
                    <th style={{ width: 108 }}>Fit</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.placements.map((p) => (
                    <tr key={p.setId}>
                      <td className="mono" style={{ color: "var(--ink-muted)" }}>
                        {p.setNumber}
                      </td>
                      <td style={{ fontWeight: 600 }}>{p.setName}</td>
                      <td style={{ color: "var(--ink-secondary)" }}>{p.location}</td>
                      <td>
                        <span
                          className={`mini-pill ${
                            p.severity === "perfect"
                              ? "placed"
                              : p.severity === "too-large" || p.severity === "blocked"
                                ? "err"
                                : "warn"
                          }`}
                        >
                          {p.fitLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {summary.placements.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                        No Lego sets placed on the wall yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn" onClick={handleCopyMarkdown}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? "Copied!" : "Copy Markdown"}</span>
          </button>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-primary" onClick={handleDownloadMd}>
              <Download size={14} />
              <span>Download Build Sheet</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
