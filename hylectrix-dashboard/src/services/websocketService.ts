/**
 * WebSocket service for real-time telemetry data updates
 */

// WebSocket service for real-time telemetry data updates
import type {
  TelemetrySubscription,
  WebSocketCommand,
  WebSocketResponse,
  ConnectionStatus,
  RealTimeUpdate,
  TelemetryError,
} from '../types/telemetry';

export interface WebSocketConfig {
  url: string;
  token: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
}

export interface SubscriptionCallback {
  onUpdate: (update: RealTimeUpdate) => void;
  onError: (error: TelemetryError) => void;
}

/**
 * WebSocket service for real-time telemetry updates
 */
export class WebSocketService {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private connectionStatus: ConnectionStatus = 'DISCONNECTED';
  private subscriptions = new Map<number, SubscriptionCallback>();
  private commandId = 0;
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private statusListeners = new Set<(status: ConnectionStatus) => void>();

  constructor(config: WebSocketConfig) {
    this.config = {
      reconnectInterval: 5000,
      maxReconnectAttempts: 10,
      heartbeatInterval: 30000,
      ...config,
    };
  }

  /**
   * Connect to WebSocket
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      this.setConnectionStatus('CONNECTING');

      try {
        const wsUrl = `${this.config.url}?token=${this.config.token}`;
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          this.setConnectionStatus('CONNECTED');
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onclose = (event) => {
          this.setConnectionStatus('DISCONNECTED');
          this.stopHeartbeat();
          
          if (!event.wasClean && this.shouldReconnect()) {
            this.scheduleReconnect();
          }
        };

        this.ws.onerror = (error) => {
          this.setConnectionStatus('ERROR');
          console.error('WebSocket error:', error);
          reject(new Error('WebSocket connection failed'));
        };
      } catch (error) {
        this.setConnectionStatus('ERROR');
        reject(error);
      }
    });
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.stopHeartbeat();

    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }

    this.setConnectionStatus('DISCONNECTED');
    this.subscriptions.clear();
  }

  /**
   * Subscribe to telemetry updates
   */
  subscribe(
    subscription: TelemetrySubscription,
    callback: SubscriptionCallback
  ): number {
    const cmdId = ++this.commandId;
    this.subscriptions.set(cmdId, callback);

    const command: WebSocketCommand = {
      cmdId,
      entityType: subscription.entityId.entityType,
      entityId: subscription.entityId.id,
      keys: subscription.keys.join(','),
      ...(subscription.startTs && { startTs: subscription.startTs }),
      ...(subscription.endTs && { endTs: subscription.endTs }),
      ...(subscription.interval && { interval: subscription.interval }),
      ...(subscription.limit && { limit: subscription.limit }),
      ...(subscription.agg && { agg: subscription.agg }),
    };

    this.sendCommand('SUBSCRIBE', command);
    return cmdId;
  }

  /**
   * Unsubscribe from telemetry updates
   */
  unsubscribe(subscriptionId: number): void {
    this.subscriptions.delete(subscriptionId);
    this.sendCommand('UNSUBSCRIBE', { cmdId: subscriptionId });
  }

  /**
   * Get current connection status
   */
  getConnectionStatus(): ConnectionStatus {
    return this.connectionStatus;
  }

  /**
   * Add connection status listener
   */
  addStatusListener(listener: (status: ConnectionStatus) => void): void {
    this.statusListeners.add(listener);
  }

  /**
   * Remove connection status listener
   */
  removeStatusListener(listener: (status: ConnectionStatus) => void): void {
    this.statusListeners.delete(listener);
  }

  /**
   * Send command to WebSocket
   */
  private sendCommand(type: string, command: Partial<WebSocketCommand>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const message = {
        ...command,
        type,
      };
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, cannot send command:', command);
    }
  }

  /**
   * Handle incoming WebSocket message
   */
  private handleMessage(data: string): void {
    try {
      const response: WebSocketResponse = JSON.parse(data);

      if (response.errorCode) {
        this.handleError(response);
        return;
      }

      if (response.data && response.cmdId) {
        this.handleTelemetryUpdate(response);
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  /**
   * Handle telemetry update
   */
  private handleTelemetryUpdate(response: WebSocketResponse): void {
    const callback = this.subscriptions.get(response.cmdId);
    if (callback && response.data) {
      const update: RealTimeUpdate = {
        entityId: { id: '', entityType: '' }, // Will be filled from subscription context
        data: response.data,
        timestamp: Date.now(),
      };
      callback.onUpdate(update);
    }
  }

  /**
   * Handle WebSocket error
   */
  private handleError(response: WebSocketResponse): void {
    const callback = this.subscriptions.get(response.cmdId);
    if (callback) {
      const error: TelemetryError = {
        code: response.errorCode?.toString() || 'UNKNOWN',
        message: response.errorMsg || 'Unknown error',
        timestamp: Date.now(),
      };
      callback.onError(error);
    }
  }

  /**
   * Set connection status and notify listeners
   */
  private setConnectionStatus(status: ConnectionStatus): void {
    if (this.connectionStatus !== status) {
      this.connectionStatus = status;
      this.statusListeners.forEach(listener => listener(status));
    }
  }

  /**
   * Check if should attempt reconnection
   */
  private shouldReconnect(): boolean {
    return (
      this.config.maxReconnectAttempts === undefined ||
      this.reconnectAttempts < this.config.maxReconnectAttempts
    );
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimer) {
      return;
    }

    this.setConnectionStatus('RECONNECTING');
    this.reconnectAttempts++;

    const delay = Math.min(
      this.config.reconnectInterval! * Math.pow(2, this.reconnectAttempts - 1),
      30000
    );

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect().catch(() => {
        // Reconnection failed, will be handled by onclose event
      });
    }, delay);
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat(): void {
    if (this.config.heartbeatInterval && !this.heartbeatTimer) {
      this.heartbeatTimer = setInterval(() => {
        if (this.ws?.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ type: 'PING' }));
        }
      }, this.config.heartbeatInterval);
    }
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }
}

// Factory function for creating WebSocket service instance
export const createWebSocketService = (config: WebSocketConfig): WebSocketService => {
  return new WebSocketService(config);
};