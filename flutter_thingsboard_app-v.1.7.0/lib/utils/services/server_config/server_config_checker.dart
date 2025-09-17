import 'package:flutter/material.dart';
import 'package:thingsboard_app/constants/enviroment_variables.dart';
import 'package:thingsboard_app/utils/services/server_config/i_server_config_service.dart';
import 'package:thingsboard_app/widgets/server_config_dialog.dart';
import 'package:thingsboard_app/locator.dart';
import 'package:toastification/toastification.dart';

class ServerConfigChecker {
  static final IServerConfigService _serverConfigService = getIt<IServerConfigService>();

  /// Check if server configuration is required and show dialog if needed
  static Future<bool> checkAndPromptServerConfig(BuildContext context) async {
    // Skip if manual server configuration is disabled
    if (!EnvironmentVariables.enableManualServerConfig) {
      return true;
    }

    final isConfigured = await _serverConfigService.isServerConfigured();
    
    if (!isConfigured) {
      // Show first-time configuration dialog
      _showServerNotConfiguredNotification(context);
      
      final result = await ServerConfigDialog.show(
        context,
        isFirstTime: true,
      );
      
      return result == true;
    }
    
    return true;
  }

  /// Show notification that server is not configured
  static void _showServerNotConfiguredNotification(BuildContext context) {
    toastification.show(
      context: context,
      type: ToastificationType.warning,
      style: ToastificationStyle.fillColored,
      title: const Text('Server Configuration Required'),
      description: const Text('Please configure your ThingsBoard server URL to continue.'),
      autoCloseDuration: const Duration(seconds: 5),
      showProgressBar: false,
    );
  }

  /// Show notification that server configuration was successful
  static void showServerConfigSuccessNotification(BuildContext context) {
    toastification.show(
      context: context,
      type: ToastificationType.success,
      style: ToastificationStyle.fillColored,
      title: const Text('Server Configuration Successful'),
      description: const Text('Your server has been configured successfully.'),
      autoCloseDuration: const Duration(seconds: 3),
      showProgressBar: false,
    );
  }

  /// Show manual server configuration dialog
  static Future<bool?> showManualConfigDialog(BuildContext context) async {
    return await ServerConfigDialog.show(context, isFirstTime: false);
  }
}