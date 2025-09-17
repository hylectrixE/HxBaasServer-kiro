import '@testing-library/jest-dom';

// Mock ResizeObserver for chart components
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock WebSocket for real-time functionality
global.WebSocket = class WebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  readyState = WebSocket.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  constructor(_url: string) {
    setTimeout(() => {
      this.readyState = WebSocket.OPEN;
      if (this.onopen) {
        this.onopen(new Event('open'));
      }
    }, 0);
  }

  send(_data: string) {}
  close() {
    this.readyState = WebSocket.CLOSED;
    if (this.onclose) {
      this.onclose(new CloseEvent('close'));
    }
  }
} as any;

// Mock environment variables for tests
Object.defineProperty(import.meta, 'env', {
  value: {
    VITE_THINGSBOARD_URL: 'http://localhost:8080',
    VITE_API_BASE_URL: 'http://localhost:8080/api',
    VITE_APP_NAME: 'HylectrixEnergy Dashboard Test',
    VITE_APP_VERSION: '1.0.0-test',
    VITE_ENVIRONMENT: 'development',
    VITE_JWT_STORAGE_KEY: 'tb_jwt_token_test',
    VITE_REFRESH_TOKEN_KEY: 'tb_refresh_token_test',
  },
  writable: true,
});