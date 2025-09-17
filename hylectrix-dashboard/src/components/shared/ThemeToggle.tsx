/**
 * Theme toggle component for switching between light and dark modes
 */

import { IconButton } from '@mui/material';
import { 
  LightMode as LightModeIcon, 
  DarkMode as DarkModeIcon 
} from '@mui/icons-material';
import { useTheme } from '../../contexts/ThemeContext';

export function ThemeToggle() {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <IconButton
      onClick={toggleTheme}
      sx={{ 
        mr: 1,
        color: 'text.primary',
        '&:hover': {
          backgroundColor: 'action.hover',
        },
      }}
      title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {isDarkMode ? (
        <LightModeIcon sx={{ fontSize: '1.5rem' }} />
      ) : (
        <DarkModeIcon sx={{ fontSize: '1.5rem' }} />
      )}
    </IconButton>
  );
}