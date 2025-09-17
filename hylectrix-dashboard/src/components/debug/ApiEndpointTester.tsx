/**
 * Debug component to test API endpoints for customer users
 */

import { useState } from 'react';
import { Box, Button, Typography, Paper, Alert } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { httpClient } from '../../services/httpClient';
import { ApiEndpointDebugger } from '../../utils/apiEndpointDebugger';

export function ApiEndpointTester() {
  const { state } = useAuth();
  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const apiDebugger = new ApiEndpointDebugger(httpClient);

  const addResult = (message: string) => {
    setResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testEndpoints = async () => {
    if (!state.user) {
      addResult('No user logged in');
      return;
    }

    setIsLoading(true);
    setResults([]);

    try {
      // Get current user info
      addResult('Getting current user info...');
      const userInfo = await apiDebugger.getCurrentUserInfo();
      addResult(`User info: ${JSON.stringify(userInfo, null, 2)}`);

      // Get current customer info
      addResult('Getting current customer info...');
      const customerInfo = await apiDebugger.getCurrentCustomerInfo();
      addResult(`Customer info: ${JSON.stringify(customerInfo, null, 2)}`);

      // Test asset endpoints
      addResult('Testing asset endpoints...');
      const assetEndpoint = await apiDebugger.testAssetEndpoints(state.user);
      addResult(`Working asset endpoint: ${assetEndpoint || 'None found'}`);

      // Test dashboard endpoints
      addResult('Testing dashboard endpoints...');
      const dashboardEndpoint = await apiDebugger.testDashboardEndpoints(state.user);
      addResult(`Working dashboard endpoint: ${dashboardEndpoint || 'None found'}`);

      // Test device endpoints
      addResult('Testing device endpoints...');
      const deviceEndpoint = await apiDebugger.testDeviceEndpoints(state.user);
      addResult(`Working device endpoint: ${deviceEndpoint || 'None found'}`);

      // Test alarm endpoints
      addResult('Testing alarm endpoints...');
      const alarmEndpoint = await apiDebugger.testAlarmEndpoints(state.user);
      addResult(`Working alarm endpoint: ${alarmEndpoint || 'None found'}`);

    } catch (error) {
      addResult(`Error during testing: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  if (!state.user) {
    return (
      <Alert severity="warning">
        Please log in to test API endpoints
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        API Endpoint Tester
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Current user: {state.user.email} ({state.user.authority})
        {state.user.customerId && ` - Customer ID: ${state.user.customerId}`}
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Button 
          variant="contained" 
          onClick={testEndpoints}
          disabled={isLoading}
          sx={{ mr: 2 }}
        >
          {isLoading ? 'Testing...' : 'Test Endpoints'}
        </Button>
        <Button 
          variant="outlined" 
          onClick={clearResults}
          disabled={isLoading}
        >
          Clear Results
        </Button>
      </Box>

      {results.length > 0 && (
        <Paper sx={{ p: 2, maxHeight: 400, overflow: 'auto' }}>
          <Typography variant="h6" gutterBottom>
            Test Results:
          </Typography>
          {results.map((result, index) => (
            <Typography 
              key={index} 
              variant="body2" 
              component="pre" 
              sx={{ 
                fontFamily: 'monospace', 
                fontSize: '0.8rem',
                mb: 1,
                whiteSpace: 'pre-wrap'
              }}
            >
              {result}
            </Typography>
          ))}
        </Paper>
      )}
    </Box>
  );
}