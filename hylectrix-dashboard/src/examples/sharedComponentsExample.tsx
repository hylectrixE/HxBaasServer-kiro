/**
 * Example demonstrating shared UI components and utilities
 */

import { useState } from 'react';
import { Box, Button, Typography, Container } from '@mui/material';
import {
  DataTable,
  LoadingSpinner,
  ConfirmDialog,
  ErrorState,
  NetworkError,
  ToastProvider,
  useToast,
  useNotifications,
} from '../components/shared';
import { useForm } from '../hooks/useForm';
import { createValidator, commonValidators } from '../utils/validation';

// Sample data for DataTable
interface SampleData {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

const sampleData: SampleData[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    status: 'active',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    status: 'inactive',
    createdAt: '2024-01-10',
  },
  {
    id: '3',
    name: 'Bob Johnson',
    email: 'bob@example.com',
    status: 'active',
    createdAt: '2024-01-20',
  },
];

function DataTableExample() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [searchValue, setSearchValue] = useState('');
  const [sortConfig, setSortConfig] = useState<{ field: string; order: 'asc' | 'desc' }>({
    field: 'name',
    order: 'asc',
  });

  const columns = [
    {
      id: 'name' as keyof SampleData,
      label: 'Name',
      sortable: true,
    },
    {
      id: 'email' as keyof SampleData,
      label: 'Email',
      sortable: true,
    },
    {
      id: 'status' as keyof SampleData,
      label: 'Status',
      format: (value: string) => (
        <Box
          sx={{
            px: 1,
            py: 0.5,
            borderRadius: 1,
            bgcolor: value === 'active' ? 'success.light' : 'warning.light',
            color: value === 'active' ? 'success.dark' : 'warning.dark',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
          }}
        >
          {value}
        </Box>
      ),
    },
    {
      id: 'createdAt' as keyof SampleData,
      label: 'Created',
      sortable: true,
    },
  ];

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        DataTable with Sorting and Pagination
      </Typography>
      <DataTable
        columns={columns}
        data={sampleData}
        totalCount={sampleData.length}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        rowKey="id"
        sortConfig={sortConfig}
        onSortChange={(field, order) => setSortConfig({ field, order })}
        onRowClick={(row) => console.log('Clicked row:', row)}
      />
    </Box>
  );
}

function LoadingExample() {
  const [loading, setLoading] = useState(false);

  const simulateLoading = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Loading Spinner
      </Typography>
      <Button onClick={simulateLoading} disabled={loading}>
        Simulate Loading
      </Button>
      {loading && (
        <Box sx={{ mt: 2 }}>
          <LoadingSpinner message="Loading data..." />
        </Box>
      )}
    </Box>
  );
}

function ConfirmDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Confirm Dialog
      </Typography>
      <Button onClick={() => setOpen(true)} color="error">
        Delete Item
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete Item"
        message="Are you sure you want to delete this item? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        severity="error"
        onConfirm={() => {
          console.log('Item deleted');
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </Box>
  );
}

function ErrorStateExample() {
  const [errorType, setErrorType] = useState<'none' | 'generic' | 'network' | 'unauthorized'>('none');

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Error States
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Button onClick={() => setErrorType('generic')}>Generic Error</Button>
        <Button onClick={() => setErrorType('network')}>Network Error</Button>
        <Button onClick={() => setErrorType('unauthorized')}>Unauthorized</Button>
        <Button onClick={() => setErrorType('none')}>Clear</Button>
      </Box>
      
      {errorType === 'generic' && (
        <ErrorState
          title="Something went wrong"
          message="An unexpected error occurred while processing your request."
          onRetry={() => setErrorType('none')}
          variant="card"
        />
      )}
      
      {errorType === 'network' && (
        <NetworkError
          onRetry={() => setErrorType('none')}
          variant="card"
        />
      )}
      
      {errorType === 'unauthorized' && (
        <ErrorState
          title="Access Denied"
          message="You don't have permission to access this resource."
          variant="card"
          severity="warning"
        />
      )}
    </Box>
  );
}

function ToastExample() {
  const toast = useToast();
  const notifications = useNotifications();

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Notification Toasts
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button onClick={() => toast.showSuccess('Operation completed successfully!')}>
          Success Toast
        </Button>
        <Button onClick={() => toast.showError('Something went wrong!')}>
          Error Toast
        </Button>
        <Button onClick={() => toast.showWarning('Please check your input.')}>
          Warning Toast
        </Button>
        <Button onClick={() => toast.showInfo('Here is some information.')}>
          Info Toast
        </Button>
        <Button onClick={() => notifications.notifyApiError(new Error('API request failed'))}>
          API Error
        </Button>
        <Button onClick={() => toast.clearAllToasts()}>
          Clear All
        </Button>
      </Box>
    </Box>
  );
}

function FormValidationExample() {
  const form = useForm({
    initialValues: {
      name: '',
      email: '',
      age: '',
    },
    validators: {
      name: commonValidators.required(),
      email: commonValidators.email(),
      age: createValidator().required().min(18, 'Must be at least 18 years old'),
    },
    onSubmit: (values) => {
      console.log('Form submitted:', values);
    },
  });

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Form Validation
      </Typography>
      <Box component="form" onSubmit={form.handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 400 }}>
        <Box>
          <input
            type="text"
            placeholder="Name"
            value={form.values.name}
            onChange={form.handleChange('name')}
            onBlur={form.handleBlur('name')}
            style={{
              width: '100%',
              padding: '8px',
              border: form.errors.name ? '1px solid red' : '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
          {form.errors.name && (
            <Typography variant="caption" color="error">
              {form.errors.name}
            </Typography>
          )}
        </Box>
        
        <Box>
          <input
            type="email"
            placeholder="Email"
            value={form.values.email}
            onChange={form.handleChange('email')}
            onBlur={form.handleBlur('email')}
            style={{
              width: '100%',
              padding: '8px',
              border: form.errors.email ? '1px solid red' : '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
          {form.errors.email && (
            <Typography variant="caption" color="error">
              {form.errors.email}
            </Typography>
          )}
        </Box>
        
        <Box>
          <input
            type="number"
            placeholder="Age"
            value={form.values.age}
            onChange={form.handleChange('age')}
            onBlur={form.handleBlur('age')}
            style={{
              width: '100%',
              padding: '8px',
              border: form.errors.age ? '1px solid red' : '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
          {form.errors.age && (
            <Typography variant="caption" color="error">
              {form.errors.age}
            </Typography>
          )}
        </Box>
        
        <Button
          type="submit"
          variant="contained"
          disabled={!form.isValid || form.isSubmitting}
        >
          {form.isSubmitting ? 'Submitting...' : 'Submit'}
        </Button>
      </Box>
    </Box>
  );
}

function SharedComponentsExampleContent() {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 4 }}>
        Shared UI Components and Utilities
      </Typography>
      
      <DataTableExample />
      <LoadingExample />
      <ConfirmDialogExample />
      <ErrorStateExample />
      <ToastExample />
      <FormValidationExample />
    </Container>
  );
}

export function SharedComponentsExample() {
  return (
    <ToastProvider>
      <SharedComponentsExampleContent />
    </ToastProvider>
  );
}