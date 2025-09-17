# Direct ThingsBoard API Setup

This document describes the configuration for direct ThingsBoard API access, removing the Kong Gateway dependency.

## Configuration Changes

### Environment Variables

The following environment variables have been updated to use direct ThingsBoard access:

- `VITE_THINGSBOARD_URL`: Direct ThingsBoard server URL (http://localhost:8080)
- `VITE_THINGSBOARD_API_URL`: Direct ThingsBoard API URL (http://localhost:8080)
- `VITE_API_BASE_URL`: Base API URL (http://localhost:8080/api)
- `VITE_USE_DIRECT_CONNECTION`: Flag to indicate direct connection (true)

### Removed Kong Gateway Variables

The following Kong Gateway variables are no longer used:
- `VITE_KONG_ADMIN_URL`
- Kong proxy URLs
- Kong-specific configuration

## API Endpoints

### Authentication
- **Login**: `POST /api/auth/login`
- **Token Refresh**: `POST /api/auth/token`
- **User Info**: `GET /api/auth/user`
- **Logout**: `POST /api/auth/logout` (optional)

### Dashboard Management
- **Get Dashboards**: `GET /api/tenant/dashboards` (for tenant admin)
- **Get Customer Dashboards**: `GET /api/customer/{customerId}/dashboards`
- **Get Dashboard**: `GET /api/dashboard/{dashboardId}`
- **Save Dashboard**: `POST /api/dashboard`
- **Delete Dashboard**: `DELETE /api/dashboard/{dashboardId}`

### Dashboard Embedding
- **Embed URL**: `{thingsboard_url}/dashboard/{dashboardId}?accessToken={jwt_token}`
- **Session URL**: `{thingsboard_url}/dashboard/{dashboardId}` (requires session cookies)

## Authentication Flow

1. **Login Request**: Send credentials to `/api/auth/login`
2. **Token Storage**: Store JWT token and refresh token
3. **API Requests**: Include `Authorization: Bearer {token}` header
4. **Token Refresh**: Use refresh token when JWT expires
5. **Dashboard Access**: Use JWT token for dashboard embedding

## CORS Configuration

For direct API access, ensure ThingsBoard is configured to allow CORS requests from your frontend domain:

```yaml
# ThingsBoard configuration (thingsboard.yml)
server:
  cors:
    enabled: true
    allowed-origins: "http://localhost:5173"
    allowed-methods: "GET,POST,PUT,DELETE,OPTIONS"
    allowed-headers: "*"
    allow-credentials: true
```

## Security Considerations

1. **JWT Token Security**: Store tokens securely in localStorage/sessionStorage
2. **HTTPS**: Use HTTPS in production for secure token transmission
3. **Token Expiration**: Implement proper token refresh logic
4. **CORS**: Configure appropriate CORS settings for your domain

## Benefits of Direct Access

1. **Simplified Architecture**: No Kong Gateway proxy layer
2. **Reduced Latency**: Direct connection to ThingsBoard
3. **Easier Debugging**: Direct API responses without proxy interference
4. **Standard Authentication**: Uses ThingsBoard's native JWT authentication
5. **Better Performance**: Eliminates proxy overhead

## Migration Steps

1. ✅ Update environment variables
2. ✅ Modify HTTP client configuration
3. ✅ Update authentication service
4. ✅ Update dashboard service
5. ✅ Remove Kong Gateway references
6. 🔄 Test authentication flow
7. 🔄 Test dashboard embedding
8. 🔄 Verify API endpoints

## Testing

To test the direct API connection:

1. Start ThingsBoard server on port 8080
2. Start the React application
3. Login with ThingsBoard credentials
4. Verify dashboard loading and embedding
5. Check browser network tab for direct API calls to localhost:8080

## Troubleshooting

### Common Issues

1. **CORS Errors**: Configure ThingsBoard CORS settings
2. **Authentication Failures**: Check JWT token format and expiration
3. **Dashboard Embedding**: Verify token permissions and dashboard access
4. **API Endpoints**: Ensure ThingsBoard REST API is enabled

### Debug Commands

```javascript
// Check current configuration
console.log('ThingsBoard URL:', import.meta.env.VITE_THINGSBOARD_URL);
console.log('API Base URL:', import.meta.env.VITE_API_BASE_URL);

// Check stored tokens
console.log('JWT Token:', localStorage.getItem('tb_jwt_token_dev'));
console.log('User Data:', localStorage.getItem('tb_user_dev'));

// Force logout (for debugging)
window.forceLogout();
```