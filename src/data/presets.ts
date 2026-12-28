import type {
  CubbyState,
  KallaxUnitInstance,
  PresetLayout,
  WallPaintId,
  WallPaintSpec,
} from "../types/planner.ts";

export const WALL_PAINTS: Record<WallPaintId, WallPaintSpec> = {
  plaster: {
    id: "plaster",
    name: "Warm Plaster",
    surface: "#f3eee6",
    surfaceNight: "#1f1d1b",
    baseboard: "#e2dcd2",
    floor: "#d8c8b4",
    gridLine: "rgba(92, 78, 62, 0.08)",
    textMuted: "#74685a",
  },
  gallery: {
    id: "gallery",
    name: "Gallery White",
    surface: "#f7f7f5",
    surfaceNight: "#1b1d20",
    baseboard: "#e5e5e1",
    floor: "#dcd0be",
    gridLine: "rgba(60, 65, 70, 0.07)",
    textMuted: "#686c70",
  },
  sage: {
    id: "sage",
    name: "Muted Sage",
    surface: "#dfe6de",
    surfaceNight: "#1b231e",
    baseboard: "#cdd4cb",
    floor: "#d2c2ad",
    gridLine: "rgba(50, 68, 52, 0.09)",
    textMuted: "#5a685b",
  },
  sand: {
    id: "sand",
    name: "Soft Sand",
    surface: "#ebe1d0",
    surfaceNight: "#231f19",
    baseboard: "#dcd0bc",
    floor: "#cbb598",
    gridLine: "rgba(98, 78, 54, 0.09)",
    textMuted: "#73634f",
  },
  terracotta: {
    id: "terracotta",
    name: "Terracotta Mist",
    surface: "#ead8ce",
    surfaceNight: "#251c19",
    baseboard: "#dcc8bc",
    floor: "#c9b39d",
    gridLine: "rgba(108, 66, 48, 0.09)",
    textMuted: "#7b5e50",
  },
  slate: {
    id: "slate",
    name: "Soft Slate",
    surface: "#d9e0e5",
    surfaceNight: "#171c22",
    baseboard: "#c7d0d6",
    floor: "#cabca9",
    gridLine: "rgba(44, 60, 74, 0.09)",
    textMuted: "#53606c",
  },
};

export const WALL_PAINT_LIST: WallPaintSpec[] = Object.values(WALL_PAINTS);

function cubbiesMap(entries: Array<[string, CubbyState]>): Record<string, CubbyState> {
  return Object.fromEntries(entries);
}

const balancedLeftUnit: KallaxUnitInstance = {
  id: "u-left",
  modelId: "2x4",
  finishId: "oak",
  rotated: false,
  mountMode: "underframe",
  xCm: 54.4,
  yCm: 29,
  cubbies: cubbiesMap([
    ["0-0", { insert: "glass-door", ledOn: true }],
    ["0-1", { insert: "open", ledOn: true }],
    ["1-0", { insert: "glass-shelf", ledOn: true }],
    ["1-1", { insert: "open", ledOn: true }],
    ["2-0", { insert: "open", ledOn: true }],
    ["2-1", { insert: "glass-door", ledOn: true }],
    ["3-0", { insert: "drawers", ledOn: false }],
    ["3-1", { insert: "cabinet-door", ledOn: false }],
  ]),
};

const balancedCenterCredenza: KallaxUnitInstance = {
  id: "u-center",
  modelId: "2x4",
  finishId: "oak",
  rotated: true,
  mountMode: "underframe",
  xCm: 133.2,
  yCm: 29,
  cubbies: cubbiesMap([
    ["0-0", { insert: "open", ledOn: true }],
    ["0-1", { insert: "open", ledOn: true }],
    ["0-2", { insert: "glass-shelf", ledOn: true }],
    ["0-3", { insert: "open", ledOn: true }],
    ["1-0", { insert: "cabinet-door", ledOn: false }],
    ["1-1", { insert: "drawers", ledOn: false }],
    ["1-2", { insert: "drawers", ledOn: false }],
    ["1-3", { insert: "cabinet-door", ledOn: false }],
  ]),
};

const balancedRightUnit: KallaxUnitInstance = {
  id: "u-right",
  modelId: "2x4",
  finishId: "oak",
  rotated: false,
  mountMode: "underframe",
  xCm: 281.8,
  yCm: 29,
  cubbies: cubbiesMap([
    ["0-0", { insert: "open", ledOn: true }],
    ["0-1", { insert: "glass-door", ledOn: true }],
    ["1-0", { insert: "open", ledOn: true }],
    ["1-1", { insert: "riser", ledOn: true }],
    ["2-0", { insert: "glass-door", ledOn: true }],
    ["2-1", { insert: "open", ledOn: true }],
    ["3-0", { insert: "cabinet-door", ledOn: false }],
    ["3-1", { insert: "drawers", ledOn: false }],
  ]),
};

export const PRESET_LAYOUTS: PresetLayout[] = [
  {
    id: "balanced-gallery",
    name: "Balanced Gallery Wall",
    subtitle: "Symmetrical 2×4 towers + low credenza bridge",
    description:
      "Two upright 2×4 Kallax towers frame a horizontal 2×4 credenza—giving Titanic a dramatic stage, framing Starry Night above the bridge, and hiding manuals below.",
    state: {
      name: "Balanced Gallery Wall",
      preferredFinish: "oak",
      activePresetId: "balanced-gallery",
      wall: {
        widthCm: 413,
        heightCm: 255,
        baseboardHeightCm: 11,
        paintId: "plaster",
        ledWarmth: "warm",
        showDimensions: true,
        showCenterGuide: false,
        nightPreview: false,
      },
      units: [balancedLeftUnit, balancedCenterCredenza, balancedRightUnit],
      customSets: [],
      placedSets: [
        // Top skyline
        { setId: "lighthouse-21335", target: { kind: "top", unitId: "u-left", offsetXCm: 26 } },
        { setId: "titanic-10294", target: { kind: "top", unitId: "u-center", offsetXCm: 5.8 } },
        { setId: "great-wave-31208", target: { kind: "top", unitId: "u-right", offsetXCm: 12.4 } },

        // Left tower
        {
          setId: "vader-helmet-75304",
          target: { kind: "cubby", unitId: "u-left", row: 0, col: 0, tier: "full" },
        },
        {
          setId: "orchid-10311",
          target: { kind: "cubby", unitId: "u-left", row: 0, col: 1, tier: "full" },
        },
        {
          setId: "trench-run-75329",
          target: { kind: "cubby", unitId: "u-left", row: 1, col: 0, tier: "top" },
        },
        {
          setId: "brickheadz-duo",
          target: { kind: "cubby", unitId: "u-left", row: 1, col: 0, tier: "bottom" },
        },
        {
          setId: "boutique-hotel-10297",
          target: { kind: "cubby", unitId: "u-left", row: 1, col: 1, tier: "full" },
        },
        {
          setId: "r2d2-75379",
          target: { kind: "cubby", unitId: "u-left", row: 2, col: 0, tier: "full" },
        },
        {
          setId: "mando-helmet-75328",
          target: { kind: "cubby", unitId: "u-left", row: 2, col: 1, tier: "full" },
        },

        // Center credenza top row
        {
          setId: "aframe-cabin-21338",
          target: { kind: "cubby", unitId: "u-center", row: 0, col: 0, tier: "full" },
        },
        {
          setId: "bonsai-10281",
          target: { kind: "cubby", unitId: "u-center", row: 0, col: 1, tier: "full" },
        },
        {
          setId: "succulents-10309",
          target: { kind: "cubby", unitId: "u-center", row: 0, col: 2, tier: "bottom" },
        },
        {
          setId: "typewriter-21327",
          target: { kind: "cubby", unitId: "u-center", row: 0, col: 2, tier: "top" },
        },
        {
          setId: "jazz-club-10312",
          target: { kind: "cubby", unitId: "u-center", row: 0, col: 3, tier: "full" },
        },

        // Right tower
        {
          setId: "roses-10328",
          target: { kind: "cubby", unitId: "u-right", row: 0, col: 0, tier: "full" },
        },
        {
          setId: "sorting-hat-76429",
          target: { kind: "cubby", unitId: "u-right", row: 0, col: 1, tier: "full" },
        },
        {
          setId: "taj-mahal-21056",
          target: { kind: "cubby", unitId: "u-right", row: 1, col: 0, tier: "full" },
        },
        {
          setId: "minifig-frame-24",
          target: { kind: "cubby", unitId: "u-right", row: 1, col: 1, tier: "full" },
        },
        {
          setId: "retro-radio-10334",
          target: { kind: "cubby", unitId: "u-right", row: 2, col: 0, tier: "full" },
        },
      ],
    },
  },
  {
    id: "collector-statement",
    name: "Collector's Statement Wall",
    subtitle: "4×4 gallery centerpiece with flanking 1×4 towers",
    description:
      "Clean architectural museum symmetry in matte white with glass doors, warm LED accents, and bold top-shelf icons like Saturn V and Concorde.",
    state: {
      name: "Collector's Statement Wall",
      preferredFinish: "white",
      activePresetId: "collector-statement",
      wall: {
        widthCm: 360,
        heightCm: 255,
        baseboardHeightCm: 11,
        paintId: "sage",
        ledWarmth: "warm",
        showDimensions: true,
        showCenterGuide: false,
        nightPreview: false,
      },
      customSets: [],
      units: [
        {
          id: "c-left",
          modelId: "1x4",
          finishId: "white",
          rotated: false,
          mountMode: "floor",
          xCm: 58,
          yCm: 11,
          cubbies: cubbiesMap([
            ["0-0", { insert: "glass-door", ledOn: true }],
            ["1-0", { insert: "open", ledOn: true }],
            ["2-0", { insert: "glass-shelf", ledOn: true }],
            ["3-0", { insert: "drawers", ledOn: false }],
          ]),
        },
        {
          id: "c-mid",
          modelId: "4x4",
          finishId: "white",
          rotated: false,
          mountMode: "floor",
          xCm: 106.7,
          yCm: 11,
          cubbies: cubbiesMap([
            ["0-0", { insert: "open", ledOn: true }],
            ["0-1", { insert: "glass-door", ledOn: true }],
            ["0-2", { insert: "glass-door", ledOn: true }],
            ["0-3", { insert: "open", ledOn: true }],
            ["1-0", { insert: "glass-shelf", ledOn: true }],
            ["1-1", { insert: "open", ledOn: true }],
            ["1-2", { insert: "open", ledOn: true }],
            ["1-3", { insert: "riser", ledOn: true }],
            ["2-0", { insert: "open", ledOn: true }],
            ["2-1", { insert: "open", ledOn: true }],
            ["2-2", { insert: "glass-shelf", ledOn: true }],
            ["2-3", { insert: "open", ledOn: true }],
            ["3-0", { insert: "cabinet-door", ledOn: false }],
            ["3-1", { insert: "drawers", ledOn: false }],
            ["3-2", { insert: "drawers", ledOn: false }],
            ["3-3", { insert: "cabinet-door", ledOn: false }],
          ]),
        },
        {
          id: "c-right",
          modelId: "1x4",
          finishId: "white",
          rotated: false,
          mountMode: "floor",
          xCm: 260.1,
          yCm: 11,
          cubbies: cubbiesMap([
            ["0-0", { insert: "glass-door", ledOn: true }],
            ["1-0", { insert: "open", ledOn: true }],
            ["2-0", { insert: "glass-shelf", ledOn: true }],
            ["3-0", { insert: "drawers", ledOn: false }],
          ]),
        },
      ],
      placedSets: [
        { setId: "saturn-v-21309", target: { kind: "top", unitId: "c-mid", offsetXCm: 23.3 } },
        {
          setId: "vader-helmet-75304",
          target: { kind: "cubby", unitId: "c-left", row: 0, col: 0, tier: "full" },
        },
        {
          setId: "orchid-10311",
          target: { kind: "cubby", unitId: "c-left", row: 1, col: 0, tier: "full" },
        },
        {
          setId: "speed-champions-963",
          target: { kind: "cubby", unitId: "c-left", row: 2, col: 0, tier: "top" },
        },
        {
          setId: "brickheadz-duo",
          target: { kind: "cubby", unitId: "c-left", row: 2, col: 0, tier: "bottom" },
        },
        {
          setId: "mando-helmet-75328",
          target: { kind: "cubby", unitId: "c-right", row: 0, col: 0, tier: "full" },
        },
        {
          setId: "roses-10328",
          target: { kind: "cubby", unitId: "c-right", row: 1, col: 0, tier: "full" },
        },
        {
          setId: "trench-run-75329",
          target: { kind: "cubby", unitId: "c-right", row: 2, col: 0, tier: "bottom" },
        },
        {
          setId: "boutique-hotel-10297",
          target: { kind: "cubby", unitId: "c-mid", row: 0, col: 0, tier: "full" },
        },
        {
          setId: "r2d2-75379",
          target: { kind: "cubby", unitId: "c-mid", row: 0, col: 1, tier: "full" },
        },
        {
          setId: "sorting-hat-76429",
          target: { kind: "cubby", unitId: "c-mid", row: 0, col: 2, tier: "full" },
        },
        {
          setId: "jazz-club-10312",
          target: { kind: "cubby", unitId: "c-mid", row: 0, col: 3, tier: "full" },
        },
        {
          setId: "typewriter-21327",
          target: { kind: "cubby", unitId: "c-mid", row: 1, col: 0, tier: "bottom" },
        },
        {
          setId: "aframe-cabin-21338",
          target: { kind: "cubby", unitId: "c-mid", row: 1, col: 1, tier: "full" },
        },
        {
          setId: "bonsai-10281",
          target: { kind: "cubby", unitId: "c-mid", row: 1, col: 2, tier: "full" },
        },
        {
          setId: "minifig-frame-24",
          target: { kind: "cubby", unitId: "c-mid", row: 1, col: 3, tier: "full" },
        },
        {
          setId: "taj-mahal-21056",
          target: { kind: "cubby", unitId: "c-mid", row: 2, col: 0, tier: "full" },
        },
        {
          setId: "retro-radio-10334",
          target: { kind: "cubby", unitId: "c-mid", row: 2, col: 3, tier: "full" },
        },
      ],
    },
  },
  {
    id: "cozy-nook",
    name: "Cozy Living Room Nook",
    subtitle: "Walnut 2×3 + floating 1×3 shelf above",
    description:
      "A smaller apartment-friendly setup using warm walnut Kallax, floating wall-mounted display space, and generous negative space.",
    state: {
      name: "Cozy Living Room Nook",
      preferredFinish: "walnut",
      activePresetId: "cozy-nook",
      wall: {
        widthCm: 250,
        heightCm: 245,
        baseboardHeightCm: 10,
        paintId: "sand",
        ledWarmth: "soft-amber",
        showDimensions: true,
        showCenterGuide: false,
        nightPreview: false,
      },
      customSets: [],
      units: [
        {
          id: "n-base",
          modelId: "2x4",
          finishId: "walnut",
          rotated: true,
          mountMode: "underframe",
          xCm: 51.7,
          yCm: 28,
          cubbies: cubbiesMap([
            ["0-0", { insert: "open", ledOn: true }],
            ["0-1", { insert: "glass-door", ledOn: true }],
            ["0-2", { insert: "open", ledOn: true }],
            ["0-3", { insert: "glass-door", ledOn: true }],
            ["1-0", { insert: "drawers", ledOn: false }],
            ["1-1", { insert: "cabinet-door", ledOn: false }],
            ["1-2", { insert: "cabinet-door", ledOn: false }],
            ["1-3", { insert: "drawers", ledOn: false }],
          ]),
        },
        {
          id: "n-float",
          modelId: "1x3",
          finishId: "walnut",
          rotated: true,
          mountMode: "wall-mounted",
          xCm: 69.2,
          yCm: 158,
          cubbies: cubbiesMap([
            ["0-0", { insert: "open", ledOn: true }],
            ["0-1", { insert: "glass-shelf", ledOn: true }],
            ["0-2", { insert: "open", ledOn: true }],
          ]),
        },
      ],
      placedSets: [
        { setId: "concorde-10318", target: { kind: "top", unitId: "n-base", offsetXCm: 20.8 } },
        {
          setId: "starry-night-21333",
          target: { kind: "top", unitId: "n-float", offsetXCm: 36.8 },
        },
        {
          setId: "bonsai-10281",
          target: { kind: "cubby", unitId: "n-base", row: 0, col: 0, tier: "full" },
        },
        {
          setId: "vader-helmet-75304",
          target: { kind: "cubby", unitId: "n-base", row: 0, col: 1, tier: "full" },
        },
        {
          setId: "aframe-cabin-21338",
          target: { kind: "cubby", unitId: "n-base", row: 0, col: 2, tier: "full" },
        },
        {
          setId: "mando-helmet-75328",
          target: { kind: "cubby", unitId: "n-base", row: 0, col: 3, tier: "full" },
        },
        {
          setId: "orchid-10311",
          target: { kind: "cubby", unitId: "n-float", row: 0, col: 0, tier: "full" },
        },
        {
          setId: "brickheadz-duo",
          target: { kind: "cubby", unitId: "n-float", row: 0, col: 1, tier: "bottom" },
        },
        {
          setId: "speed-champions-963",
          target: { kind: "cubby", unitId: "n-float", row: 0, col: 1, tier: "top" },
        },
        {
          setId: "retro-radio-10334",
          target: { kind: "cubby", unitId: "n-float", row: 0, col: 2, tier: "full" },
        },
      ],
    },
  },
];
