import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_form_builder/flutter_form_builder.dart';
import 'package:form_builder_validators/form_builder_validators.dart';
import 'package:thingsboard_app/generated/l10n.dart';
import 'package:thingsboard_app/utils/ui/tb_text_styles.dart';
import 'package:thingsboard_app/utils/services/server_config/i_server_config_service.dart';
import 'package:thingsboard_app/locator.dart';
import 'package:toastification/toastification.dart';

class ServerConfigWidget extends StatefulWidget {
  final VoidCallback? onConfigurationComplete;
  final bool showTitle;

  const ServerConfigWidget({
    super.key,
    this.onConfigurationComplete,
    this.showTitle = true,
  });

  @override
  State<ServerConfigWidget> createState() => _ServerConfigWidgetState();
}

class _ServerConfigWidgetState extends State<ServerConfigWidget> {
  final _formKey = GlobalKey<FormBuilderState>();
  final _serverConfigService = getIt<IServerConfigService>();
  bool _isLoading = false;
  bool _isTestingConnection = false;

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.all(16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            if (widget.showTitle) ...[
              Row(
                children: [
                  Icon(
                    Icons.settings,
                    color: Theme.of(context).primaryColor,
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'Server Configuration',
                    style: TbTextStyles.titleMedium,
                  ),
                ],
              ),
              const SizedBox(height: 16),
            ],
            FormBuilder(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  FormBuilderTextField(
                    name: 'serverUrl',
                    decoration: InputDecoration(
                      labelText: 'Server URL',
                      hintText: 'demo.thingsboard.com or 192.168.1.4:8080',
                      border: const OutlineInputBorder(),
                      prefixIcon: const Icon(Icons.cloud),
                      suffixIcon: _isTestingConnection
                          ? const SizedBox(
                              width: 20,
                              height: 20,
                              child: Padding(
                                padding: EdgeInsets.all(12),
                                child: CircularProgressIndicator(strokeWidth: 2),
                              ),
                            )
                          : IconButton(
                              icon: const Icon(Icons.wifi_find),
                              onPressed: _testConnection,
                              tooltip: 'Test Connection',
                            ),
                    ),
                    validator: FormBuilderValidators.compose([
                      FormBuilderValidators.required(
                        errorText: 'Server URL is required',
                      ),
                      (value) {
                        if (value != null && !_serverConfigService.isValidServerUrl(value)) {
                          return 'Please enter a valid server URL';
                        }
                        return null;
                      },
                    ]),
                    keyboardType: TextInputType.url,
                    textInputAction: TextInputAction.done,
                    onSubmitted: (_) => _saveConfiguration(),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: _isLoading ? null : _testConnection,
                          child: _isTestingConnection
                              ? const SizedBox(
                                  width: 16,
                                  height: 16,
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                )
                              : Text(kIsWeb ? 'Validate URL' : 'Test Connection'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: ElevatedButton(
                          onPressed: _isLoading ? null : _saveConfiguration,
                          child: _isLoading
                              ? const SizedBox(
                                  width: 16,
                                  height: 16,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: Colors.white,
                                  ),
                                )
                              : const Text('Save & Connect'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _testConnection() async {
    if (!_formKey.currentState!.saveAndValidate()) return;

    final serverUrl = _formKey.currentState!.value['serverUrl'] as String;

    setState(() {
      _isTestingConnection = true;
    });

    try {
      final isConnected = await _serverConfigService.testServerConnection(serverUrl);

      if (mounted) {
        if (isConnected) {
          if (kIsWeb) {
            _showSuccessToast('Server URL format is valid! (Connection test limited on web)');
          } else {
            _showSuccessToast('Connection successful!');
          }
        } else {
          _showErrorToast('Failed to connect to server. Please check the URL and try again.');
        }
      }
    } catch (e) {
      if (mounted) {
        if (kIsWeb) {
          _showSuccessToast('Server URL format is valid! (Connection test limited on web)');
        } else {
          _showErrorToast('Connection test failed: ${e.toString()}');
        }
      }
    } finally {
      if (mounted) {
        setState(() {
          _isTestingConnection = false;
        });
      }
    }
  }

  Future<void> _saveConfiguration() async {
    if (!_formKey.currentState!.saveAndValidate()) return;

    final serverUrl = _formKey.currentState!.value['serverUrl'] as String;

    setState(() {
      _isLoading = true;
    });

    try {
      // For web, skip connection test due to CORS limitations
      if (!kIsWeb) {
        // Test connection first on mobile/desktop
        final isConnected = await _serverConfigService.testServerConnection(serverUrl);

        if (!isConnected) {
          _showErrorToast('Cannot connect to server. Please verify the URL is correct.');
          return;
        }
      }

      // Save configuration
      await _serverConfigService.setServerUrl(serverUrl);

      if (mounted) {
        if (kIsWeb) {
          _showSuccessToast('Server configuration saved! Please ensure the URL is correct.');
        } else {
          _showSuccessToast('Server configuration saved successfully!');
        }
        widget.onConfigurationComplete?.call();
      }
    } catch (e) {
      if (mounted) {
        _showErrorToast('Failed to save configuration: ${e.toString()}');
      }
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  void _showSuccessToast(String message) {
    toastification.show(
      context: context,
      type: ToastificationType.success,
      style: ToastificationStyle.fillColored,
      title: Text(message),
      autoCloseDuration: const Duration(seconds: 3),
      showProgressBar: false,
    );
  }

  void _showErrorToast(String message) {
    toastification.show(
      context: context,
      type: ToastificationType.error,
      style: ToastificationStyle.fillColored,
      title: Text(message),
      autoCloseDuration: const Duration(seconds: 5),
      showProgressBar: false,
    );
  }
}