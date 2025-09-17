/**
 * Dashboard service for ThingsBoard dashboard management operations
 */

import { BaseApiService } from './apiService';
import type { PageLink, PageData } from './apiService';
import { HttpClient } from './httpClient';
import { tokenStorage } from '../utils/tokenStorage';
import type {
  Dashboard,
  DashboardInfo,
  HomeDashboard,
  DashboardService as IDashboardService,
} from '../types/thingsboard';
import type { User } from '../types/auth';

/**
 * Dashboard service implementation
 */
export class DashboardService extends BaseApiService implements IDashboardService {
  constructor(httpClient: HttpClient) {
    super(httpClient, '/api');
  }

  /**
   * Get dashboards with pagination (role-aware)
   */
  async getDashboards(pageLink: PageLink, user?: User): Promise<PageData<DashboardInfo>> {
    // Debug: Log user information
    console.log('DashboardService.getDashboards - User:', user);
    console.log('DashboardService.getDashboards - User authority:', user?.authority);
    console.log('DashboardService.getDashboards - User customerId:', user?.customerId);
    
    try {
      // Try tenant endpoint first (works for most users)
      console.log('DashboardService.getDashboards - Trying tenant endpoint: /tenant/dashboards');
      return await this.getPage<DashboardInfo>('/tenant/dashboards', pageLink);
    } catch (error: any) {
      console.log('DashboardService.getDashboards - Tenant endpoint failed:', error.message);
      
      // If tenant endpoint fails and user is a customer user, try customer endpoint
      if (user && user.authority === 'CUSTOMER_USER' && user.customerId) {
        console.log(`DashboardService.getDashboards - Trying customer endpoint: /customer/${user.customerId}/dashboards`);
        try {
          return await this.getPage<DashboardInfo>(`/customer/${user.customerId}/dashboards`, pageLink);
        } catch (customerError: any) {
          console.log('DashboardService.getDashboards - Customer endpoint also failed:', customerError.message);
          // If both fail, try a more generic approach
          return await this.getPage<DashboardInfo>('/dashboards', pageLink);
        }
      }
      
      // If no customer ID or not a customer user, try generic endpoint
      console.log('DashboardService.getDashboards - Trying generic endpoint: /dashboards');
      try {
        return await this.getPage<DashboardInfo>('/dashboards', pageLink);
      } catch (genericError: any) {
        console.log('DashboardService.getDashboards - All endpoints failed, returning empty result');
        // Return empty result instead of throwing error
        return {
          data: [],
          totalPages: 0,
          totalElements: 0,
          hasNext: false,
        };
      }
    }
  }

  /**
   * Get dashboards with pagination (tenant-specific, for admin users only)
   */
  async getTenantDashboards(pageLink: PageLink): Promise<PageData<DashboardInfo>> {
    return this.getPage<DashboardInfo>('/tenant/dashboards', pageLink);
  }

  /**
   * Get dashboard by ID
   */
  async getDashboard(dashboardId: string): Promise<Dashboard> {
    return this.get<Dashboard>(`/dashboard/${dashboardId}`);
  }

  /**
   * Save dashboard (create or update)
   */
  async saveDashboard(dashboard: Dashboard): Promise<Dashboard> {
    return this.post<Dashboard>('/dashboard', dashboard);
  }

  /**
   * Delete dashboard by ID
   */
  async deleteDashboard(dashboardId: string): Promise<void> {
    return this.delete<void>(`/dashboard/${dashboardId}`);
  }

  /**
   * Get home dashboard
   */
  async getHomeDashboard(): Promise<HomeDashboard> {
    return this.get<HomeDashboard>('/dashboard/home');
  }

  /**
   * Set home dashboard
   */
  async setHomeDashboard(dashboardId: string): Promise<HomeDashboard> {
    return this.post<HomeDashboard>(`/dashboard/${dashboardId}/home`);
  }

  /**
   * Assign dashboard to customer
   */
  async assignDashboardToCustomer(customerId: string, dashboardId: string): Promise<Dashboard> {
    return this.post<Dashboard>(`/customer/${customerId}/dashboard/${dashboardId}`);
  }

  /**
   * Unassign dashboard from customer
   */
  async unassignDashboardFromCustomer(dashboardId: string): Promise<Dashboard> {
    return this.delete<Dashboard>(`/customer/dashboard/${dashboardId}`);
  }

  /**
   * Generate embed URL for dashboard using direct ThingsBoard access
   */
  generateEmbedUrl(dashboardId: string, jwt: string): string {
    const getThingsBoardUrl = () => {
      const host = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
      const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
      return import.meta.env.VITE_THINGSBOARD_URL || `${protocol}://${host}`;
    };
    const thingsBoardUrl = getThingsBoardUrl();
    
    // Use JWT token in URL for dashboard embedding
    const embedUrl = `${thingsBoardUrl}/dashboard/${dashboardId}?accessToken=${jwt}`;
    
    console.log('Dashboard embed URL (direct ThingsBoard):', embedUrl);
    
    return embedUrl;
  }

  /**
   * Get a fresh JWT token directly from ThingsBoard for dashboard embedding
   * This bypasses Kong and gets a token that ThingsBoard will accept for dashboard embedding
   */
  async getEmbedToken(): Promise<string> {
    // Get current stored credentials or token
    const currentToken = tokenStorage.getToken();
    if (!currentToken) {
      throw new Error('No authentication token available');
    }

    // Debug: Log token info
    console.log('Current JWT token for embedding:', currentToken);
    
    // Try to decode the token to see its structure
    try {
      const parts = currentToken.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1]));
        console.log('JWT payload:', payload);
        console.log('Token issuer:', payload.iss);
        console.log('Token audience:', payload.aud);
      }
    } catch (e) {
      console.log('Could not decode JWT token:', e);
    }

    return currentToken;
  }

  /**
   * Generate session-based dashboard URL for direct ThingsBoard access
   */
  generateSessionBasedUrl(dashboardId: string): string {
    const getThingsBoardUrl = () => {
      const host = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
      const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
      return import.meta.env.VITE_THINGSBOARD_URL || `${protocol}://${host}`;
    };
    const thingsBoardUrl = getThingsBoardUrl();
    
    // Simple dashboard URL without JWT - relies on session cookies
    return `${thingsBoardUrl}/dashboard/${dashboardId}`;
  }

  /**
   * Establish authentication session for dashboard embedding
   */
  async establishAuthSession(): Promise<boolean> {
    const getThingsBoardUrl = () => {
      const host = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
      const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
      return import.meta.env.VITE_THINGSBOARD_URL || `${protocol}://${host}`;
    };
    const thingsBoardUrl = getThingsBoardUrl();
    const token = tokenStorage.getToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    try {
      // Make a request to ThingsBoard directly to establish session
      const response = await fetch(`${thingsBoardUrl}/api/auth/user`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important: include cookies
      });

      if (response.ok) {
        console.log('Authentication session established for dashboard embedding');
        return true;
      } else {
        console.log('Failed to establish session:', response.status);
        return false;
      }
    } catch (error) {
      console.log('Error establishing auth session:', error);
      return false;
    }
  }

  /**
   * Get ThingsBoard login URL for manual authentication
   */
  getLoginUrl(): string {
    const getThingsBoardUrl = () => {
      const host = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
      const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
      return import.meta.env.VITE_THINGSBOARD_URL || `${protocol}://${host}`;
    };
    const thingsBoardUrl = getThingsBoardUrl();
    return `${thingsBoardUrl}/login`;
  }

  /**
   * Get customer dashboards with pagination
   */
  async getCustomerDashboards(customerId: string, pageLink: PageLink): Promise<PageData<DashboardInfo>> {
    // Use the customer-specific endpoint with customer ID
    return this.getPage<DashboardInfo>(`/customer/${customerId}/dashboards`, pageLink);
  }

  /**
   * Get tenant dashboard infos with pagination
   */
  async getTenantDashboardInfos(pageLink: PageLink): Promise<PageData<DashboardInfo>> {
    return this.getPage<DashboardInfo>('/tenant/dashboardInfos', pageLink);
  }

  /**
   * Get customer dashboard infos with pagination
   */
  async getCustomerDashboardInfos(customerId: string, pageLink: PageLink): Promise<PageData<DashboardInfo>> {
    return this.getPage<DashboardInfo>(`/customer/${customerId}/dashboardInfos`, pageLink);
  }

  /**
   * Find dashboards by title
   */
  async findDashboardsByTitle(title: string): Promise<DashboardInfo[]> {
    const params = { title };
    return this.get<DashboardInfo[]>('/tenant/dashboards', { params });
  }

  /**
   * Make dashboard public
   */
  async makeDashboardPublic(dashboardId: string): Promise<Dashboard> {
    return this.post<Dashboard>(`/dashboard/${dashboardId}/public`);
  }

  /**
   * Make dashboard private
   */
  async makeDashboardPrivate(dashboardId: string): Promise<Dashboard> {
    return this.delete<Dashboard>(`/dashboard/${dashboardId}/public`);
  }

  /**
   * Get public dashboard link
   */
  async getPublicDashboardLink(dashboardId: string): Promise<string> {
    const response = await this.get<{ publicId: string }>(`/dashboard/${dashboardId}/publicLink`);
    const baseUrl = this.httpClient.getAxiosInstance().defaults.baseURL || '';
    const cleanBaseUrl = baseUrl.replace('/api', '');
    return `${cleanBaseUrl}/dashboard/${response.publicId}`;
  }

  /**
   * Delete public dashboard link
   */
  async deletePublicDashboardLink(dashboardId: string): Promise<void> {
    return this.delete<void>(`/dashboard/${dashboardId}/publicLink`);
  }

  /**
   * Export dashboard
   */
  async exportDashboard(dashboardId: string): Promise<Dashboard> {
    return this.get<Dashboard>(`/dashboard/${dashboardId}/export`);
  }

  /**
   * Import dashboard
   */
  async importDashboard(dashboard: Dashboard, overwrite: boolean = false): Promise<Dashboard> {
    const params = { overwrite: overwrite.toString() };
    return this.post<Dashboard>('/dashboard/import', dashboard, { params });
  }

  /**
   * Get dashboard image
   */
  async getDashboardImage(dashboardId: string): Promise<string> {
    return this.get<string>(`/dashboard/${dashboardId}/image`);
  }

  /**
   * Update dashboard image
   */
  async updateDashboardImage(dashboardId: string, imageData: string): Promise<Dashboard> {
    return this.post<Dashboard>(`/dashboard/${dashboardId}/image`, { image: imageData });
  }

  /**
   * Delete dashboard image
   */
  async deleteDashboardImage(dashboardId: string): Promise<Dashboard> {
    return this.delete<Dashboard>(`/dashboard/${dashboardId}/image`);
  }
}

// Factory function for creating dashboard service instance
export const createDashboardService = (httpClient: HttpClient): DashboardService => {
  return new DashboardService(httpClient);
};