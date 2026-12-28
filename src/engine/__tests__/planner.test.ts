import { describe, expect, it } from "vitest";
import { computeSpanCm, getUnitDimensions } from "../../data/kallax.ts";
import { PRESEEDED_LEGO_SETS } from "../../data/legoCatalog.ts";
import { PRESET_LAYOUTS } from "../../data/presets.ts";
import { autoArrangeSets } from "../autoLayout.ts";
import { evaluateSetInCubby, evaluateSetOnTop } from "../fit.ts";
import { scoreWallLayout } from "../scoring.ts";
import { buildShoppingList, parseLegoCsv } from "../shoppingList.ts";

describe("Kallax geometry", () => {
  it("matches official IKEA outer dimensions closely", () => {
    expect(computeSpanCm(1)).toBeCloseTo(41.9, 1);
    expect(computeSpanCm(2)).toBeCloseTo(76.8, 1);
    expect(computeSpanCm(3)).toBeCloseTo(111.7, 1);
    expect(computeSpanCm(4)).toBeCloseTo(146.6, 1);
    expect(computeSpanCm(5)).toBeCloseTo(181.5, 1);
  });

  it("swaps width and height when rotated and adds underframe height", () => {
    const vertical = getUnitDimensions({ modelId: "2x4", rotated: false, mountMode: "floor" });
    const horiz = getUnitDimensions({ modelId: "2x4", rotated: true, mountMode: "underframe" });
    expect(horiz.widthCm).toBe(vertical.frameHeightCm);
    expect(horiz.frameHeightCm).toBe(vertical.widthCm);
    expect(horiz.legHeightCm).toBe(18);
  });
});

describe("Fit engine", () => {
  const unit = PRESET_LAYOUTS[0].state.units[0]; // u-left
  const wall = PRESET_LAYOUTS[0].state.wall;

  it("detects clean fit for Bonsai Tree inside open cubby", () => {
    const bonsai = PRESEEDED_LEGO_SETS.find((s) => s.id === "bonsai-10281")!;
    const res = evaluateSetInCubby(bonsai, unit, 0, 1, "full");
    expect(res.severity).toBe("perfect");
    expect(res.fits).toBe(true);
  });

  it("detects too-large for Titanic inside cubby", () => {
    const titanic = PRESEEDED_LEGO_SETS.find((s) => s.id === "titanic-10294")!;
    const res = evaluateSetInCubby(titanic, unit, 0, 1, "full");
    expect(res.severity).toBe("too-large");
    expect(res.fits).toBe(false);
  });

  it("detects glass-shelf half-tier height limit", () => {
    const boutique = PRESEEDED_LEGO_SETS.find((s) => s.id === "boutique-hotel-10297")!;
    // u-left row 1 col 0 is glass-shelf
    const res = evaluateSetInCubby(boutique, unit, 1, 0, "top");
    expect(res.severity).toBe("too-large");
  });

  it("marks drawers cubby as blocked", () => {
    const r2d2 = PRESEEDED_LEGO_SETS.find((s) => s.id === "r2d2-75379")!;
    // u-left row 3 col 0 is drawers
    const res = evaluateSetInCubby(r2d2, unit, 3, 0, "full");
    expect(res.severity).toBe("blocked");
  });

  it("checks top-shelf depth overhang for Millennium Falcon", () => {
    const falcon = PRESEEDED_LEGO_SETS.find((s) => s.id === "falcon-ucs-75192")!;
    const centerUnit = PRESET_LAYOUTS[0].state.units[1];
    const res = evaluateSetOnTop(falcon, centerUnit, wall, 31);
    expect(res.severity).toBe("overhang");
  });
});

describe("Presets, scoring, auto-layout, and CSV", () => {
  it("scores the default Balanced Gallery Wall highly", () => {
    const score = scoreWallLayout(PRESET_LAYOUTS[0].state);
    expect(score.total).toBeGreaterThanOrEqual(85);
    expect(score.fitCounts.tooLarge).toBe(0);
  });

  it("scores all built-in presets with zero red errors", () => {
    for (const preset of PRESET_LAYOUTS) {
      const score = scoreWallLayout(preset.state);
      expect(score.fitCounts.tooLarge).toBe(0);
    }
  });

  it("auto-arranges a mixed set list without dropping any sets", () => {
    const state = PRESET_LAYOUTS[0].state;
    const ids = [
      "titanic-10294",
      "bonsai-10281",
      "vader-helmet-75304",
      "trench-run-75329",
      "r2d2-75379",
      "aframe-cabin-21338",
    ];
    const arranged = autoArrangeSets(state, ids);
    expect(arranged).toHaveLength(ids.length);
  });

  it("builds a complete shopping list and parses CSV rows", () => {
    const summary = buildShoppingList(PRESET_LAYOUTS[0].state);
    expect(summary.totalEstimateUsd).toBeGreaterThan(200);
    expect(summary.anchorBracketsNeeded).toBeGreaterThan(0);

    const parsed = parseLegoCsv(
      "Set Number,Name,Parts,Width,Depth,Height\n10305,Lion Knights Castle,4514,44,33,38",
    );
    expect(parsed).toHaveLength(1);
    expect(parsed[0].dims.width).toBe(44);
    expect(parsed[0].preferTop).toBe(true);
  });
});
