# ThingsBoard Server Configuration

This document explains how to configure the dashboard to connect to different ThingsBoard servers.

## Available Servers

### 1. Local ThingsBoard Server
- **Host**: `localhost:8080`
- **Protocol**: HTTP
- **Use case**: Local development and testing

### 2. Demo ThingsBoard Server
- **Host**: `demo.thingsboard.io`
- **Protocol**: HTTPS
- **Use case**: Testing with the official ThingsBoard demo server

## Configuration Methods

### Method 1: Using Environment Files

#### For Local Server (Default)
Use `.env.local` or `.env.development`:
```bash
VITE_THINGSBOARD_HOST=localhost:8080
```

#### For Demo Server
Use `.env.demo` or update your current environment file:
```bash
VITE_THINGSBOARD_HOST=demo.thingsboard.io
```

### Method 2: Manual Configuration

Edit your `.env.local` file directly:

#### For Local Server:
```bash
VITE_THINGSBOARD_HOST=localhost:8080
VITE_THINGSBOARD_URL=http://localhost:8080
VITE_THINGSBOARD_API_URL=http://localhost:8080
VITE_API_BASE_URL=http://localhost:8080/api
```

#### For Demo Server:
```bash
VITE_THINGSBOARD_HOST=demo.thingsboard.io
VITE_THINGSBOARD_URL=https://demo.thingsboard.io
VITE_THINGSBOARD_API_URL=https://demo.thingsboard.io
VITE_API_BASE_URL=https://demo.thingsboard.io/api
```

**Note**: You must update both the HOST and the full URLs since Vite doesn't support variable interpolation in .env files.

## Quick Switch Commands

### Switch to Local Server
```bash
# Copy local configuration
cp .env.development .env.local
```

### Switch to Demo Server
```bash
# Copy demo configuration
cp .env.demo .env.local
```

### Or manually edit .env.local
```bash
# Change this line in .env.local:
VITE_THINGSBOARD_HOST=demo.thingsboard.io  # for demo server
# or
VITE_THINGSBOARD_HOST=localhost:8080       # for local server
```

## Protocol Detection

The application automatically detects the correct protocol:
- **HTTP** for `localhost:8080`
- **HTTPS** for `demo.thingsboard.io`

## Testing Connection

After changing the configuration, you can test the connection using:

```bash
# Test server connectivity
node test-server-connectivity.js

# Test API connection
node test-connection.js
```

## Development Workflow

1. **Local Development**: Use `localhost:8080` for local ThingsBoard instance
2. **Demo Testing**: Switch to `demo.thingsboard.io` to test with live data
3. **Production**: Configure your production ThingsBoard server URL

## Credentials

### Local Server
- Default credentials are typically set during ThingsBoard installation
- Usually: `tenant@thingsboard.org` / `tenant`

### Demo Server
- Use the demo server credentials provided by ThingsBoard
- Check [ThingsBoard Demo](https://demo.thingsboard.io) for current credentials

## Troubleshooting

1. **CORS Issues**: Make sure your ThingsBoard server allows requests from your domain
2. **HTTPS/HTTP Mismatch**: Ensure protocol matches your server configuration
3. **Port Issues**: Verify the correct port for your ThingsBoard installation
4. **Firewall**: Check that the ports are accessible from your development machine