/* ── Types ────────────────────────────────────────────────────────────── */
export type { Size, Variant, ActivityType, Priority, StatusLevel, BaseProps, LabeledProps } from './types';

/* ── Actions ──────────────────────────────────────────────────────────── */
export { Button } from './actions/Button';
export { IconButton } from './actions/IconButton';
export { ToggleButton } from './actions/ToggleButton';
export { ButtonGroup } from './actions/ButtonGroup';
export { SplitButton } from './actions/SplitButton';

/* ── Inputs ───────────────────────────────────────────────────────────── */
export { TextInput } from './inputs/TextInput';
export { NumberInput } from './inputs/NumberInput';
export { SearchInput } from './inputs/SearchInput';
export { TextArea } from './inputs/TextArea';
export { Select } from './inputs/Select';
export type { SelectOption } from './inputs/Select';

/* ── Controls ─────────────────────────────────────────────────────────── */
export { Checkbox } from './controls/Checkbox';
export { Radio } from './controls/Radio';
export { Switch } from './controls/Switch';
export { Slider } from './controls/Slider';

/* ── Navigation ───────────────────────────────────────────────────────── */
export { Tabs } from './navigation/Tabs';
export type { TabItem } from './navigation/Tabs';
export { SegmentedControl } from './navigation/SegmentedControl';
export type { SegmentItem } from './navigation/SegmentedControl';
export { Breadcrumb } from './navigation/Breadcrumb';
export type { BreadcrumbItem } from './navigation/Breadcrumb';

/* ── Surfaces ─────────────────────────────────────────────────────────── */
export { Panel } from './surfaces/Panel';
export { PanelHeader } from './surfaces/PanelHeader';
export { Section } from './surfaces/Section';
export { Card } from './surfaces/Card';
export { CollapsiblePanel } from './surfaces/CollapsiblePanel';

/* ── Workspace ────────────────────────────────────────────────────────── */
export { Toolbar } from './workspace/Toolbar';
export { ToolbarGroup } from './workspace/ToolbarGroup';
export { Divider } from './workspace/Divider';
export { ResizeHandle } from './workspace/ResizeHandle';
export { WorkspaceHeader } from './workspace/WorkspaceHeader';

/* ── Data ─────────────────────────────────────────────────────────────── */
export { DataTable } from './data/DataTable';
export type { TableColumn } from './data/DataTable';
export { MetricDisplay } from './data/MetricDisplay';
export { PropertyGrid } from './data/PropertyGrid';
export type { PropertyRow } from './data/PropertyGrid';
export { TreeTable } from './data/TreeTable';
export type { TreeNode } from './data/TreeTable';

/* ── Feedback ─────────────────────────────────────────────────────────── */
export { Badge } from './feedback/Badge';
export { StatusIndicator } from './feedback/StatusIndicator';
export { ProgressBar } from './feedback/ProgressBar';
export { Alert } from './feedback/Alert';
export { Skeleton } from './feedback/Skeleton';

/* ── Overlays ─────────────────────────────────────────────────────────── */
export { Tooltip } from './overlays/Tooltip';
export { Dialog } from './overlays/Dialog';
export { DropdownMenu } from './overlays/DropdownMenu';
export type { DropdownMenuItem, DropdownSeparator } from './overlays/DropdownMenu';
export { ContextMenu } from './overlays/ContextMenu';
export { Popover } from './overlays/Popover';

/* ── Scheduling ───────────────────────────────────────────────────────── */
export { DateInput } from './scheduling/DateInput';
export { TimeInput } from './scheduling/TimeInput';
export { DateRangeControl } from './scheduling/DateRangeControl';
export { DurationInput } from './scheduling/DurationInput';

/* ── Activity ─────────────────────────────────────────────────────────── */
export { ActivityBadge } from './activity/ActivityBadge';
export { ActivityIndicator } from './activity/ActivityIndicator';
export { CapacityIndicator } from './activity/CapacityIndicator';
export { ConflictIndicator } from './activity/ConflictIndicator';

/* ── States ───────────────────────────────────────────────────────────── */
export { LoadingState } from './states/LoadingState';
export { EmptyState } from './states/EmptyState';
export { ErrorState } from './states/ErrorState';

/* ── Icons ────────────────────────────────────────────────────────────── */
export { Icon, iconRegistry } from './icons';
export type { IconName, IconSize } from './icons';
