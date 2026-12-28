import type {
  CubbyInsertSpec,
  CubbyInsertType,
  CubbyState,
  KallaxFinishId,
  KallaxFinishSpec,
  KallaxModelId,
  KallaxModelSpec,
  KallaxUnitInstance,
} from "../types/planner.ts";

/** Real-world IKEA Kallax geometry constants (cm) */
export const KALLAX_CONSTANTS = {
  CUBBY_INNER_W: 33.5,
  CUBBY_INNER_H: 33.5,
  CUBBY_INNER_D: 39.0,
  OUTER_FRAME: 4.2,
  INNER_DIVIDER: 1.4,
  GLASS_SHELF_THICKNESS: 0.6,
  UNDERFRAME_HEIGHT: 18.0,
  RISER_HEIGHT: 7.0,
  BREATHING_MARGIN_CM: 2.0,
} as const;

export const KALLAX_MODELS: Record<KallaxModelId, KallaxModelSpec> = {
  "1x3": {
    id: "1x3",
    name: "KALLAX 1×3",
    articleHint: "42 × 112 cm",
    cols: 1,
    rows: 3,
    canRotate: true,
    canUseUnderframe: false,
    canWallMount: true,
    priceEstimateUsd: 49.99,
    weightKg: 14,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
    recommendedNotes: "Great as a slim flanking column or floating wall shelf.",
  },
  "1x4": {
    id: "1x4",
    name: "KALLAX 1×4",
    articleHint: "42 × 147 cm",
    cols: 1,
    rows: 4,
    canRotate: true,
    canUseUnderframe: true,
    canWallMount: true,
    priceEstimateUsd: 59.99,
    weightKg: 18,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
    recommendedNotes: "Horizontal credenza base for long sets like Titanic or Concorde.",
  },
  "2x2": {
    id: "2x2",
    name: "KALLAX 2×2",
    articleHint: "77 × 77 cm",
    cols: 2,
    rows: 2,
    canRotate: false,
    canUseUnderframe: true,
    canWallMount: true,
    priceEstimateUsd: 49.99,
    weightKg: 16,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
    recommendedNotes: "Compact anchor unit; easy to pair with 2×4s or wall-mount.",
  },
  "2x3": {
    id: "2x3",
    name: "KALLAX 2×3",
    articleHint: "77 × 112 cm",
    cols: 2,
    rows: 3,
    canRotate: true,
    canUseUnderframe: true,
    canWallMount: true,
    priceEstimateUsd: 69.99,
    weightKg: 22,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
    recommendedNotes: "Ideal waist-high display counter for tall UCS sets on top.",
  },
  "2x4": {
    id: "2x4",
    name: "KALLAX 2×4",
    articleHint: "77 × 147 cm",
    cols: 2,
    rows: 4,
    canRotate: true,
    canUseUnderframe: true,
    canWallMount: false,
    priceEstimateUsd: 79.99,
    weightKg: 30,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
    recommendedNotes: "The gold-standard Lego display unit—versatile vertical or horizontal.",
  },
  "3x4": {
    id: "3x4",
    name: "KALLAX 3×4",
    articleHint: "112 × 147 cm",
    cols: 3,
    rows: 4,
    canRotate: true,
    canUseUnderframe: true,
    canWallMount: false,
    priceEstimateUsd: 119.99,
    weightKg: 38,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
    recommendedNotes: "Generous mid-scale centerpiece with balanced odd-column symmetry.",
  },
  "4x4": {
    id: "4x4",
    name: "KALLAX 4×4",
    articleHint: "147 × 147 cm",
    cols: 4,
    rows: 4,
    canRotate: false,
    canUseUnderframe: true,
    canWallMount: false,
    priceEstimateUsd: 159.99,
    weightKg: 48,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
    recommendedNotes: "Statement gallery block; anchor top rail into two wall studs.",
  },
  "5x5": {
    id: "5x5",
    name: "KALLAX 5×5",
    articleHint: "182 × 182 cm",
    cols: 5,
    rows: 5,
    canRotate: false,
    canUseUnderframe: false,
    canWallMount: false,
    priceEstimateUsd: 249.99,
    weightKg: 66,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
    recommendedNotes: "Massive 25-cubby collector wall; check ceiling clearance for top sets.",
  },
};

export const KALLAX_MODEL_LIST: KallaxModelSpec[] = [
  KALLAX_MODELS["2x4"],
  KALLAX_MODELS["4x4"],
  KALLAX_MODELS["3x4"],
  KALLAX_MODELS["2x3"],
  KALLAX_MODELS["2x2"],
  KALLAX_MODELS["1x4"],
  KALLAX_MODELS["1x3"],
  KALLAX_MODELS["5x5"],
];

export const KALLAX_FINISHES: Record<KallaxFinishId, KallaxFinishSpec> = {
  white: {
    id: "white",
    name: "Matte White",
    shortName: "White",
    frameColor: "#f7f5f1",
    frameEdge: "#ded8cf",
    innerColor: "#f0ece5",
    backShadow: "rgba(40, 34, 28, 0.08)",
    grainOpacity: 0.0,
    textColor: "#2c2925",
  },
  oak: {
    id: "oak",
    name: "White Stained Oak Effect",
    shortName: "Oak",
    frameColor: "#cbb08c",
    frameEdge: "#9d805c",
    innerColor: "#bfa27c",
    backShadow: "rgba(56, 40, 22, 0.14)",
    grainOpacity: 0.18,
    textColor: "#2e2419",
  },
  birch: {
    id: "birch",
    name: "Light Birch Effect",
    shortName: "Birch",
    frameColor: "#e1cfb4",
    frameEdge: "#baa282",
    innerColor: "#d6c2a5",
    backShadow: "rgba(62, 48, 30, 0.12)",
    grainOpacity: 0.12,
    textColor: "#332a20",
  },
  walnut: {
    id: "walnut",
    name: "Walnut Effect",
    shortName: "Walnut",
    frameColor: "#6e513b",
    frameEdge: "#4a3525",
    innerColor: "#5e4431",
    backShadow: "rgba(24, 16, 10, 0.24)",
    grainOpacity: 0.22,
    textColor: "#f5efe6",
  },
  "black-brown": {
    id: "black-brown",
    name: "Black-Brown",
    shortName: "Black",
    frameColor: "#312e2b",
    frameEdge: "#1f1d1a",
    innerColor: "#282522",
    backShadow: "rgba(10, 9, 8, 0.35)",
    grainOpacity: 0.08,
    textColor: "#f3efe8",
  },
  "grey-green": {
    id: "grey-green",
    name: "Dark Grey-Green",
    shortName: "Sage",
    frameColor: "#56635b",
    frameEdge: "#3e4942",
    innerColor: "#4b5750",
    backShadow: "rgba(20, 26, 22, 0.24)",
    grainOpacity: 0.04,
    textColor: "#f1f4f0",
  },
};

export const KALLAX_FINISH_LIST: KallaxFinishSpec[] = Object.values(KALLAX_FINISHES);

export const CUBBY_INSERTS: Record<CubbyInsertType, CubbyInsertSpec> = {
  open: {
    id: "open",
    name: "Open Cubby",
    shortName: "Open",
    description: "Full 33.5 × 33.5 × 39 cm clearance for larger modulars and dioramas.",
    priceEstimateUsd: 0,
    widthReductionCm: 0,
    heightReductionCm: 0,
    depthReductionCm: 0,
    allowsDisplay: true,
    splitsHorizontally: false,
    dustProtected: false,
  },
  "glass-door": {
    id: "glass-door",
    name: "Glass Door Insert",
    shortName: "Glass",
    description: "Keeps dust off prized sets; reduces opening slightly to ~31.8 × 31.8 × 37 cm.",
    priceEstimateUsd: 25,
    widthReductionCm: 1.7,
    heightReductionCm: 1.7,
    depthReductionCm: 2.0,
    allowsDisplay: true,
    splitsHorizontally: false,
    dustProtected: true,
  },
  "glass-shelf": {
    id: "glass-shelf",
    name: "Glass Shelf Divider",
    shortName: "2-Tier",
    description: "Splits cubby into two ~16.2 cm tiers—ideal for cars, helmets, or dioramas.",
    priceEstimateUsd: 15,
    widthReductionCm: 0.5,
    heightReductionCm: 0.6,
    depthReductionCm: 0.5,
    allowsDisplay: true,
    splitsHorizontally: true,
    dustProtected: false,
  },
  riser: {
    id: "riser",
    name: "Acrylic Stepped Riser",
    shortName: "Riser",
    description: "Adds tiered height for minifigures, BrickHeadz, and small vignettes.",
    priceEstimateUsd: 14,
    widthReductionCm: 0.5,
    heightReductionCm: 7.0,
    depthReductionCm: 0.5,
    allowsDisplay: true,
    splitsHorizontally: false,
    dustProtected: false,
  },
  drawers: {
    id: "drawers",
    name: "Insert with 2 Drawers",
    shortName: "Drawers",
    description: "Hides spare bricks, instruction manuals, and sorting trays cleanly.",
    priceEstimateUsd: 25,
    widthReductionCm: 0,
    heightReductionCm: 0,
    depthReductionCm: 0,
    allowsDisplay: false,
    splitsHorizontally: false,
    dustProtected: true,
  },
  "cabinet-door": {
    id: "cabinet-door",
    name: "Insert with Door",
    shortName: "Door",
    description: "Closed cabinet front for boxes and visual breathing room.",
    priceEstimateUsd: 20,
    widthReductionCm: 0,
    heightReductionCm: 0,
    depthReductionCm: 0,
    allowsDisplay: false,
    splitsHorizontally: false,
    dustProtected: true,
  },
};

export const CUBBY_INSERT_LIST: CubbyInsertSpec[] = Object.values(CUBBY_INSERTS);

export function cubbyKey(row: number, col: number): string {
  return `${row}-${col}`;
}

export function getCubbyState(unit: KallaxUnitInstance, row: number, col: number): CubbyState {
  return unit.cubbies[cubbyKey(row, col)] ?? { insert: "open", ledOn: false };
}

export function getUnitGrid(unit: Pick<KallaxUnitInstance, "modelId" | "rotated">): {
  cols: number;
  rows: number;
} {
  const model = KALLAX_MODELS[unit.modelId];
  if (unit.rotated && model.canRotate) {
    return { cols: model.rows, rows: model.cols };
  }
  return { cols: model.cols, rows: model.rows };
}

export function computeSpanCm(count: number): number {
  return Number(
    (
      count * KALLAX_CONSTANTS.CUBBY_INNER_W +
      (count - 1) * KALLAX_CONSTANTS.INNER_DIVIDER +
      2 * KALLAX_CONSTANTS.OUTER_FRAME
    ).toFixed(1),
  );
}

/** Outer frame width, height, depth (cm), plus total occupied height including underframe */
export function getUnitDimensions(
  unit: Pick<KallaxUnitInstance, "modelId" | "rotated" | "mountMode">,
): {
  widthCm: number;
  frameHeightCm: number;
  depthCm: number;
  legHeightCm: number;
  totalHeightCm: number;
  cols: number;
  rows: number;
} {
  const { cols, rows } = getUnitGrid(unit);
  const widthCm = computeSpanCm(cols);
  const frameHeightCm = computeSpanCm(rows);
  const model = KALLAX_MODELS[unit.modelId];
  const legHeightCm =
    unit.mountMode === "underframe" && model.canUseUnderframe
      ? KALLAX_CONSTANTS.UNDERFRAME_HEIGHT
      : 0;
  return {
    widthCm,
    frameHeightCm,
    depthCm: KALLAX_CONSTANTS.CUBBY_INNER_D,
    legHeightCm,
    totalHeightCm: frameHeightCm + legHeightCm,
    cols,
    rows,
  };
}

/** Y coordinate from floor (cm) of the very top surface of the unit */
export function getUnitTopYCm(unit: KallaxUnitInstance): number {
  const dims = getUnitDimensions(unit);
  return unit.yCm + dims.frameHeightCm;
}

/** Y coordinate from floor (cm) of the bottom of the unit (legs if underframe) */
export function getUnitBottomYCm(unit: KallaxUnitInstance): number {
  const dims = getUnitDimensions(unit);
  return unit.yCm - dims.legHeightCm;
}

/** Returns cubby rect relative to the top-left corner of the unit frame (cm) */
export function getCubbyLocalRect(
  row: number,
  col: number,
): { x: number; y: number; width: number; height: number } {
  const step = KALLAX_CONSTANTS.CUBBY_INNER_W + KALLAX_CONSTANTS.INNER_DIVIDER;
  return {
    x: KALLAX_CONSTANTS.OUTER_FRAME + col * step,
    y: KALLAX_CONSTANTS.OUTER_FRAME + row * step,
    width: KALLAX_CONSTANTS.CUBBY_INNER_W,
    height: KALLAX_CONSTANTS.CUBBY_INNER_H,
  };
}

export function getUnitFinish(finishId: KallaxFinishId): KallaxFinishSpec {
  return KALLAX_FINISHES[finishId];
}
