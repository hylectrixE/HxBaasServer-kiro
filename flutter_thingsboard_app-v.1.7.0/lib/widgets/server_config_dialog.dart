import 'package:flutter/material.dart';
import 'package:thingsboard_app/widgets/server_config_widget.dart';
import 'package:thingsboard_app/utils/ui/tb_text_styles.dart';

class ServerConfigDialog extends StatelessWidget {
  final bool isFirstTime;

  const ServerConfigDialog({
    super.key,
    this.isFirstTime = false,
  });

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Row(
        children: [
          Icon(
            isFirstTime ? Icons.warning_amber : Icons.settings,
            color: isFirstTime ? Colors.orange : Theme.of(context).primaryColor,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              isFirstTime ? 'Server Configuration Required' : 'Configure Server',
              style: TbTextStyles.titleMedium,
            ),
          ),
        ],
      ),
      content: SizedBox(
        width: MediaQuery.of(context).size.width * 0.9,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (isFirstTime) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.orange.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.orange.withOpacity(0.3)),
                ),
                child: Row(
                  children: [
                    Icon(
                      Icons.info_outline,
                      color: Colors.orange[700],
                      size: 20,
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Please configure your ThingsBoard server URL to continue.',
                        style: TbTextStyles.bodyMedium.copyWith(
                          color: Colors.orange[700],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
            ],
            Text(
              'Enter your ThingsBoard server URL:',
              style: TbTextStyles.bodyMedium,
            ),
            const SizedBox(height: 8),
            Text(
              'Examples:\n• demo.thingsboard.com\n• 192.168.1.4:8080\n• localhost:8080',
              style: TbTextStyles.bodySmall.copyWith(
                color: Colors.grey[600],
              ),
            ),
            const SizedBox(height: 16),
            ServerConfigWidget(
              showTitle: false,
              onConfigurationComplete: () {
                Navigator.of(context).pop(true);
              },
            ),
          ],
        ),
      ),
      actions: [
        if (!isFirstTime)
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Cancel'),
          ),
      ],
    );
  }

  static Future<bool?> show(
    BuildContext context, {
    bool isFirstTime = false,
  }) {
    return showDialog<bool>(
      context: context,
      barrierDismissible: !isFirstTime,
      builder: (context) => ServerConfigDialog(isFirstTime: isFirstTime),
    );
  }
}