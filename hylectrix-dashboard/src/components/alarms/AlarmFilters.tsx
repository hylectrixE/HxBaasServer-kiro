/**
 * Alarm filters component for filtering alarms by severity, status, and type
 */

import React from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  type SelectChangeEvent,
  Paper,
  Typography,
  IconButton,
  Collapse,
} from '@mui/material';
import { 
  FilterList as FilterIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { AlarmSeverity, AlarmStatus } from '../../types/thingsboard';

export interface AlarmFiltersProps {
  severityFilter: AlarmSeverity[];
  statusFilter: AlarmStatus[];
  typeFilter: string[];
  availableTypes: string[];
  onSeverityFilterChange: (severities: AlarmSeverity[]) => void;
  onStatusFilterChange: (statuses: AlarmStatus[]) => void;
  onTypeFilterChange: (types: string[]) => void;
  onClearFilters: () => void;
}

const SEVERITY_OPTIONS = [
  { value: AlarmSeverity.CRITICAL, label: 'Critical' },
  { value: AlarmSeverity.MAJOR, label: 'Major' },
  { value: AlarmSeverity.MINOR, label: 'Minor' },
  { value: AlarmSeverity.WARNING, label: 'Warning' },
  { value: AlarmSeverity.INDETERMINATE, label: 'Indeterminate' },
];

const STATUS_OPTIONS = [
  { value: AlarmStatus.ACTIVE_UNACK, label: 'Active (Unacknowledged)' },
  { value: AlarmStatus.ACTIVE_ACK, label: 'Active (Acknowledged)' },
  { value: AlarmStatus.CLEARED_UNACK, label: 'Cleared (Unacknowledged)' },
  { value: AlarmStatus.CLEARED_ACK, label: 'Cleared (Acknowledged)' },
];

export function AlarmFilters({
  severityFilter,
  statusFilter,
  typeFilter,
  availableTypes,
  onSeverityFilterChange,
  onStatusFilterChange,
  onTypeFilterChange,
  onClearFilters,
}: AlarmFiltersProps) {
  const [expanded, setExpanded] = React.useState(false);

  const handleSeverityChange = (event: SelectChangeEvent<AlarmSeverity[]>) => {
    const value = event.target.value as AlarmSeverity[];
    onSeverityFilterChange(value);
  };

  const handleStatusChange = (event: SelectChangeEvent<AlarmStatus[]>) => {
    const value = event.target.value as AlarmStatus[];
    onStatusFilterChange(value);
  };

  const handleTypeChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value as string[];
    onTypeFilterChange(value);
  };

  const hasActiveFilters = 
    severityFilter.length > 0 || 
    statusFilter.length > 0 || 
    typeFilter.length > 0;

  const activeFilterCount = severityFilter.length + statusFilter.length + typeFilter.length;

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterIcon color="action" />
          <Typography variant="subtitle2">
            Filters
            {activeFilterCount > 0 && (
              <Chip 
                label={activeFilterCount} 
                size="small" 
                color="primary" 
                sx={{ ml: 1, height: 20, fontSize: '0.75rem' }}
              />
            )}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasActiveFilters && (
            <IconButton
              size="small"
              onClick={onClearFilters}
              title="Clear all filters"
            >
              <ClearIcon fontSize="small" />
            </IconButton>
          )}
          <IconButton
            size="small"
            onClick={() => setExpanded(!expanded)}
            title={expanded ? 'Collapse filters' : 'Expand filters'}
          >
            {expanded ? <CollapseIcon /> : <ExpandIcon />}
          </IconButton>
        </Box>
      </Box>

      <Collapse in={expanded}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 2 }}>
          {/* Severity Filter */}
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Severity</InputLabel>
            <Select
              multiple
              value={severityFilter}
              onChange={handleSeverityChange}
              input={<OutlinedInput label="Severity" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip 
                      key={value} 
                      label={SEVERITY_OPTIONS.find(opt => opt.value === value)?.label || value}
                      size="small" 
                    />
                  ))}
                </Box>
              )}
            >
              {SEVERITY_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Status Filter */}
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Status</InputLabel>
            <Select
              multiple
              value={statusFilter}
              onChange={handleStatusChange}
              input={<OutlinedInput label="Status" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip 
                      key={value} 
                      label={STATUS_OPTIONS.find(opt => opt.value === value)?.label || value}
                      size="small" 
                    />
                  ))}
                </Box>
              )}
            >
              {STATUS_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Type Filter */}
          {availableTypes.length > 0 && (
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Type</InputLabel>
              <Select
                multiple
                value={typeFilter}
                onChange={handleTypeChange}
                input={<OutlinedInput label="Type" />}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} size="small" />
                    ))}
                  </Box>
                )}
              >
                {availableTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Box>
      </Collapse>
    </Paper>
  );
}