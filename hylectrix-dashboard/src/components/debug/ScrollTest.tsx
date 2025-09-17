/**
 * Scroll test component to verify scrolling functionality
 */

import { Box, Typography, Paper, Button } from '@mui/material';

export function ScrollTest() {
  const generateContent = () => {
    const items = [];
    for (let i = 1; i <= 50; i++) {
      items.push(
        <Paper key={i} sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6">Section {i}</Typography>
          <Typography variant="body1">
            This is section {i} of the scroll test. This content is designed to test
            whether the page scrolls properly when there is more content than can fit
            in the viewport. Each section contains enough text to demonstrate the
            scrolling behavior and ensure that all content is accessible to users.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
            tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
            veniam, quis nostrud exercitation ullamco laboris.
          </Typography>
        </Paper>
      );
    }
    return items;
  };

  const scrollToTop = () => {
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
      mainContent.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToBottom = () => {
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
      mainContent.scrollTo({ top: mainContent.scrollHeight, behavior: 'smooth' });
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Scroll Test Page
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        This page contains multiple sections to test scrolling functionality.
        Use the buttons below to test programmatic scrolling.
      </Typography>

      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <Button variant="contained" onClick={scrollToTop}>
          Scroll to Top
        </Button>
        <Button variant="outlined" onClick={scrollToBottom}>
          Scroll to Bottom
        </Button>
      </Box>

      {generateContent()}

      <Paper sx={{ p: 3, bgcolor: 'success.light', color: 'success.contrastText' }}>
        <Typography variant="h6">End of Content</Typography>
        <Typography variant="body1">
          If you can see this section, scrolling is working correctly!
        </Typography>
        <Button 
          variant="contained" 
          onClick={scrollToTop}
          sx={{ mt: 2, bgcolor: 'success.dark' }}
        >
          Back to Top
        </Button>
      </Paper>
    </Box>
  );
}