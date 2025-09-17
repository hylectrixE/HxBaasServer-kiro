/**
 * Simple user profile page component for testing
 */

import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Avatar,
  Divider,
  Chip,
  Alert,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Business as BusinessIcon,
  Security as SecurityIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

function ProfilePageSimple() {
  const { state } = useAuth();
  const { user } = state;
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: '',
  });

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: '',
    });
  };

  const handleSave = () => {
    // TODO: Implement profile update
    console.log('Saving profile:', formData);
    setIsEditing(false);
  };

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const getAuthorityColor = (authority: string) => {
    switch (authority) {
      case 'SYS_ADMIN':
        return 'error';
      case 'TENANT_ADMIN':
        return 'warning';
      case 'CUSTOMER_USER':
        return 'primary';
      default:
        return 'default';
    }
  };

  const getAuthorityLabel = (authority: string) => {
    switch (authority) {
      case 'SYS_ADMIN':
        return 'System Administrator';
      case 'TENANT_ADMIN':
        return 'Tenant Administrator';
      case 'CUSTOMER_USER':
        return 'Customer User';
      default:
        return authority;
    }
  };

  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          User information not available. Please log in again.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, minHeight: '100%' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Profile
      </Typography>

      <Grid container spacing={3}>
        {/* Profile Information */}
        <Grid xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar sx={{ width: 64, height: 64, mr: 2, bgcolor: 'primary.main' }}>
                <PersonIcon sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography variant="h5">
                  {user.firstName || user.lastName 
                    ? `${user.firstName} ${user.lastName}`.trim()
                    : user.email
                  }
                </Typography>
                <Chip
                  label={getAuthorityLabel(user.authority)}
                  color={getAuthorityColor(user.authority) as any}
                  size="small"
                  sx={{ mt: 1 }}
                />
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              <Grid xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={isEditing ? formData.firstName : user.firstName}
                  onChange={handleInputChange('firstName')}
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={isEditing ? formData.lastName : user.lastName}
                  onChange={handleInputChange('lastName')}
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
                />
              </Grid>
              <Grid xs={12}>
                <TextField
                  fullWidth
                  label="Email"
                  value={isEditing ? formData.email : user.email}
                  onChange={handleInputChange('email')}
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
                  InputProps={{
                    startAdornment: <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid xs={12}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={isEditing ? formData.phone : ''}
                  onChange={handleInputChange('phone')}
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
                  placeholder="Enter phone number"
                  InputProps={{
                    startAdornment: <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              {!isEditing ? (
                <Button variant="contained" onClick={handleEdit}>
                  Edit Profile
                </Button>
              ) : (
                <>
                  <Button variant="contained" onClick={handleSave}>
                    Save Changes
                  </Button>
                  <Button variant="outlined" onClick={handleCancel}>
                    Cancel
                  </Button>
                </>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Account Information */}
        <Grid xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <SecurityIcon sx={{ mr: 1 }} />
              Account Information
            </Typography>
            
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                User ID
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                {user.id}
              </Typography>
            </Box>

            {user.tenantId && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Tenant ID
                </Typography>
                <Typography variant="body1" sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                  {user.tenantId}
                </Typography>
              </Box>
            )}

            {user.customerId && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <BusinessIcon sx={{ mr: 0.5, fontSize: 16 }} />
                  Customer ID
                </Typography>
                <Typography variant="body1" sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                  {user.customerId}
                </Typography>
              </Box>
            )}

            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Authority Level
              </Typography>
              <Chip
                label={getAuthorityLabel(user.authority)}
                color={getAuthorityColor(user.authority) as any}
                size="small"
              />
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ProfilePageSimple;