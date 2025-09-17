# Build script for ThingsBoard app with Manual Server Configuration enabled

Write-Host "Building ThingsBoard app with Manual Server Configuration enabled..." -ForegroundColor Green
Write-Host ""

# Build for Android with manual server config enabled
flutter build apk --dart-define=ENABLE_MANUAL_SERVER_CONFIG=true

Write-Host ""
Write-Host "Build completed! Manual Server Configuration is ENABLED." -ForegroundColor Green
Write-Host ""
Write-Host "To build with manual server config DISABLED, use:" -ForegroundColor Yellow
Write-Host "flutter build apk --dart-define=ENABLE_MANUAL_SERVER_CONFIG=false" -ForegroundColor Cyan
Write-Host ""
Write-Host "Default behavior (if not specified): ENABLED" -ForegroundColor Yellow

Read-Host "Press Enter to continue"