import {
  CUBBY_INSERTS,
  KALLAX_CONSTANTS,
  getCubbyState,
  getUnitDimensions,
  getUnitTopYCm,
} from "../data/kallax.ts";
import type {
  CubbyInsertType,
  DimensionsCm,
  FitResult,
  KallaxUnitInstance,
  LegoSet,
  PlacedSet,
  WallConfig,
} from "../types/planner.ts";

export function getEffectiveSetDims(
  set: LegoSet,
  options?: { sideways?: boolean; useAltOrientation?: boolean },
): DimensionsCm {
  const base = options?.useAltOrientation && set.altDims ? set.altDims : set.dims;
  if (options?.sideways) {
    return {
      width: base.depth,
      depth: base.width,
      height: base.height,
    };
  }
  return { ...base };
}

export function getCubbyAvailableDims(
  insert: CubbyInsertType,
  tier: "full" | "bottom" | "top",
): DimensionsCm {
  const spec = CUBBY_INSERTS[insert];
  const width = Number((KALLAX_CONSTANTS.CUBBY_INNER_W - spec.widthReductionCm).toFixed(1));
  const depth = Number((KALLAX_CONSTANTS.CUBBY_INNER_D - spec.depthReductionCm).toFixed(1));

  if (spec.splitsHorizontally) {
    const halfH = (KALLAX_CONSTANTS.CUBBY_INNER_H - KALLAX_CONSTANTS.GLASS_SHELF_THICKNESS) / 2;
    return {
      width,
      depth,
      height: Number(halfH.toFixed(1)),
    };
  }

  const _tier = tier;
  void _tier;
  return {
    width,
    depth,
    height: Number((KALLAX_CONSTANTS.CUBBY_INNER_H - spec.heightReductionCm).toFixed(1)),
  };
}

export function evaluateSetInCubby(
  set: LegoSet,
  unit: KallaxUnitInstance,
  row: number,
  col: number,
  tier: "full" | "bottom" | "top",
  options?: { sideways?: boolean; useAltOrientation?: boolean },
): FitResult {
  const cubby = getCubbyState(unit, row, col);
  const spec = CUBBY_INSERTS[cubby.insert];
  const effectiveDims = getEffectiveSetDims(set, options);
  const availableDims = getCubbyAvailableDims(cubby.insert, tier);

  const clearanceW = Number((availableDims.width - effectiveDims.width).toFixed(1));
  const clearanceH = Number((availableDims.height - effectiveDims.height).toFixed(1));
  const clearanceD = Number((availableDims.depth - effectiveDims.depth).toFixed(1));

  if (!spec.allowsDisplay) {
    return {
      severity: "blocked",
      fits: false,
      effectiveDims,
      availableDims,
      clearanceW,
      clearanceH,
      clearanceD,
      label: "Storage insert",
      detail: `This cubby has a ${spec.name.toLowerCase()} installed.`,
      suggestion: "Switch cubby insert to Open, Glass Door, or 2-Tier Glass Shelf.",
    };
  }

  if (clearanceW < 0 || clearanceH < 0) {
    const tooWide = clearanceW < 0;
    const tooTall = clearanceH < 0;
    const reason =
      tooWide && tooTall
        ? `Exceeds opening by ${Math.abs(clearanceW).toFixed(1)} cm W and ${Math.abs(
            clearanceH,
          ).toFixed(1)} cm H.`
        : tooWide
          ? `Too wide by ${Math.abs(clearanceW).toFixed(1)} cm.`
          : `Too tall by ${Math.abs(clearanceH).toFixed(1)} cm.`;

    let suggestion = "Place on top of a Kallax unit instead.";
    if (cubby.insert === "glass-shelf") {
      suggestion = "Remove the glass shelf divider for full 33.5 cm height, or place on top.";
    } else if (cubby.insert === "riser") {
      suggestion = "Remove the acrylic riser for full 33.5 cm height.";
    } else if (cubby.insert === "glass-door" && clearanceW >= -1.7 && clearanceH >= -1.7) {
      suggestion = "Switch from Glass Door to Open cubby—it will fit cleanly!";
    } else if (set.canTurnSideways && !options?.sideways) {
      const alt = getEffectiveSetDims(set, { ...options, sideways: true });
      if (alt.width <= availableDims.width && alt.height <= availableDims.height) {
        suggestion = "Turn set sideways in the inspector to fit this cubby.";
      }
    }

    return {
      severity: "too-large",
      fits: false,
      effectiveDims,
      availableDims,
      clearanceW,
      clearanceH,
      clearanceD,
      label: "Too large",
      detail: reason,
      suggestion,
    };
  }

  if (clearanceD < 0) {
    const overhang = Math.abs(clearanceD).toFixed(1);
    return {
      severity: "overhang",
      fits: true,
      effectiveDims,
      availableDims,
      clearanceW,
      clearanceH,
      clearanceD,
      label: `Overhangs ${overhang} cm`,
      detail:
        cubby.insert === "glass-door"
          ? `Too deep for a glass door by ${overhang} cm (door won't close).`
          : `Fits width/height, but projects ${overhang} cm past the front edge.`,
      suggestion:
        cubby.insert === "glass-door"
          ? "Remove the glass door or place this set on top of a unit."
          : "Fine for an angled shelf display—or place on top of a unit for safety.",
    };
  }

  const tightMargin =
    clearanceW < KALLAX_CONSTANTS.BREATHING_MARGIN_CM ||
    clearanceH < KALLAX_CONSTANTS.BREATHING_MARGIN_CM;

  if (tightMargin) {
    const minDim = Math.min(clearanceW, clearanceH);
    return {
      severity: "tight",
      fits: true,
      effectiveDims,
      availableDims,
      clearanceW,
      clearanceH,
      clearanceD,
      label: "Tight fit",
      detail: `Fits inside, with only ${minDim.toFixed(1)} cm clearance on the narrowest side.`,
      suggestion:
        cubby.insert === "glass-door"
          ? "Consider an Open cubby for easier dusting and breathing room."
          : "Safe to display—slide in carefully from the front.",
    };
  }

  return {
    severity: "perfect",
    fits: true,
    effectiveDims,
    availableDims,
    clearanceW,
    clearanceH,
    clearanceD,
    label: "Clean fit",
    detail: `${clearanceW.toFixed(1)} cm side · ${clearanceH.toFixed(1)} cm top · ${clearanceD.toFixed(
      1,
    )} cm depth spare.`,
  };
}

export function evaluateSetOnTop(
  set: LegoSet,
  unit: KallaxUnitInstance,
  wall: WallConfig,
  offsetXCm: number,
  options?: { sideways?: boolean; useAltOrientation?: boolean },
): FitResult {
  const unitDims = getUnitDimensions(unit);
  const topY = getUnitTopYCm(unit);
  const effectiveDims = getEffectiveSetDims(set, options);
  const ceilingClearance = Number((wall.heightCm - topY).toFixed(1));
  const availableDims: DimensionsCm = {
    width: unitDims.widthCm,
    depth: unitDims.depthCm,
    height: Math.max(0, ceilingClearance),
  };

  const overhangLeft = Math.max(0, -offsetXCm);
  const overhangRight = Math.max(0, offsetXCm + effectiveDims.width - unitDims.widthCm);
  const clearanceW = Number((unitDims.widthCm - effectiveDims.width).toFixed(1));
  const clearanceH = Number((ceilingClearance - effectiveDims.height).toFixed(1));
  const clearanceD = Number((unitDims.depthCm - effectiveDims.depth).toFixed(1));

  if (clearanceH < 0) {
    return {
      severity: "too-large",
      fits: false,
      effectiveDims,
      availableDims,
      clearanceW,
      clearanceH,
      clearanceD,
      label: "Hits ceiling",
      detail: `Needs ${Math.abs(clearanceH).toFixed(1)} cm more ceiling height above this unit.`,
      suggestion: set.altDims
        ? "Switch to horizontal orientation in the inspector."
        : "Place on top of a lower Kallax unit (like a horizontal 2×4).",
    };
  }

  if (overhangLeft > 2 || overhangRight > 2) {
    const excess = Math.max(overhangLeft, overhangRight).toFixed(1);
    return {
      severity: "overhang",
      fits: true,
      effectiveDims,
      availableDims,
      clearanceW,
      clearanceH,
      clearanceD,
      label: `Overhangs ${excess} cm`,
      detail:
        clearanceW < 0
          ? `Set is ${Math.abs(clearanceW).toFixed(1)} cm wider than this unit top.`
          : `Slightly off the edge by ${excess} cm—slide toward center.`,
      suggestion:
        clearanceW < 0
          ? "Center across two adjacent equal-height units or move to a wider Kallax."
          : "Drag horizontally to center it on the unit top.",
    };
  }

  if (clearanceD < 0) {
    return {
      severity: "overhang",
      fits: true,
      effectiveDims,
      availableDims,
      clearanceW,
      clearanceH,
      clearanceD,
      label: `Depth +${Math.abs(clearanceD).toFixed(1)} cm`,
      detail: `Extends ${Math.abs(clearanceD).toFixed(1)} cm past the 39 cm Kallax depth.`,
      suggestion: "Common for UCS sets—use an angled display stand or center carefully.",
    };
  }

  if (clearanceH < 6) {
    return {
      severity: "tight",
      fits: true,
      effectiveDims,
      availableDims,
      clearanceW,
      clearanceH,
      clearanceD,
      label: "Low ceiling",
      detail: `${clearanceH.toFixed(1)} cm below ceiling—visual fit is a little snug.`,
    };
  }

  return {
    severity: "perfect",
    fits: true,
    effectiveDims,
    availableDims,
    clearanceW,
    clearanceH,
    clearanceD,
    label: "Hero fit",
    detail: `Clear on top with ${clearanceH.toFixed(1)} cm ceiling room and ${clearanceD.toFixed(
      1,
    )} cm depth spare.`,
  };
}

export function evaluatePlacedSet(
  placed: PlacedSet,
  set: LegoSet,
  units: KallaxUnitInstance[],
  wall: WallConfig,
): FitResult {
  const unit = units.find((u) => u.id === placed.target.unitId);
  if (!unit) {
    return {
      severity: "too-large",
      fits: false,
      effectiveDims: set.dims,
      availableDims: { width: 0, depth: 0, height: 0 },
      clearanceW: 0,
      clearanceH: 0,
      clearanceD: 0,
      label: "Missing unit",
      detail: "The Kallax unit holding this set was removed.",
    };
  }

  if (placed.target.kind === "cubby") {
    return evaluateSetInCubby(set, unit, placed.target.row, placed.target.col, placed.target.tier, {
      sideways: placed.sideways,
      useAltOrientation: placed.useAltOrientation,
    });
  }

  return evaluateSetOnTop(set, unit, wall, placed.target.offsetXCm, {
    sideways: placed.sideways,
    useAltOrientation: placed.useAltOrientation,
  });
}

export function isCubbySlotOccupied(
  placedSets: PlacedSet[],
  unitId: string,
  row: number,
  col: number,
  tier: "full" | "bottom" | "top",
  excludeSetId?: string,
): PlacedSet | undefined {
  return placedSets.find((p) => {
    if (p.setId === excludeSetId) return false;
    if (p.target.kind !== "cubby") return false;
    if (p.target.unitId !== unitId || p.target.row !== row || p.target.col !== col) return false;
    if (tier === "full" || p.target.tier === "full") return true;
    return p.target.tier === tier;
  });
}

/** Check if two Kallax units physically overlap on the wall elevation */
export function unitsOverlap(a: KallaxUnitInstance, b: KallaxUnitInstance): boolean {
  if (a.id === b.id) return false;
  const da = getUnitDimensions(a);
  const db = getUnitDimensions(b);
  const aLeft = a.xCm;
  const aRight = a.xCm + da.widthCm;
  const aBottom = a.yCm - da.legHeightCm;
  const aTop = a.yCm + da.frameHeightCm;

  const bLeft = b.xCm;
  const bRight = b.xCm + db.widthCm;
  const bBottom = b.yCm - db.legHeightCm;
  const bTop = b.yCm + db.frameHeightCm;

  const eps = 0.5;
  return (
    aLeft < bRight - eps && aRight > bLeft + eps && aBottom < bTop - eps && aTop > bBottom + eps
  );
}
