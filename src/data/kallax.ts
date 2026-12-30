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

/**
 * Model specs: only the fields that vary by model are authored.
 * Grid size parses from the id ("2x4" = 2 cols x 4 rows upright);
 * name, article hint, and rotatability derive from it, and the load
 * limits are the same 13 kg/cubby and 25 kg top for every model.
 * canWallMount stays authored: more than one rule fits the eight
 * models, so no inferred rule is encoded here.
 */
type ModelInput = Pick<
  KallaxModelSpec,
  "id" | "canUseUnderframe" | "canWallMount" | "priceEstimateUsd" | "weightKg" | "recommendedNotes"
>;

function model(input: ModelInput): KallaxModelSpec {
  const [cols, rows] = input.id.split("x").map(Number);
  return {
    ...input,
    name: `KALLAX ${cols}×${rows}`,
    articleHint: `${Math.round(computeSpanCm(cols))} × ${Math.round(computeSpanCm(rows))} cm`,
    cols,
    rows,
    canRotate: cols !== rows,
    maxLoadPerCubbyKg: 13,
    maxTopLoadKg: 25,
  };
}

export const KALLAX_MODELS: Record<KallaxModelId, KallaxModelSpec> = {
  "1x3": model({
    id: "1x3",
    canUseUnderframe: false,
    canWallMount: true,
    priceEstimateUsd: 49.99,
    weightKg: 14,
    recommendedNotes: "Great as a slim flanking column or floating wall shelf.",
  }),
  "1x4": model({
    id: "1x4",
    canUseUnderframe: true,
    canWallMount: true,
    priceEstimateUsd: 59.99,
    weightKg: 18,
    recommendedNotes: "Horizontal credenza base for long sets like Titanic or Concorde.",
  }),
  "2x2": model({
    id: "2x2",
    canUseUnderframe: true,
    canWallMount: true,
    priceEstimateUsd: 49.99,
    weightKg: 16,
    recommendedNotes: "Compact anchor unit; easy to pair with 2×4s or wall-mount.",
  }),
  "2x3": model({
    id: "2x3",
    canUseUnderframe: true,
    canWallMount: true,
    priceEstimateUsd: 69.99,
    weightKg: 22,
    recommendedNotes: "Ideal waist-high display counter for tall UCS sets on top.",
  }),
  "2x4": model({
    id: "2x4",
    canUseUnderframe: true,
    canWallMount: false,
    priceEstimateUsd: 79.99,
    weightKg: 30,
    recommendedNotes: "The gold-standard Lego display unit—versatile vertical or horizontal.",
  }),
  "3x4": model({
    id: "3x4",
    canUseUnderframe: true,
    canWallMount: false,
    priceEstimateUsd: 119.99,
    weightKg: 38,
    recommendedNotes: "Generous mid-scale centerpiece with balanced odd-column symmetry.",
  }),
  "4x4": model({
    id: "4x4",
    canUseUnderframe: true,
    canWallMount: false,
    priceEstimateUsd: 159.99,
    weightKg: 48,
    recommendedNotes: "Statement gallery block; anchor top rail into two wall studs.",
  }),
  "5x5": model({
    id: "5x5",
    canUseUnderframe: false,
    canWallMount: false,
    priceEstimateUsd: 249.99,
    weightKg: 66,
    recommendedNotes: "Massive 25-cubby collector wall; check ceiling clearance for top sets.",
  }),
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

/**
 * Finish specs: shortName is the capitalized id except for the two
 * finishes whose short name is not a form of the id (Black, Sage).
 */
type FinishInput = Omit<KallaxFinishSpec, "shortName"> & { shortName?: string };

function finish(input: FinishInput): KallaxFinishSpec {
  return {
    ...input,
    shortName: input.shortName ?? input.id[0].toUpperCase() + input.id.slice(1),
  };
}

export const KALLAX_FINISHES: Record<KallaxFinishId, KallaxFinishSpec> = {
  white: finish({
    id: "white",
    name: "Matte White",
    frameColor: "#f7f5f1",
    frameEdge: "#ded8cf",
    innerColor: "#f0ece5",
    backShadow: "rgba(40, 34, 28, 0.08)",
    grainOpacity: 0,
    textColor: "#2c2925",
  }),
  oak: finish({
    id: "oak",
    name: "White Stained Oak Effect",
    frameColor: "#cbb08c",
    frameEdge: "#9d805c",
    innerColor: "#bfa27c",
    backShadow: "rgba(56, 40, 22, 0.14)",
    grainOpacity: 0.18,
    textColor: "#2e2419",
  }),
  birch: finish({
    id: "birch",
    name: "Light Birch Effect",
    frameColor: "#e1cfb4",
    frameEdge: "#baa282",
    innerColor: "#d6c2a5",
    backShadow: "rgba(62, 48, 30, 0.12)",
    grainOpacity: 0.12,
    textColor: "#332a20",
  }),
  walnut: finish({
    id: "walnut",
    name: "Walnut Effect",
    frameColor: "#6e513b",
    frameEdge: "#4a3525",
    innerColor: "#5e4431",
    backShadow: "rgba(24, 16, 10, 0.24)",
    grainOpacity: 0.22,
    textColor: "#f5efe6",
  }),
  "black-brown": finish({
    id: "black-brown",
    name: "Black-Brown",
    shortName: "Black",
    frameColor: "#312e2b",
    frameEdge: "#1f1d1a",
    innerColor: "#282522",
    backShadow: "rgba(10, 9, 8, 0.35)",
    grainOpacity: 0.08,
    textColor: "#f3efe8",
  }),
  "grey-green": finish({
    id: "grey-green",
    name: "Dark Grey-Green",
    shortName: "Sage",
    frameColor: "#56635b",
    frameEdge: "#3e4942",
    innerColor: "#4b5750",
    backShadow: "rgba(20, 26, 22, 0.24)",
    grainOpacity: 0.04,
    textColor: "#f1f4f0",
  }),
};

export const KALLAX_FINISH_LIST: KallaxFinishSpec[] = Object.values(KALLAX_FINISHES);

/**
 * Insert specs: the three behavior booleans are exact functions of the
 * insert id (storage inserts don't display; only the glass shelf
 * splits; glass door and the two storage inserts keep dust out), and
 * dimension reductions default to zero.
 */
type InsertInput = Omit<
  CubbyInsertSpec,
  | "allowsDisplay"
  | "splitsHorizontally"
  | "dustProtected"
  | "widthReductionCm"
  | "heightReductionCm"
  | "depthReductionCm"
> &
  Partial<Pick<CubbyInsertSpec, "widthReductionCm" | "heightReductionCm" | "depthReductionCm">>;

function insert(input: InsertInput): CubbyInsertSpec {
  return {
    widthReductionCm: 0,
    heightReductionCm: 0,
    depthReductionCm: 0,
    ...input,
    allowsDisplay: input.id !== "drawers" && input.id !== "cabinet-door",
    splitsHorizontally: input.id === "glass-shelf",
    dustProtected:
      input.id === "glass-door" || input.id === "drawers" || input.id === "cabinet-door",
  };
}

export const CUBBY_INSERTS: Record<CubbyInsertType, CubbyInsertSpec> = {
  open: insert({
    id: "open",
    name: "Open Cubby",
    shortName: "Open",
    description: "Full 33.5 × 33.5 × 39 cm clearance for larger modulars and dioramas.",
    priceEstimateUsd: 0,
  }),
  "glass-door": insert({
    id: "glass-door",
    name: "Glass Door Insert",
    shortName: "Glass",
    description: "Keeps dust off prized sets; reduces opening slightly to ~31.8 × 31.8 × 37 cm.",
    priceEstimateUsd: 25,
    widthReductionCm: 1.7,
    heightReductionCm: 1.7,
    depthReductionCm: 2,
  }),
  "glass-shelf": insert({
    id: "glass-shelf",
    name: "Glass Shelf Divider",
    shortName: "2-Tier",
    description: "Splits cubby into two ~16.2 cm tiers—ideal for cars, helmets, or dioramas.",
    priceEstimateUsd: 15,
    widthReductionCm: 0.5,
    heightReductionCm: 0.6,
    depthReductionCm: 0.5,
  }),
  riser: insert({
    id: "riser",
    name: "Acrylic Stepped Riser",
    shortName: "Riser",
    description: "Adds tiered height for minifigures, BrickHeadz, and small vignettes.",
    priceEstimateUsd: 14,
    widthReductionCm: 0.5,
    heightReductionCm: 7,
    depthReductionCm: 0.5,
  }),
  drawers: insert({
    id: "drawers",
    name: "Insert with 2 Drawers",
    shortName: "Drawers",
    description: "Hides spare bricks, instruction manuals, and sorting trays cleanly.",
    priceEstimateUsd: 25,
  }),
  "cabinet-door": insert({
    id: "cabinet-door",
    name: "Insert with Door",
    shortName: "Door",
    description: "Closed cabinet front for boxes and visual breathing room.",
    priceEstimateUsd: 20,
  }),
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
