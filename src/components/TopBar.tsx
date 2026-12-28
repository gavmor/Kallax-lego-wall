import {
  ActionIcon,
  Button,
  Group,
  Menu,
  SegmentedControl,
  Select,
  Text,
  ThemeIcon,
} from "@mantine/core";
import {
  Box,
  Download,
  Gauge,
  LayoutGrid,
  Moon,
  MoreVertical,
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
  onOpenCatalog: () => void;
  onOpenInspector: () => void;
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
  onOpenCatalog,
  onOpenInspector,
}: TopBarProps) {
  return (
    <header className="topbar">
      <Group className="topbar-left" gap="sm" wrap="nowrap">
        <Group className="brand" gap="xs" wrap="nowrap">
          <ThemeIcon size={30} radius="sm" color="dark" aria-hidden="true">
            <LayoutGrid size={16} strokeWidth={2.2} />
          </ThemeIcon>
          <div className="brand-text">
            <Text className="brand-name">BrickWall</Text>
            <Text className="brand-sub">Kallax × Lego Studio</Text>
          </div>
        </Group>

        <Group className="preset-select-wrap" gap={6} wrap="nowrap">
          <Text size="xs" c="dimmed" fw={500} className="hide-sm">
            Preset
          </Text>
          <Select
            id="preset-select"
            aria-label="Preset layout"
            flex={1}
            miw={0}
            value={activePresetId ?? "custom"}
            onChange={(value) => {
              if (value && value !== "custom") onSelectPreset(value);
            }}
            data={[
              ...PRESET_LAYOUTS.map((p) => ({ value: p.id, label: p.name })),
              ...(activePresetId ? [] : [{ value: "custom", label: "Custom Layout" }]),
            ]}
            styles={{ input: { fontWeight: 600 } }}
          />
        </Group>
      </Group>

      <Group className="topbar-center" gap="xs" wrap="nowrap">
        <ActionIcon
          id="btn-undo"
          title="Undo (Ctrl+Z)"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
        >
          <Undo2 size={15} />
        </ActionIcon>
        <ActionIcon
          id="btn-redo"
          title="Redo (Ctrl+Shift+Z)"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
        >
          <Redo2 size={15} />
        </ActionIcon>

        <SegmentedControl
          className="segmented"
          aria-label="Measurement units"
          value={measurementUnit}
          onChange={(value) => onToggleUnit(value as MeasurementUnit)}
          data={[
            { value: "cm", label: "cm" },
            { value: "in", label: "in" },
          ]}
        />

        <Button
          id="btn-night-preview"
          variant={nightPreview ? "filled" : "default"}
          color={nightPreview ? "dark" : undefined}
          onClick={onToggleNight}
          title="Preview warm LED shelf lighting at dusk"
          aria-label={nightPreview ? "Daylight" : "Night LED preview"}
          aria-pressed={nightPreview}
          leftSection={nightPreview ? <Sun size={14} /> : <Moon size={14} />}
        >
          <span className="hide-sm">{nightPreview ? "Daylight" : "Night LED"}</span>
        </Button>
      </Group>

      <Group className="topbar-right" gap="xs" wrap="nowrap">
        <Button
          id="btn-auto-arrange"
          variant="default"
          onClick={onAutoArrange}
          title="Smartly arrange sets across your Kallax cubbies and top shelves"
          aria-label="Auto-arrange sets"
          leftSection={<Sparkles size={14} />}
        >
          <span className="hide-sm">Auto-Arrange</span>
        </Button>
        <ActionIcon
          id="btn-open-catalog"
          className="mobile-only"
          onClick={onOpenCatalog}
          title="Open catalog"
          aria-label="Open catalog"
        >
          <Box size={15} />
        </ActionIcon>
        <ActionIcon
          id="btn-open-inspector"
          className="mobile-only"
          onClick={onOpenInspector}
          title="Open inspector"
          aria-label="Open inspector"
        >
          <Gauge size={15} />
        </ActionIcon>
        <Menu position="bottom-end" shadow="md" width={190}>
          <Menu.Target>
            <ActionIcon id="btn-plan-menu" title="Plan file" aria-label="Plan file menu">
              <MoreVertical size={15} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item
              id="btn-import-json"
              leftSection={<Upload size={14} />}
              onClick={onImportJson}
            >
              Import plan JSON
            </Menu.Item>
            <Menu.Item
              id="btn-export-json"
              leftSection={<Download size={14} />}
              onClick={onExportJson}
            >
              Export plan JSON
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
        <Button
          id="btn-shopping-list"
          color="dark"
          onClick={onOpenShopping}
          leftSection={<ShoppingBag size={14} />}
        >
          Shopping List
        </Button>
      </Group>
    </header>
  );
}
