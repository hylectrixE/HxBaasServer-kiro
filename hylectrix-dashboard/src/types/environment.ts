export interface EnvironmentConfig {
  VITE_THINGSBOARD_URL: string;
  VITE_API_BASE_URL: string;
  VITE_APP_NAME: string;
  VITE_APP_VERSION: string;
  VITE_ENVIRONMENT: 'development' | 'staging' | 'production';
  VITE_JWT_STORAGE_KEY: string;
  VITE_REFRESH_TOKEN_KEY: string;
}

export const getEnvironmentConfig = (): EnvironmentConfig => {
  // Get the host from environment or default to localhost:8080
  const thingsBoardHost = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = thingsBoardHost.includes('demo.thingsboard.io') ? 'https' : 'http';
  
  return {
    VITE_THINGSBOARD_URL: import.meta.env.VITE_THINGSBOARD_URL || `${protocol}://${thingsBoardHost}`,
    VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || `${protocol}://${thingsBoardHost}/api`,
    VITE_APP_NAME: import.meta.env.VITE_APP_NAME || 'HylectrixEnergy Dashboard',
    VITE_APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
    VITE_ENVIRONMENT: import.meta.env.VITE_ENVIRONMENT || 'development',
    VITE_JWT_STORAGE_KEY: import.meta.env.VITE_JWT_STORAGE_KEY || 'tb_jwt_token',
    VITE_REFRESH_TOKEN_KEY: import.meta.env.VITE_REFRESH_TOKEN_KEY || 'tb_refresh_token',
  } as EnvironmentConfig;
};