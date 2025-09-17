/**
 * Devices management page component
 */


import { Box } from '@mui/material';
import { DeviceManagement } from '../components/devices';

function DevicesPage() {
  return (
    <Box sx={{ p: 3 }}>
      <DeviceManagement />
    </Box>
  );
}

export default DevicesPage;