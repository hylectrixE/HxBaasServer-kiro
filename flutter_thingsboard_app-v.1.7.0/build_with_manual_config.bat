@echo off
REM Build script for ThingsBoard app with Manual Server Configuration enabled

echo Building ThingsBoard app with Manual Server Configuration enabled...
echo.

REM Build for Android with manual server config enabled
flutter build apk --dart-define=ENABLE_MANUAL_SERVER_CONFIG=true

echo.
echo Build completed! Manual Server Configuration is ENABLED.
echo.
echo To build with manual server config DISABLED, use:
echo flutter build apk --dart-define=ENABLE_MANUAL_SERVER_CONFIG=false
echo.
echo Default behavior (if not specified): ENABLED

pause