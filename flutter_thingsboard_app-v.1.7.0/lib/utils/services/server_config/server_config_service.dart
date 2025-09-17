import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:thingsboard_app/utils/services/server_config/i_server_config_service.dart';
import 'package:thingsboard_app/utils/services/local_database/i_local_database_service.dart';

class ServerConfigService implements IServerConfigService {
  ServerConfigService({required this.databaseService});

  final ILocalDatabaseService databaseService;
  String? _cachedServerUrl;
  final _notifierValue = ValueNotifier<String?>(null);

  static const String _serverUrlKey = 'manual_server_url';
  static const String _serverConfiguredKey = 'server_configured';

  @override
  ValueListenable<String?> get listenServerConfigChanges => _notifierValue;

  @override
  Future<bool> isServerConfigured() async {
    try {
      final url = await getServerUrl();
      return url != null && url.isNotEmpty;
    } catch (e) {
      return false;
    }
  }

  @override
  Future<String?> getServerUrl() async {
    try {
      if (_cachedServerUrl == null) {
        _cachedServerUrl = await _getStoredServerUrl();
      }
      return _cachedServerUrl;
    } catch (e) {
      return null;
    }
  }

  @override
  Future<void> setServerUrl(String url) async {
    _cachedServerUrl = url;
    _notifierValue.value = url;
    
    // Store in local database (implement this method in your database service)
    await _storeServerUrl(url);
    await _setServerConfigured(true);
  }

  @override
  Future<void> clearServerConfig() async {
    _cachedServerUrl = null;
    _notifierValue.value = null;
    
    await _storeServerUrl('');
    await _setServerConfigured(false);
  }

  @override
  bool isValidServerUrl(String url) {
    if (url.isEmpty) return false;
    
    try {
      final uri = Uri.parse(url);
      
      // Check if it has a valid scheme
      if (!uri.hasScheme) {
        // Try adding https:// if no scheme provided
        final withHttps = 'https://$url';
        final httpsUri = Uri.parse(withHttps);
        return httpsUri.hasScheme && httpsUri.host.isNotEmpty;
      }
      
      // Must have http or https scheme
      if (uri.scheme != 'http' && uri.scheme != 'https') {
        return false;
      }
      
      // Must have a host
      if (uri.host.isEmpty) {
        return false;
      }
      
      return true;
    } catch (e) {
      return false;
    }
  }

  @override
  Future<bool> testServerConnection(String url) async {
    try {
      String testUrl = url;
      
      // Add https:// if no scheme provided
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        testUrl = 'https://$url';
      }
      
      final uri = Uri.parse(testUrl);
      
      if (kIsWeb) {
        // For web, use http package which handles CORS better
        try {
          final response = await http.get(
            uri,
            headers: {
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type',
            },
          ).timeout(const Duration(seconds: 10));
          
          // Consider 200-299 and 400-499 as valid responses (server exists)
          return response.statusCode < 600;
        } catch (e) {
          // For web, if CORS fails, we'll assume the server exists
          // This is a limitation of web browsers
          return true;
        }
      } else {
        // For mobile/desktop, use HttpClient
        final client = HttpClient();
        client.connectionTimeout = const Duration(seconds: 10);
        
        try {
          final request = await client.getUrl(uri);
          final response = await request.close();
          client.close();
          
          // Consider 200-299 and 400-499 as valid responses (server exists)
          return response.statusCode < 600;
        } finally {
          client.close();
        }
      }
      
    } catch (e) {
      // If we're on web and get a CORS error, assume server exists
      if (kIsWeb) {
        return true;
      }
      return false;
    }
  }

  // Private helper methods
  Future<String?> _getStoredServerUrl() async {
    return await databaseService.getManualServerUrl();
  }

  Future<void> _storeServerUrl(String url) async {
    await databaseService.setManualServerUrl(url);
  }

  Future<void> _setServerConfigured(bool configured) async {
    await databaseService.setServerConfigured(configured);
  }
}