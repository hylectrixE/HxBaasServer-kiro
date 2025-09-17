/**
 * Service factory for ThingsBoard API with Kong Gateway support
 */

import { authService } from './authService';
import { httpClient } from './httpClient';
import { ThingsBoardApiService } from './apiService';

// Get the API URL - could be direct ThingsBoard or Kong Gateway
const getThingsBoardUrl = () => {
  const host = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return import.meta.env.VITE_THINGSBOARD_API_URL || `${protocol}://${host}`;
};
const API_URL = getThingsBoardUrl();

/**
 * Configuration info
 */
export const getServiceConfig = () => {
  const isKongGateway = API_URL.includes(':8100') || API_URL.includes(':8000');
  return {
    apiUrl: API_URL,
    isKongGateway,
    isDirectThingsBoard: !isKongGateway,
  };
};

// Export the services (always use the same services, just different URLs)
export const activeAuthService = authService;
export const activeHttpClient = httpClient;
export const activeApiService = new ThingsBoardApiService(httpClient);
export const serviceConfig = getServiceConfig();

// Log current configuration in development
if (import.meta.env.DEV) {
  console.log('Service Configuration:', {
    apiUrl: API_URL,
    mode: serviceConfig.isKongGateway ? 'Kong Gateway' : 'Direct ThingsBoard',
    sessionIsolation: serviceConfig.isKongGateway ? 'Enabled' : 'Disabled',
  });
}