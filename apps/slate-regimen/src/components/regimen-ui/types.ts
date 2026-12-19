export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
export type ActivityType = 'calendar' | 'task' | 'habit' | 'project' | 'automation';
export type Priority = 'must' | 'should' | 'nice';
export type StatusLevel = 'info' | 'success' | 'warning' | 'error' | 'neutral';

export interface BaseProps {
  className?: string;
  id?: string;
  'data-testid'?: string;
}

export interface LabeledProps extends BaseProps {
  label?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
}
