/**
 * Virtualized data table component for large datasets
 */

import React, { memo, useMemo } from 'react';
import {
  Box,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableContainer,
  TextField,
  Alert,
  TableSortLabel,
} from '@mui/material';
import { VirtualizedList } from './VirtualizedList';
import type { Column, SortOrder, SortConfig } from './DataTable';

export interface VirtualizedDataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  error?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  emptyMessage?: string;
  rowKey: keyof T;
  onRowClick?: (row: T) => void;
  sortConfig?: SortConfig;
  onSortChange?: (field: string, order: SortOrder) => void;
  height?: number;
  rowHeight?: number;
}

const VirtualizedDataTable = memo(function VirtualizedDataTable<T>({
  columns,
  data,
  loading = false,
  error,
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  emptyMessage = 'No data available',
  rowKey,
  onRowClick,
  sortConfig,
  onSortChange,
  height = 400,
  rowHeight = 53, // Standard MUI table row height
}: VirtualizedDataTableProps<T>) {
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearchChange) {
      onSearchChange(event.target.value);
    }
  };

  const handleSortClick = (columnId: string) => {
    if (!onSortChange) return;
    
    const isCurrentSort = sortConfig?.field === columnId;
    const newOrder: SortOrder = isCurrentSort && sortConfig.order === 'asc' ? 'desc' : 'asc';
    onSortChange(columnId, newOrder);
  };

  const renderTableRow = useMemo(() => {
    return (row: T, _index: number) => (
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          borderBottom: 1,
          borderColor: 'divider',
          cursor: onRowClick ? 'pointer' : 'default',
          '&:hover': onRowClick ? {
            backgroundColor: 'action.hover',
          } : {},
        }}
        onClick={() => onRowClick?.(row)}
      >
        {columns.map((column, columnIndex) => {
          const columnId = String(column.id);
          const value = columnId.includes('.') 
            ? columnId.split('.').reduce((obj: any, key: string) => obj?.[key], row as any)
            : (row as any)[column.id];
          
          return (
            <Box
              key={`${String((row as any)[rowKey])}-${columnIndex}`}
              sx={{
                minWidth: column.minWidth || 120,
                flex: column.minWidth ? `0 0 ${column.minWidth}px` : '1 1 auto',
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: column.align === 'right' ? 'flex-end' : 
                               column.align === 'center' ? 'center' : 'flex-start',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {column.format ? column.format(value, row) : value}
            </Box>
          );
        })}
      </Box>
    );
  }, [columns, rowKey, onRowClick]);

  const keyExtractor = (item: T, index: number) => {
    return String((item as any)[rowKey]) || index;
  };

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      {onSearchChange && (
        <Box sx={{ p: 2 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={handleSearchChange}
            size="small"
          />
        </Box>
      )}

      {error && (
        <Box sx={{ p: 2 }}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}

      <TableContainer>
        {/* Fixed Header */}
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={String(column.id)}
                  align={column.align}
                  style={{ 
                    minWidth: column.minWidth,
                    position: 'sticky',
                    top: 0,
                    zIndex: 1,
                    backgroundColor: 'background.paper',
                  }}
                >
                  {column.sortable && onSortChange ? (
                    <TableSortLabel
                      active={sortConfig?.field === String(column.id)}
                      direction={sortConfig?.field === String(column.id) ? sortConfig.order : 'asc'}
                      onClick={() => handleSortClick(String(column.id))}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
        </Table>

        {/* Virtualized Body */}
        <VirtualizedList
          items={data}
          itemHeight={rowHeight}
          containerHeight={height - 56} // Subtract header height
          renderItem={renderTableRow}
          loading={loading}
          emptyMessage={emptyMessage}
          keyExtractor={keyExtractor}
        />
      </TableContainer>
    </Paper>
  );
}) as <T>(props: VirtualizedDataTableProps<T>) => React.JSX.Element;

export { VirtualizedDataTable };