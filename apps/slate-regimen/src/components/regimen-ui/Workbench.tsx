import React, { useState } from 'react';
import { Plus, Settings, Search, ChevronDown, AlertCircle, Info } from 'lucide-react';

import { Button } from './actions/Button';
import { IconButton } from './actions/IconButton';
import { ToggleButton } from './actions/ToggleButton';
import { ButtonGroup } from './actions/ButtonGroup';
import { TextInput } from './inputs/TextInput';
import { NumberInput } from './inputs/NumberInput';
import { SearchInput } from './inputs/SearchInput';
import { TextArea } from './inputs/TextArea';
import { Select } from './inputs/Select';
import { Checkbox } from './controls/Checkbox';
import { Radio } from './controls/Radio';
import { Switch } from './controls/Switch';
import { Slider } from './controls/Slider';
import { Tabs } from './navigation/Tabs';
import { SegmentedControl } from './navigation/SegmentedControl';
import { Breadcrumb } from './navigation/Breadcrumb';
import { Panel } from './surfaces/Panel';
import { PanelHeader } from './surfaces/PanelHeader';
import { Section } from './surfaces/Section';
import { Card } from './surfaces/Card';
import { CollapsiblePanel } from './surfaces/CollapsiblePanel';
import { Toolbar } from './workspace/Toolbar';
import { ToolbarGroup } from './workspace/ToolbarGroup';
import { Divider } from './workspace/Divider';
import { WorkspaceHeader } from './workspace/WorkspaceHeader';
import { MetricDisplay } from './data/MetricDisplay';
import { PropertyGrid } from './data/PropertyGrid';
import { Badge } from './feedback/Badge';
import { StatusIndicator } from './feedback/StatusIndicator';
import { ProgressBar } from './feedback/ProgressBar';
import { Alert } from './feedback/Alert';
import { Skeleton } from './feedback/Skeleton';
import { Tooltip } from './overlays/Tooltip';
import { ActivityBadge } from './activity/ActivityBadge';
import { ActivityIndicator } from './activity/ActivityIndicator';
import { CapacityIndicator } from './activity/CapacityIndicator';
import { ConflictIndicator } from './activity/ConflictIndicator';
import { LoadingState } from './states/LoadingState';
import { EmptyState } from './states/EmptyState';
import { ErrorState } from './states/ErrorState';

const SECTION_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--regimen-space-4)',
  marginBottom: 'var(--regimen-space-8)',
};

const ROW_STYLE: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--regimen-space-3)',
  alignItems: 'center',
};

function WBSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={SECTION_STYLE}>
      <h2 style={{ fontSize: 'var(--regimen-text-xs)', fontWeight: 600, color: 'var(--regimen-color-text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--regimen-tracking-wide)', borderBottom: '1px solid var(--regimen-color-border)', paddingBottom: 'var(--regimen-space-2)' }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

export const Workbench: React.FC = () => {
  const [tab, setTab] = useState('actions');
  const [toggle, setToggle] = useState(false);
  const [checked, setChecked] = useState(false);
  const [radioVal, setRadioVal] = useState('a');
  const [switchVal, setSwitchVal] = useState(false);
  const [sliderVal, setSliderVal] = useState(40);
  const [searchVal, setSearchVal] = useState('');
  const [segment, setSegment] = useState('day');
  const [textVal, setTextVal] = useState('');
  const [numVal, setNumVal] = useState(0);

  return (
    <div style={{ padding: 'var(--regimen-space-6)', maxWidth: 960, margin: '0 auto', color: 'var(--regimen-color-text)' }}>
      <WorkspaceHeader
        title="regimen-ui Workbench"
        subtitle="Development showcase — all Phase 04 components"
        tabs={
          <Tabs
            tabs={[
              { key: 'actions', label: 'Actions' },
              { key: 'inputs', label: 'Inputs & Controls' },
              { key: 'surfaces', label: 'Surfaces & Nav' },
              { key: 'feedback', label: 'Feedback' },
              { key: 'activity', label: 'Activity & States' },
            ]}
            activeKey={tab}
            onChange={setTab}
          />
        }
      />

      <div style={{ marginTop: 'var(--regimen-space-6)' }}>
        {tab === 'actions' && (
          <>
            <WBSection title="Button — Variants">
              <div style={ROW_STYLE}>
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="success">Success</Button>
                <Button variant="secondary" disabled>Disabled</Button>
                <Button variant="primary" loading>Loading</Button>
              </div>
            </WBSection>
            <WBSection title="Button — Sizes">
              <div style={ROW_STYLE}>
                <Button variant="secondary" size="xs">XSmall</Button>
                <Button variant="secondary" size="sm">Small</Button>
                <Button variant="secondary" size="md">Medium</Button>
                <Button variant="secondary" size="lg">Large</Button>
                <Button variant="secondary" size="xl">XLarge</Button>
              </div>
            </WBSection>
            <WBSection title="Button — With Icons">
              <div style={ROW_STYLE}>
                <Button variant="primary" iconLeft={<Plus size={14} />}>Add Item</Button>
                <Button variant="secondary" iconRight={<ChevronDown size={14} />}>More</Button>
                <IconButton icon={<Settings size={16} />} label="Settings" />
                <IconButton icon={<Settings size={16} />} label="Settings" variant="secondary" />
              </div>
            </WBSection>
            <WBSection title="ButtonGroup & Toggle">
              <div style={ROW_STYLE}>
                <ButtonGroup attached>
                  <Button variant="secondary" size="sm">Day</Button>
                  <Button variant="secondary" size="sm">Week</Button>
                  <Button variant="primary" size="sm">Month</Button>
                </ButtonGroup>
                <ToggleButton pressed={toggle} onChange={setToggle} iconLeft={<Info size={14} />}>
                  {toggle ? 'On' : 'Off'}
                </ToggleButton>
              </div>
            </WBSection>
          </>
        )}

        {tab === 'inputs' && (
          <>
            <WBSection title="Text & Search Inputs">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--regimen-space-4)' }}>
                <TextInput label="Name" placeholder="Enter your name" value={textVal} onChange={e => setTextVal(e.target.value)} />
                <TextInput label="Email" placeholder="email@example.com" required error={textVal.length > 0 && !textVal.includes('@') ? 'Invalid email' : undefined} />
                <SearchInput placeholder="Search…" value={searchVal} onChange={e => setSearchVal(e.target.value)} onClear={() => setSearchVal('')} />
                <NumberInput label="Duration" value={numVal} onChange={e => setNumVal(Number(e.target.value))} unit="min" />
              </div>
            </WBSection>
            <WBSection title="TextArea & Select">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--regimen-space-4)' }}>
                <TextArea label="Notes" placeholder="Add notes…" rows={3} />
                <Select label="Priority" options={[{ value: 'must', label: 'Must' }, { value: 'should', label: 'Should' }, { value: 'nice', label: 'Nice to have' }]} placeholder="Select priority" />
              </div>
            </WBSection>
            <WBSection title="Controls">
              <div style={ROW_STYLE}>
                <Checkbox label="Enable notifications" checked={checked} onChange={e => setChecked(e.target.checked)} />
                <Checkbox label="Indeterminate" indeterminate />
                <Radio label="Option A" name="wb-radio" value="a" checked={radioVal === 'a'} onChange={() => setRadioVal('a')} />
                <Radio label="Option B" name="wb-radio" value="b" checked={radioVal === 'b'} onChange={() => setRadioVal('b')} />
                <Switch label="Dark mode" checked={switchVal} onChange={e => setSwitchVal(e.target.checked)} />
              </div>
              <div>
                <Slider label="Volume" value={sliderVal} onChange={e => setSliderVal(Number(e.target.value))} showValue formatValue={v => `${v}%`} />
              </div>
            </WBSection>
            <WBSection title="SegmentedControl">
              <SegmentedControl
                items={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
                value={segment}
                onChange={setSegment}
              />
            </WBSection>
            <WBSection title="Breadcrumb">
              <Breadcrumb items={[{ label: 'Home' }, { label: 'Settings' }, { label: 'Profile' }]} />
            </WBSection>
          </>
        )}

        {tab === 'surfaces' && (
          <>
            <WBSection title="Panel">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--regimen-space-4)' }}>
                <Panel variant="base">
                  <PanelHeader title="Base Panel" subtitle="Standard surface" actions={<Button size="xs" variant="ghost">Edit</Button>} />
                  <div style={{ padding: 'var(--regimen-space-4)' }}>Panel content</div>
                </Panel>
                <Panel variant="elevated">
                  <PanelHeader title="Elevated Panel" icon={<Settings size={14} />} />
                  <div style={{ padding: 'var(--regimen-space-4)' }}>Elevated surface</div>
                </Panel>
              </div>
            </WBSection>
            <WBSection title="Card">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--regimen-space-3)' }}>
                <Card><p style={{ fontSize: 'var(--regimen-text-sm)' }}>Default card</p></Card>
                <Card selected><p style={{ fontSize: 'var(--regimen-text-sm)' }}>Selected card</p></Card>
                <Card compact onClick={() => {}}><p style={{ fontSize: 'var(--regimen-text-sm)' }}>Interactive card</p></Card>
              </div>
            </WBSection>
            <WBSection title="CollapsiblePanel">
              <CollapsiblePanel title="Section with collapse" defaultOpen>
                <Section title="Subsection" description="This is a subsection inside the collapsible">
                  <p style={{ fontSize: 'var(--regimen-text-sm)', color: 'var(--regimen-color-text-muted)' }}>Content goes here.</p>
                </Section>
              </CollapsiblePanel>
            </WBSection>
            <WBSection title="Toolbar">
              <Toolbar>
                <ToolbarGroup>
                  <IconButton icon={<Plus size={14} />} label="Add" variant="ghost" size="sm" />
                  <Tooltip content="Settings" placement="bottom">
                    <IconButton icon={<Settings size={14} />} label="Settings" variant="ghost" size="sm" />
                  </Tooltip>
                </ToolbarGroup>
                <Divider orientation="vertical" />
                <ToolbarGroup>
                  <Button size="xs" variant="primary">Save</Button>
                </ToolbarGroup>
              </Toolbar>
            </WBSection>
            <WBSection title="PropertyGrid">
              <PropertyGrid rows={[
                { label: 'Activity type', value: 'Habit' },
                { label: 'Duration', value: '30 minutes' },
                { label: 'Streak', value: '12 days' },
                { label: 'Last completed', value: 'Today' },
              ]} />
            </WBSection>
          </>
        )}

        {tab === 'feedback' && (
          <>
            <WBSection title="Badges">
              <div style={ROW_STYLE}>
                <Badge>Default</Badge>
                <Badge variant="info">Info</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="neutral">Neutral</Badge>
                <Badge variant="success" dot>With dot</Badge>
              </div>
            </WBSection>
            <WBSection title="StatusIndicator">
              <div style={ROW_STYLE}>
                <StatusIndicator status="success" label="Online" />
                <StatusIndicator status="warning" label="Degraded" pulse />
                <StatusIndicator status="error" label="Offline" />
                <StatusIndicator status="info" label="Syncing" pulse />
              </div>
            </WBSection>
            <WBSection title="ProgressBar">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--regimen-space-3)' }}>
                <ProgressBar value={65} label="Calendar" color="calendar" showLabel size="sm" />
                <ProgressBar value={40} label="Tasks" color="task" showLabel size="sm" />
                <ProgressBar value={80} label="Habits" color="habit" showLabel size="md" />
                <ProgressBar value={30} label="Projects" color="project" showLabel size="lg" animated />
              </div>
            </WBSection>
            <WBSection title="Alerts">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--regimen-space-3)' }}>
                <Alert variant="info" title="Information">Your data has been saved successfully.</Alert>
                <Alert variant="success">All 12 habits completed today.</Alert>
                <Alert variant="warning" title="Warning" onDismiss={() => {}}>Capacity is at 90%. Consider rescheduling.</Alert>
                <Alert variant="error" title="Error">Failed to sync calendar events.</Alert>
              </div>
            </WBSection>
            <WBSection title="Skeleton">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--regimen-space-2)', maxWidth: 300 }}>
                <Skeleton variant="text" />
                <Skeleton variant="text" lines={3} />
                <div style={ROW_STYLE}>
                  <Skeleton variant="circle" width={40} height={40} />
                  <div style={{ flex: 1 }}><Skeleton variant="text" /></div>
                </div>
              </div>
            </WBSection>
            <WBSection title="MetricDisplay">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--regimen-space-4)' }}>
                <MetricDisplay label="Streak" value={12} unit="days" trend="up" trendValue="+3" size="lg" />
                <MetricDisplay label="Completion" value="87" unit="%" trend="up" trendValue="+5%" size="md" />
                <MetricDisplay label="Capacity" value="6.5" unit="h" trend="flat" trendValue="→" size="md" />
                <MetricDisplay label="Tasks" value={4} trend="down" trendValue="-1" size="sm" />
              </div>
            </WBSection>
          </>
        )}

        {tab === 'activity' && (
          <>
            <WBSection title="ActivityBadge">
              <div style={ROW_STYLE}>
                <ActivityBadge type="calendar" />
                <ActivityBadge type="task" />
                <ActivityBadge type="habit" />
                <ActivityBadge type="project" />
                <ActivityBadge type="automation" />
                <ActivityBadge type="calendar" compact />
                <ActivityBadge type="habit" compact />
              </div>
            </WBSection>
            <WBSection title="ActivityIndicator">
              <div style={ROW_STYLE}>
                <ActivityIndicator type="calendar" size="xs" />
                <ActivityIndicator type="task" size="sm" />
                <ActivityIndicator type="habit" size="md" />
                <ActivityIndicator type="project" size="lg" />
              </div>
            </WBSection>
            <WBSection title="CapacityIndicator">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--regimen-space-3)' }}>
                <CapacityIndicator used={5} total={8} showLabel size="md" />
                <CapacityIndicator used={8} total={8} showLabel size="md" />
                <CapacityIndicator used={9} total={8} showLabel size="md" />
                <CapacityIndicator used={6} total={8} showLabel size="md" segments={{ calendar: 2, task: 2, habit: 1, project: 1 }} />
              </div>
            </WBSection>
            <WBSection title="ConflictIndicator">
              <div style={ROW_STYLE}>
                <ConflictIndicator count={2} />
                <ConflictIndicator count={1} />
                <ConflictIndicator count={3} compact />
              </div>
            </WBSection>
            <WBSection title="States">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--regimen-space-4)' }}>
                <Panel variant="base" padding="none">
                  <LoadingState label="Loading habits…" size="sm" />
                </Panel>
                <Panel variant="base" padding="none">
                  <EmptyState
                    icon={<AlertCircle size={32} />}
                    title="No habits yet"
                    description="Add your first habit to get started."
                    compact
                  />
                </Panel>
                <Panel variant="base" padding="none">
                  <ErrorState
                    message="Failed to load data. Please try again."
                    compact
                  />
                </Panel>
              </div>
            </WBSection>
          </>
        )}
      </div>
    </div>
  );
};
