import { createTheme } from "@mantine/core";
import type { MantineColorsTuple } from "@mantine/core";

// The warm Scandinavian palette that used to live as CSS variables in
// index.css, expressed as a Mantine theme so components inherit it.
// Status tones from the original CSS variables, as Mantine tuples so
// Badge/Alert/Progress colors stay in the warm palette instead of
// Mantine's stock green/yellow.
const green: MantineColorsTuple = [
  "#eef6f1",
  "#dcebe2",
  "#bcd9c8",
  "#93bda6",
  "#6a9f82",
  "#4c8567",
  "#346c4c",
  "#2a573e",
  "#214531",
  "#183425",
];
const yellow: MantineColorsTuple = [
  "#fbf6e9",
  "#f8eed8",
  "#f0dcb0",
  "#e6c67f",
  "#d9ad52",
  "#c7932e",
  "#9c6a17",
  "#7d5512",
  "#5f400e",
  "#422c09",
];
const orange: MantineColorsTuple = [
  "#fdf3ec",
  "#fae9da",
  "#f3d0b4",
  "#eab086",
  "#de8d55",
  "#cf7131",
  "#b25d1d",
  "#8f4a16",
  "#6d380f",
  "#4c2609",
];
const red: MantineColorsTuple = [
  "#fbf0ef",
  "#f8e3e1",
  "#efc4c0",
  "#e29d97",
  "#d3736b",
  "#bf4f46",
  "#a6342c",
  "#862a23",
  "#66201b",
  "#471613",
];

const brick: MantineColorsTuple = [
  "#fbf1ec",
  "#f6e3d9",
  "#eec9b8",
  "#e3ab90",
  "#d68a66",
  "#c96f47",
  "#b85838",
  "#9f482b",
  "#843a22",
  "#6b2e1b",
];

export const theme = createTheme({
  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontFamilyMonospace: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  headings: {
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  black: "#211d18",
  white: "#fcfaf7",
  colors: { brick, green, yellow, orange, red },
  primaryColor: "brick",
  primaryShade: 6,
  defaultRadius: "sm",
  radius: { xs: "4px", sm: "6px", md: "10px", lg: "14px", xl: "18px" },
  components: {
    Button: { defaultProps: { size: "xs" } },
    ActionIcon: { defaultProps: { size: "md", variant: "default" } },
    Select: { defaultProps: { size: "xs", allowDeselect: false } },
    TextInput: { defaultProps: { size: "xs" } },
    NumberInput: { defaultProps: { size: "xs" } },
    Textarea: { defaultProps: { size: "xs" } },
    SegmentedControl: { defaultProps: { size: "xs" } },
    Badge: { defaultProps: { size: "sm", variant: "light" } },
    Tabs: { styles: { tab: { fontWeight: 600 } } },
  },
});
