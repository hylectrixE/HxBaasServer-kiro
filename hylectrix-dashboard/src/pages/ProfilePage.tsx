/**
 * User profile page component
 */

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Avatar,
  Divider,
  Chip,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Business as BusinessIcon,
  Security as SecurityIcon,
  Phone as PhoneIcon,
  Schedule as ScheduleIcon,
  Dashboard as DashboardIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/instances';
import type { User, UserSettings } from '../types/auth';

function ProfilePage() {
  const { state } = useAuth();
  const { user } = state;
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userDetails, setUserDetails] = useState<User | null>(null);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [settingsData, setSettingsData] = useState({
    language: 'en',
    unitSystem: 'metric',
    hideHomeDashboardToolbar: false,
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordPolicy, setPasswordPolicy] = useState<any>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Load additional user information
  const loadUserDetails = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch current user details and settings
      const [currentUser, settings] = await Promise.all([
        userService.getCurrentUser(),
        userService.getUserSettings().catch(() => null), // Settings might not exist
      ]);

      setUserDetails(currentUser);
      setUserSettings(settings);

      // Update form data with fresh user data
      setFormData({
        firstName: currentUser.firstName || '',
        lastName: currentUser.lastName || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
      });

      // Update settings data
      if (settings) {
        setSettingsData({
          language: settings.general?.language || 'en',
          unitSystem: settings.general?.unitSystem || 'metric',
          hideHomeDashboardToolbar: settings.homeDashboard?.hideToolbar || false,
        });
      }

      // Load password policy
      try {
        const policy = await userService.getUserPasswordPolicy();
        setPasswordPolicy(policy);
      } catch (err) {
        console.warn('Failed to load password policy:', err);
      }
    } catch (err) {
      console.error('Failed to load user details:', err);
      setError('Failed to load additional user details. Basic profile information is still available.');
    } finally {
      setLoading(false);
    }
  };

  // Initialize form data with current user on mount
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
      });
      // Load additional details on mount
      loadUserDetails();
    }
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    const currentUser = userDetails || user;
    setFormData({
      firstName: currentUser?.firstName || '',
      lastName: currentUser?.lastName || '',
      email: currentUser?.email || '',
      phone: currentUser?.phone || '',
    });

    if (userSettings) {
      setSettingsData({
        language: userSettings.general?.language || 'en',
        unitSystem: userSettings.general?.unitSystem || 'metric',
        hideHomeDashboardToolbar: userSettings.homeDashboard?.hideToolbar || false,
      });
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError(null);

      const currentUser = userDetails || user;
      if (!currentUser) throw new Error('No user data available');

      // Update user profile
      const updatedUser = await userService.updateUser({
        ...currentUser,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
      });

      // Update user settings
      const updatedSettings = {
        ...userSettings,
        general: {
          ...userSettings?.general,
          language: settingsData.language,
          unitSystem: settingsData.unitSystem,
        },
        homeDashboard: {
          ...userSettings?.homeDashboard,
          hideToolbar: settingsData.hideHomeDashboardToolbar,
        },
      };

      await userService.updateUserSettings(updatedSettings);

      setUserDetails(updatedUser);
      setUserSettings(updatedSettings);
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
      setError('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSettingsChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement> | any) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setSettingsData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePasswordChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
    setPasswordError(null);
    setPasswordSuccess(false);
  };

  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];
    if (!passwordPolicy) return errors;

    if (password.length < (passwordPolicy.minimumLength || 6)) {
      errors.push(`Password must be at least ${passwordPolicy.minimumLength || 6} characters long`);
    }
    if (passwordPolicy.maximumLength && password.length > passwordPolicy.maximumLength) {
      errors.push(`Password must be no more than ${passwordPolicy.maximumLength} characters long`);
    }
    if (passwordPolicy.minimumUppercaseLetters) {
      const uppercaseCount = (password.match(/[A-Z]/g) || []).length;
      if (uppercaseCount < passwordPolicy.minimumUppercaseLetters) {
        errors.push(`Password must contain at least ${passwordPolicy.minimumUppercaseLetters} uppercase letter(s)`);
      }
    }
    if (passwordPolicy.minimumLowercaseLetters) {
      const lowercaseCount = (password.match(/[a-z]/g) || []).length;
      if (lowercaseCount < passwordPolicy.minimumLowercaseLetters) {
        errors.push(`Password must contain at least ${passwordPolicy.minimumLowercaseLetters} lowercase letter(s)`);
      }
    }
    if (passwordPolicy.minimumDigits) {
      const digitCount = (password.match(/[0-9]/g) || []).length;
      if (digitCount < passwordPolicy.minimumDigits) {
        errors.push(`Password must contain at least ${passwordPolicy.minimumDigits} digit(s)`);
      }
    }
    if (passwordPolicy.minimumSpecialCharacters) {
      const specialCount = (password.match(/[^A-Za-z0-9]/g) || []).length;
      if (specialCount < passwordPolicy.minimumSpecialCharacters) {
        errors.push(`Password must contain at least ${passwordPolicy.minimumSpecialCharacters} special character(s)`);
      }
    }
    if (!passwordPolicy.allowWhitespaces && /\s/.test(password)) {
      errors.push('Password cannot contain whitespaces');
    }

    return errors;
  };

  const handleChangePassword = async () => {
    try {
      setIsChangingPassword(true);
      setPasswordError(null);

      // Validate inputs
      if (!passwordData.currentPassword) {
        setPasswordError('Current password is required');
        return;
      }
      if (!passwordData.newPassword) {
        setPasswordError('New password is required');
        return;
      }
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        setPasswordError('New password and confirmation do not match');
        return;
      }

      // Validate new password against policy
      const validationErrors = validatePassword(passwordData.newPassword);
      if (validationErrors.length > 0) {
        setPasswordError(validationErrors.join('. '));
        return;
      }

      // Call API to change password
      await userService.changePassword(passwordData.currentPassword, passwordData.newPassword);

      // Success
      setPasswordSuccess(true);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err: any) {
      console.error('Failed to change password:', err);
      setPasswordError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const formatTimestamp = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleString();
  };

  const extractId = (id: string | { id: string; entityType: string } | undefined): string => {
    if (!id) return 'N/A';
    if (typeof id === 'string') return id;
    return id.id || 'N/A';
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

  const currentUser = userDetails || user;

  return (
    <Box sx={{ p: 3, minHeight: '100%' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Profile
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {currentUser.email}
      </Typography>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} action={
          <Button color="inherit" size="small" onClick={loadUserDetails}>
            Retry
          </Button>
        }>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        {/* Profile Information */}
        <Box sx={{ flex: (currentUser.authority === 'SYS_ADMIN' || currentUser.authority === 'TENANT_ADMIN') ? '2' : '1' }}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar sx={{ width: 64, height: 64, mr: 2, bgcolor: 'primary.main' }}>
                <PersonIcon sx={{ fontSize: 32 }} />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h5">
                  {currentUser.firstName || currentUser.lastName
                    ? `${currentUser.firstName} ${currentUser.lastName}`.trim()
                    : currentUser.email
                  }
                </Typography>
                <Chip
                  label={getAuthorityLabel(currentUser.authority)}
                  color={getAuthorityColor(currentUser.authority) as any}
                  size="small"
                  sx={{ mt: 1 }}
                />
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="body2" color="text.secondary">
                  Last Login
                </Typography>
                <Typography variant="body2">
                  2025-09-15 13:58:14
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                <TextField
                  fullWidth
                  label="First name"
                  value={isEditing ? formData.firstName : currentUser.firstName || ''}
                  onChange={handleInputChange('firstName')}
                  disabled={!isEditing || loading}
                  variant={isEditing ? 'outlined' : 'filled'}
                />
                <TextField
                  fullWidth
                  label="Last name"
                  value={isEditing ? formData.lastName : currentUser.lastName || ''}
                  onChange={handleInputChange('lastName')}
                  disabled={!isEditing || loading}
                  variant={isEditing ? 'outlined' : 'filled'}
                />
              </Box>

              <TextField
                fullWidth
                label="Email"
                value={isEditing ? formData.email : currentUser.email}
                onChange={handleInputChange('email')}
                disabled={!isEditing || loading}
                variant={isEditing ? 'outlined' : 'filled'}
                slotProps={{
                  input: {
                    startAdornment: <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }
                }}
              />

              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={isEditing ? formData.phone : currentUser.phone || ''}
                  onChange={handleInputChange('phone')}
                  disabled={!isEditing || loading}
                  variant={isEditing ? 'outlined' : 'filled'}
                  placeholder="Phone Number in E.164 format, ex. +12015550123"
                  slotProps={{
                    input: {
                      startAdornment: <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                    }
                  }}
                />
                <FormControl fullWidth disabled={!isEditing || loading} variant={isEditing ? 'outlined' : 'filled'}>
                  <InputLabel>Language</InputLabel>
                  <Select
                    value={isEditing ? settingsData.language : (userSettings?.general?.language || 'en')}
                    onChange={handleSettingsChange('language')}
                  >
                    <MenuItem value="en">English (United States)</MenuItem>
                    <MenuItem value="es">Español</MenuItem>
                    <MenuItem value="fr">Français</MenuItem>
                    <MenuItem value="de">Deutsch</MenuItem>
                    <MenuItem value="zh">中文</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <FormControl fullWidth disabled={!isEditing || loading} variant={isEditing ? 'outlined' : 'filled'} sx={{ maxWidth: { sm: '50%' } }}>
                <InputLabel>Unit system</InputLabel>
                <Select
                  value={isEditing ? settingsData.unitSystem : (userSettings?.general?.unitSystem || 'metric')}
                  onChange={handleSettingsChange('unitSystem')}
                >
                  <MenuItem value="auto">Auto</MenuItem>
                  <MenuItem value="metric">Metric</MenuItem>
                  <MenuItem value="imperial">Imperial</MenuItem>
                </Select>
              </FormControl>

              <Box>
                <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <DashboardIcon sx={{ mr: 1 }} />
                  Home dashboard
                </Typography>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isEditing ? settingsData.hideHomeDashboardToolbar : (userSettings?.homeDashboard?.hideToolbar || false)}
                      onChange={handleSettingsChange('hideHomeDashboardToolbar')}
                      disabled={!isEditing || loading}
                    />
                  }
                  label="Hide home dashboard toolbar"
                />
              </Box>
            </Box>

            <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {!isEditing ? (
                <>
                  <Button variant="contained" onClick={handleEdit} disabled={loading}>
                    Edit Profile
                  </Button>
                  {!userDetails && !loading && (
                    <Button variant="outlined" onClick={loadUserDetails}>
                      Load Additional Details
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <Button variant="contained" onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : 'Save'}
                  </Button>
                  <Button variant="outlined" onClick={handleCancel} disabled={loading}>
                    Cancel
                  </Button>
                </>
              )}
            </Box>
          </Paper>
        </Box>

        {/* Account Information - Only visible to SYS_ADMIN and TENANT_ADMIN */}
        {(currentUser.authority === 'SYS_ADMIN' || currentUser.authority === 'TENANT_ADMIN') && (
          <Box sx={{ flex: '1', minWidth: { md: '300px' } }}>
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
                  {extractId(currentUser.id)}
                </Typography>
              </Box>

              {currentUser.createdTime && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                    <ScheduleIcon sx={{ mr: 0.5, fontSize: 16 }} />
                    Created
                  </Typography>
                  <Typography variant="body1">
                    {formatTimestamp(currentUser.createdTime)}
                  </Typography>
                </Box>
              )}

              {currentUser.tenantId && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Tenant ID
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {extractId(currentUser.tenantId)}
                  </Typography>
                </Box>
              )}

              {currentUser.customerId && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                    <BusinessIcon sx={{ mr: 0.5, fontSize: 16 }} />
                    Customer ID
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {extractId(currentUser.customerId)}
                  </Typography>
                </Box>
              )}

              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Authority Level
                </Typography>
                <Chip
                  label={getAuthorityLabel(currentUser.authority)}
                  color={getAuthorityColor(currentUser.authority) as any}
                  size="small"
                />
              </Box>
            </Paper>

            {/* Additional Information */}
            {currentUser.additionalInfo && Object.keys(currentUser.additionalInfo).length > 0 && (
              <Paper sx={{ p: 3, mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Additional Information
                </Typography>
                {Object.entries(currentUser.additionalInfo).map(([key, value]) => (
                  <Box key={key} sx={{ mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </Typography>
                    <Typography variant="body1">
                      {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                    </Typography>
                  </Box>
                ))}
              </Paper>
            )}
          </Box>
        )}
      </Box>

      {/* Password Change Section */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mt: 3 }}>
        <Box sx={{ flex: (currentUser.authority === 'SYS_ADMIN' || currentUser.authority === 'TENANT_ADMIN') ? '2' : '1' }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <SecurityIcon sx={{ mr: 1 }} />
              Change Password
            </Typography>

            {passwordSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                Password changed successfully!
              </Alert>
            )}

            {passwordError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {passwordError}
              </Alert>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                type="password"
                label="Current password"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange('currentPassword')}
                disabled={isChangingPassword}
                variant="outlined"
              />
              <TextField
                fullWidth
                type="password"
                label="New password"
                value={passwordData.newPassword}
                onChange={handlePasswordChange('newPassword')}
                disabled={isChangingPassword}
                variant="outlined"
              />
              <TextField
                fullWidth
                type="password"
                label="Confirm new password"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange('confirmPassword')}
                disabled={isChangingPassword}
                variant="outlined"
              />
            </Box>

            <Box sx={{ mt: 3 }}>
              <Button
                variant="contained"
                onClick={handleChangePassword}
                disabled={isChangingPassword || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
              >
                {isChangingPassword ? 'Changing Password...' : 'Change Password'}
              </Button>
            </Box>
          </Paper>
        </Box>

        {/* Password Requirements - Visible to all users */}
        <Box sx={{ flex: '1', minWidth: { md: '300px' } }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Password requirements
            </Typography>

            {passwordPolicy ? (
              <>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  At least:
                </Typography>
                <Box component="ul" sx={{ pl: 2, mb: 2 }}>
                  {passwordPolicy.minimumLength && (
                    <Typography component="li" variant="body2">
                      {passwordPolicy.minimumLength} characters
                    </Typography>
                  )}
                  {passwordPolicy.minimumUppercaseLetters > 0 && (
                    <Typography component="li" variant="body2">
                      {passwordPolicy.minimumUppercaseLetters} uppercase letter(s)
                    </Typography>
                  )}
                  {passwordPolicy.minimumLowercaseLetters > 0 && (
                    <Typography component="li" variant="body2">
                      {passwordPolicy.minimumLowercaseLetters} lowercase letter(s)
                    </Typography>
                  )}
                  {passwordPolicy.minimumDigits > 0 && (
                    <Typography component="li" variant="body2">
                      {passwordPolicy.minimumDigits} digit(s)
                    </Typography>
                  )}
                  {passwordPolicy.minimumSpecialCharacters > 0 && (
                    <Typography component="li" variant="body2">
                      {passwordPolicy.minimumSpecialCharacters} special character(s)
                    </Typography>
                  )}
                </Box>

                {passwordPolicy.maximumLength && (
                  <>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      At most:
                    </Typography>
                    <Box component="ul" sx={{ pl: 2 }}>
                      <Typography component="li" variant="body2">
                        {passwordPolicy.maximumLength} characters
                      </Typography>
                    </Box>
                  </>
                )}
              </>
            ) : (
              <>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  At least:
                </Typography>
                <Box component="ul" sx={{ pl: 2, mb: 2 }}>
                  <Typography component="li" variant="body2">
                    6 characters
                  </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  At most:
                </Typography>
                <Box component="ul" sx={{ pl: 2 }}>
                  <Typography component="li" variant="body2">
                    72 characters
                  </Typography>
                </Box>
              </>
            )}
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

export default ProfilePage;