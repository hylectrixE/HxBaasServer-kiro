/**
 * Alarms monitoring page component
 */

import { Box, Typography } from '@mui/material';
import { AlarmList } from '../components/alarms';

function AlarmsPage() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Alarm Monitoring
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Monitor and manage alarms from your HylectrixE devices and assets.
      </Typography>
      
      <AlarmList
        autoRefresh={true}
        refreshInterval={30000}
        showFilters={true}
        showBulkActions={true}
        height="calc(100vh - 200px)"
      />
    </Box>
  );
}

export default AlarmsPage;