/**
 * Login page component
 */


import { Box, Typography, Paper } from '@mui/material';

export function LoginPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'grey.50',
      }}
    >
      <Paper sx={{ p: 4, maxWidth: 400, width: '100%' }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Login
        </Typography>
        <Typography variant="body1" align="center">
          Login functionality will be implemented here.
        </Typography>
      </Paper>
    </Box>
  );
}