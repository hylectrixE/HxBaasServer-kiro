/**
 * Assets management page component
 */

import { Box, Tabs, Tab } from '@mui/material';
import { useState } from 'react';
import { AssetManagement } from '../components/assets';
import { RoleBasedErrorBoundary } from '../components/shared';
import { ApiEndpointTester } from '../components/debug/ApiEndpointTester';
import { useRoles } from '../hooks/useRoles';

function AssetsPage() {
  const [tabValue, setTabValue] = useState(0);
  const { isCustomerUser } = useRoles();

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <RoleBasedErrorBoundary>
      <Box sx={{ height: 'calc(100vh - 120px)', p: 3 }}>
        {!isCustomerUser() ? (
          <>
            <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 2 }}>
              <Tab label="Assets" />
              <Tab label="Debug API" />
            </Tabs>
            
            {tabValue === 0 && <AssetManagement />}
            {tabValue === 1 && <ApiEndpointTester />}
          </>
        ) : (
          <AssetManagement />
        )}
      </Box>
    </RoleBasedErrorBoundary>
  );
}

export default AssetsPage;