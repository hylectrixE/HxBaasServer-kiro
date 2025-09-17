import 'package:flutter/foundation.dart';

/// Service for managing manual server configuration
abstract interface class IServerConfigService {
  /// Check if server is configured
  Future<bool> isServerConfigured();
  
  /// Get the configured server URL
  Future<String?> getServerUrl();
  
  /// Set the server URL
  Future<void> setServerUrl(String url);
  
  /// Clear server configuration
  Future<void> clearServerConfig();
  
  /// Validate server URL format
  bool isValidServerUrl(String url);
  
  /// Test server connectivity
  Future<bool> testServerConnection(String url);
  
  /// Listen to server configuration changes
  ValueListenable<String?> get listenServerConfigChanges;
}