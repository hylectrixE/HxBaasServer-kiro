/**
 * Shared components exports
 */

export { DataTable } from './DataTable';
export type { DataTableProps, Column, SortOrder, SortConfig } from './DataTable';

export { VirtualizedList } from './VirtualizedList';
export type { VirtualizedListProps } from './VirtualizedList';

export { VirtualizedDataTable } from './VirtualizedDataTable';
export type { VirtualizedDataTableProps } from './VirtualizedDataTable';

export { ConfirmDialog } from './ConfirmDialog';
export type { ConfirmDialogProps } from './ConfirmDialog';

export { LoadingSpinner } from './LoadingSpinner';
export type { LoadingSpinnerProps } from './LoadingSpinner';

export { 
  ErrorState, 
  NetworkError, 
  UnauthorizedError, 
  NotFoundError 
} from './ErrorState';
export type { 
  ErrorStateProps, 
  NetworkErrorProps, 
  UnauthorizedErrorProps, 
  NotFoundErrorProps 
} from './ErrorState';

export { 
  ToastProvider, 
  useToast, 
  useNotifications 
} from './NotificationToast';
export type { Toast } from './NotificationToast';

export { NotificationArea } from './NotificationArea';
export { NotificationButton } from './NotificationButton';
export { ThemeToggle } from './ThemeToggle';
export type { SystemNotification } from './NotificationArea';

export { RoleBasedErrorBoundary } from './RoleBasedErrorBoundary';