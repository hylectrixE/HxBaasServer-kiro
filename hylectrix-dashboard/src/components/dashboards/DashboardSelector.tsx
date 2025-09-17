/**
 * Dashboard selection and management interface component
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Alert,
  Skeleton,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Search as SearchIcon,
  Dashboard as DashboardIcon,
  Visibility as ViewIcon,
  Public as PublicIcon,
  Lock as PrivateIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/instances';
import type { DashboardInfo } from '../../types/thingsboard';
import type { PageLink, PageData } from '../../types/api';

interface DashboardSelectorProps {
  onDashboardSelect: (dashboardId: string, dashboard: DashboardInfo) => void;
  selectedDashboardId?: string;
  showPublicOnly?: boolean;
  maxHeight?: string | number;
}

interface DashboardFilters {
  search: string;
  sortBy: 'title' | 'createdTime';
  sortOrder: 'asc' | 'desc';
}

export function DashboardSelector({
  onDashboardSelect,
  selectedDashboardId,
  showPublicOnly = false,
  maxHeight = '600px',
}: DashboardSelectorProps) {
  const { state: authState } = useAuth();
  const [dashboards, setDashboards] = useState<DashboardInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalElements, setTotalElements] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<DashboardFilters>({
    search: '',
    sortBy: 'title',
    sortOrder: 'asc',
  });

  const pageSize = 12;

  // Load dashboards with pagination and filtering
  const loadDashboards = useCallback(async (page: number = 1) => {
    if (!authState.isAuthenticated) {
      setError('Authentication required');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const pageLink: PageLink = {
        page: page - 1, // ThingsBoard uses 0-based pagination
        pageSize,
        textSearch: filters.search || undefined,
        sortOrder: filters.sortOrder.toUpperCase() as 'ASC' | 'DESC',
      };

      const response: PageData<DashboardInfo> = await dashboardService.getDashboards(pageLink, authState.user || undefined);

      // Filter public dashboards if required
      let filteredDashboards = response.data;
      if (showPublicOnly) {
        filteredDashboards = response.data.filter(dashboard =>
          dashboard.publicCustomers && dashboard.publicCustomers.length > 0
        );
      }

      setDashboards(filteredDashboards);
      setTotalElements(response.totalElements);
      setCurrentPage(page);
    } catch (err) {
      const error = err as Error;
      let errorMessage = `Failed to load dashboards: ${error.message}`;

      // Provide more specific error messages for common issues
      if (error.message.includes('403') || error.message.includes('Forbidden')) {
        errorMessage = 'Access denied. You may not have permission to view dashboards, or you need to be assigned to a customer.';
      } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        errorMessage = 'Authentication expired. Please log in again.';
      } else if (error.message.includes('Network Error') || !navigator.onLine) {
        errorMessage = 'Network error. Please check your internet connection and try again.';
      } else if (error.message.includes('404') || error.message.includes('Not Found')) {
        errorMessage = 'Dashboard endpoint not found. Please check your HylectrxE server configuration.';
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [authState.isAuthenticated, filters, showPublicOnly]);

  // Handle search input change
  const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({
      ...prev,
      search: event.target.value,
    }));
  }, []);

  // Handle sort change
  const handleSortChange = useCallback((field: keyof DashboardFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  // Handle page change
  const handlePageChange = useCallback((_: React.ChangeEvent<unknown>, page: number) => {
    loadDashboards(page);
  }, [loadDashboards]);

  // Handle dashboard selection
  const handleDashboardSelect = useCallback((dashboard: DashboardInfo) => {
    onDashboardSelect(dashboard.id.id, dashboard);
  }, [onDashboardSelect]);

  // Check if dashboard is public
  const isDashboardPublic = useCallback((dashboard: DashboardInfo): boolean => {
    return !!(dashboard.publicCustomers && dashboard.publicCustomers.length > 0);
  }, []);

  // Get dashboard status chip
  const getDashboardStatusChip = useCallback((dashboard: DashboardInfo) => {
    const isPublic = isDashboardPublic(dashboard);
    return (
      <Chip
        size="small"
        icon={isPublic ? <PublicIcon /> : <PrivateIcon />}
        label={isPublic ? 'Public' : 'Private'}
        color={isPublic ? 'success' : 'default'}
        variant="outlined"
      />
    );
  }, [isDashboardPublic]);

  // Load dashboards on component mount and filter changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadDashboards(1);
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [loadDashboards]);

  // Render loading skeleton
  const renderLoadingSkeleton = () => (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: {
        xs: '1fr',
        sm: 'repeat(auto-fill, minmax(250px, 1fr))',
        md: 'repeat(auto-fill, minmax(280px, 1fr))',
        lg: 'repeat(auto-fill, minmax(300px, 1fr))',
      },
      gap: 2,
      width: '100%',
      px: 0,
    }}>
      {Array.from({ length: pageSize }).map((_, index) => (
        <Card key={index}>
          <CardContent>
            <Skeleton variant="text" width="80%" height={32} />
            <Skeleton variant="text" width="60%" height={20} />
            <Skeleton variant="rectangular" width="100%" height={20} sx={{ mt: 1 }} />
          </CardContent>
          <CardActions>
            <Skeleton variant="rectangular" width={80} height={36} />
          </CardActions>
        </Card>
      ))}
    </Box>
  );

  // Render dashboard card
  const renderDashboardCard = (dashboard: DashboardInfo) => {
    const isSelected = selectedDashboardId === dashboard.id.id;

    return (
      <Card
        key={dashboard.id.id}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          cursor: 'pointer',
          border: isSelected ? 2 : 1,
          borderColor: isSelected ? 'primary.main' : 'divider',
          '&:hover': {
            boxShadow: 2,
          },
        }}
        onClick={() => handleDashboardSelect(dashboard)}
      >
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <DashboardIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6" component="h3" noWrap>
              {dashboard.title}
            </Typography>
          </Box>

          {dashboard.description && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {dashboard.description}
            </Typography>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {getDashboardStatusChip(dashboard)}
            {dashboard.assignedCustomers && dashboard.assignedCustomers.length > 0 && (
              <Chip
                size="small"
                label={`${dashboard.assignedCustomers.length} customers`}
                variant="outlined"
              />
            )}
          </Box>
        </CardContent>

        <CardActions>
          <Button
            size="small"
            startIcon={<ViewIcon />}
            variant={isSelected ? 'contained' : 'outlined'}
            fullWidth
          >
            {isSelected ? 'Selected' : 'Select'}
          </Button>
        </CardActions>
      </Card>
    );
  };

  return (
    <Box sx={{
      height: maxHeight,
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      p: 2,
    }}>
      {/* Filters and Search */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' },
          gap: 2,
          alignItems: 'center',
          width: '100%',
          maxWidth: '100%',
        }}>
          <TextField
            fullWidth
            placeholder="Search dashboards..."
            value={filters.search}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />

          <FormControl fullWidth>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={filters.sortBy}
              label="Sort By"
              onChange={(e) => handleSortChange('sortBy', e.target.value)}
            >
              <MenuItem value="title">Title</MenuItem>
              <MenuItem value="createdTime">Created Date</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Order</InputLabel>
            <Select
              value={filters.sortOrder}
              label="Order"
              onChange={(e) => handleSortChange('sortOrder', e.target.value)}
            >
              <MenuItem value="asc">Ascending</MenuItem>
              <MenuItem value="desc">Descending</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Dashboard Grid */}
      <Box sx={{
        flexGrow: 1,
        overflow: 'auto',
        width: '100%',
        maxWidth: '100%',
      }}>
        {isLoading ? (
          renderLoadingSkeleton()
        ) : dashboards.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <DashboardIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No dashboards found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {filters.search ? 'Try adjusting your search criteria' : 'No dashboards available'}
            </Typography>
          </Box>
        ) : (
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(auto-fill, minmax(250px, 1fr))',
              md: 'repeat(auto-fill, minmax(280px, 1fr))',
              lg: 'repeat(auto-fill, minmax(300px, 1fr))',
            },
            gap: 2,
            width: '100%',
            px: 0,
          }}>
            {dashboards.map(renderDashboardCard)}
          </Box>
        )}
      </Box>

      {/* Pagination */}
      {totalElements > pageSize && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination
            count={Math.ceil(totalElements / pageSize)}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
          />
        </Box>
      )}
    </Box>
  );
}