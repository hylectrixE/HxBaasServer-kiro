abstract final class ThingsboardAppConstants {
  // Fallback to demo configuration if environment variables are not set
  static const thingsBoardApiEndpoint = String.fromEnvironment(
    'thingsboardApiEndpoint', 
    defaultValue: 'https://demo.thingsboard.io'
  );
  static const thingsboardOAuth2CallbackUrlScheme = String.fromEnvironment(
    'thingsboardOAuth2CallbackUrlScheme', 
    defaultValue: 'org.thingsboard.demo.app.auth'
  );
  static const thingsboardIOSAppSecret = String.fromEnvironment(
    'thingsboardIosAppSecret', 
    defaultValue: 'DEMO_IOS_SECRET'
  );
  static const thingsboardAndroidAppSecret = String.fromEnvironment(
    'thingsboardAndroidAppSecret', 
    defaultValue: 'DEMO_ANDROID_SECRET'
  );
  static const ignoreRegionSelection = thingsBoardApiEndpoint != '';
}
