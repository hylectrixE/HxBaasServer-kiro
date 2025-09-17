@echo off
REM Build ThingsBoard app with demo server configuration

echo Building ThingsBoard app with demo server configuration...
echo.

REM Build for web with demo configuration
flutter run -d chrome ^
  --dart-define=ENABLE_MANUAL_SERVER_CONFIG=true ^
  --dart-define=thingsboardApiEndpoint=https://demo.thingsboard.io ^
  --dart-define=thingsboardOAuth2CallbackUrlScheme=org.thingsboard.demo.app.auth ^
  --dart-define=thingsboardAndroidAppSecret=DEMO_ANDROID_SECRET ^
  --dart-define=thingsboardIosAppSecret=DEMO_IOS_SECRET

echo.
echo App started with demo configuration!
pause