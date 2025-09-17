/**
 * Settings page component
 */

import { useState } from 'react';
import { Box, Typography, Paper, Tabs, Tab } from '@mui/material';
import { ScrollTest } from '../components/debug/ScrollTest';

function SettingsPage() {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Settings
      </Typography>
      
      <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 3 }}>
        <Tab label="General Settings" />
        <Tab label="Scroll Test" />
      </Tabs>

      {tabValue === 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="body1">
            Application settings will be implemented here.
          </Typography>
        </Paper>
      )}

      {tabValue === 1 && <ScrollTest />}
    </Box>
  );
}

export default SettingsPage;