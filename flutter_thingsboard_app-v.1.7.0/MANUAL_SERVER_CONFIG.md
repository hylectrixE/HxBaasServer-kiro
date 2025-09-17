# Manual Server Configuration Feature

This document describes the Manual Server Configuration feature that allows users to configure their own ThingsBoard server URL in the Flutter app.

## Overview

The Manual Server Configuration feature provides the following functionality:

1. **Environment Variable Control**: The feature can be enabled/disabled via the `ENABLE_MANUAL_SERVER_CONFIG` environment variable
2. **First-time Configuration**: When the app starts for the first time, it checks if a server is configured
3. **Server Configuration UI**: Users can input server URLs like `demo.thingsboard.com`, `192.168.1.4:8080`, or `localhost:8080`
4. **Persistent Storage**: Server configuration is saved for future app launches
5. **Connection Testing**: Users can test server connectivity before saving
6. **Notifications**: Proper user feedback for configuration status

## Environment Variable

Add this to your app's environment configuration:

```dart
// Set to true to enable manual server configuration
// Set to false to use hardcoded server URLs
const ENABLE_MANUAL_SERVER_CONFIG = true;
```

## Usage

### 1. Enable the Feature

Set the environment variable `ENABLE_MANUAL_SERVER_CONFIG` to `true` in your build configuration.

### 2. First Launch

When the app launches for the first time:
- If no server is configured, a notification appears
- A configuration dialog prompts the user to enter their server URL
- The user must configure a server to continue

### 3. Manual Configuration

Users can manually configure the server by:
- Tapping the settings icon on the login page (when feature is enabled)
- Entering a server URL in the format:
  - `demo.thingsboard.com`
  - `192.168.1.4:8080`
  - `localhost:8080`
  - `https://my-server.com`

### 4. Server URL Validation

The system validates URLs by:
- Checking for proper format
- Adding `https://` if no protocol is specified
- Testing actual connectivity to the server

## Implementation Details

### Services Created

1. **IServerConfigService**: Interface for server configuration management
2. **ServerConfigService**: Implementation of server configuration logic
3. **ServerConfigChecker**: Utility for checking and prompting server configuration

### UI Components

1. **ServerConfigWidget**: Reusable widget for server configuration
2. **ServerConfigDialog**: Dialog for server configuration with validation
3. **Login Page Integration**: Settings button and first-time configuration check

### Database Storage

The following keys are used for persistent storage:
- `manualServerUrl`: Stores the configured server URL
- `serverConfigured`: Boolean flag indicating if server is configured

## Configuration Examples

### Valid Server URLs

```
demo.thingsboard.com
192.168.1.4:8080
localhost:8080
https://my-thingsboard.example.com
http://192.168.1.100:9090
```

### Environment Configuration

**Windows Command Prompt:**
```cmd
REM Enable manual server configuration
flutter build apk --dart-define=ENABLE_MANUAL_SERVER_CONFIG=true

REM Disable manual server configuration (use hardcoded URLs)
flutter build apk --dart-define=ENABLE_MANUAL_SERVER_CONFIG=false
```

**PowerShell:**
```powershell
# Enable manual server configuration
flutter build apk --dart-define=ENABLE_MANUAL_SERVER_CONFIG=true

# Disable manual server configuration (use hardcoded URLs)
flutter build apk --dart-define=ENABLE_MANUAL_SERVER_CONFIG=false
```

## User Experience Flow

1. **App Launch**: Check if manual config is enabled
2. **Server Check**: Verify if server is already configured
3. **First-time Setup**: Show configuration dialog if not configured
4. **Validation**: Test server connectivity
5. **Save & Continue**: Store configuration and proceed to login
6. **Manual Changes**: Allow users to reconfigure via settings button

## Notifications

The system provides user feedback through toast notifications:

- **Warning**: "Server Configuration Required" (first-time)
- **Success**: "Server configuration saved successfully!"
- **Error**: "Failed to connect to server. Please check the URL..."
- **Success**: "Connection successful!"

## Integration with Existing Code

The feature integrates seamlessly with the existing ThingsBoard app:

- **EndpointService**: Updated to check for manual server configuration
- **Login Page**: Enhanced with server configuration UI
- **Dependency Injection**: Server config service registered in locator
- **Environment Variables**: New variable added to existing environment system

## Backward Compatibility

When `ENABLE_MANUAL_SERVER_CONFIG` is set to `false`:
- The feature is completely disabled
- Original region selection functionality remains unchanged
- Hardcoded server URLs are used as before
- No UI changes are visible to users