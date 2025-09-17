abstract final class EnvironmentVariables {
  static const apiCalls = bool.fromEnvironment('API_CALLS');
  static const verbose = bool.fromEnvironment('VERBOSE');
  static const showAppVersion = bool.fromEnvironment('showAppVersion');
  static const enableManualServerConfig = bool.fromEnvironment(
    'ENABLE_MANUAL_SERVER_CONFIG',
    defaultValue: true,
  );
}
