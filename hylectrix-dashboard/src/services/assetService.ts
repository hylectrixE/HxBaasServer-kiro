/**
 * Asset service for ThingsBoard asset viewing and management operations
 */

import { BaseApiService } from './apiService';
import type { PageLink, PageData } from './apiService';
import { HttpClient } from './httpClient';
import type {
  Asset,
  AssetProfile,
  AssetService as IAssetService,
} from '../types/thingsboard';

/**
 * Asset service implementation
 */
export class AssetService extends BaseApiService implements IAssetService {
  constructor(httpClient: HttpClient) {
    super(httpClient, '/api');
  }

  /**
   * Get assets with pagination (role-aware)
   */
  async getAssets(pageLink: PageLink, user?: any): Promise<PageData<Asset>> {
    console.log('AssetService.getAssets - User:', user);
    console.log('AssetService.getAssets - User authority:', user?.authority);
    
    // If user is provided and is a customer user, use customer endpoint
    if (user && user.authority === 'CUSTOMER_USER' && user.customerId) {
      console.log(`AssetService.getAssets - Using customer endpoint: /customer/${user.customerId}/assets`);
      return this.getPage<Asset>(`/customer/${user.customerId}/assets`, pageLink);
    }
    
    // For tenant admin and sys admin, use tenant endpoint
    console.log('AssetService.getAssets - Using tenant endpoint: /tenant/assets');
    return this.getPage<Asset>('/tenant/assets', pageLink);
  }

  /**
   * Get assets with pagination (tenant-specific, for admin users only)
   */
  async getTenantAssets(pageLink: PageLink): Promise<PageData<Asset>> {
    return this.getPage<Asset>('/tenant/assets', pageLink);
  }

  /**
   * Get asset by ID
   */
  async getAsset(assetId: string): Promise<Asset> {
    return this.get<Asset>(`/asset/${assetId}`);
  }

  /**
   * Save asset (create or update)
   */
  async saveAsset(asset: Asset): Promise<Asset> {
    return this.post<Asset>('/asset', asset);
  }

  /**
   * Delete asset by ID
   */
  async deleteAsset(assetId: string): Promise<void> {
    return this.delete<void>(`/asset/${assetId}`);
  }

  /**
   * Get all asset types
   */
  async getAssetTypes(): Promise<string[]> {
    try {
      const types = await this.get<any[]>('/asset/types');
      
      // Handle different response formats
      let assetTypes: string[] = [];
      
      if (Array.isArray(types)) {
        assetTypes = types
          .map(type => {
            // Handle string responses
            if (typeof type === 'string') {
              return type;
            }
            // Handle object responses (extract type or name property)
            if (type && typeof type === 'object') {
              return type.type || type.name || String(type);
            }
            return String(type);
          })
          .filter(type => type && type.trim().length > 0);
      }
      
      // If no valid types found, provide default asset types
      if (assetTypes.length === 0) {
        console.warn('No asset types found from API, using default types');
        assetTypes = [
          'Building',
          'Vehicle', 
          'Equipment',
          'Infrastructure',
          'Machinery',
          'Facility',
          'System',
          'Component'
        ];
      }
      
      return assetTypes;
    } catch (error) {
      console.error('Failed to fetch asset types:', error);
      
      // Return default asset types as fallback
      return [
        'Building',
        'Vehicle', 
        'Equipment',
        'Infrastructure',
        'Machinery',
        'Facility',
        'System',
        'Component'
      ];
    }
  }

  /**
   * Get assets by type with pagination (role-aware)
   */
  async getAssetsByType(assetType: string, pageLink: PageLink, user?: any): Promise<PageData<Asset>> {
    const params = { ...this.buildPageParams(pageLink), type: assetType };
    
    // If user is provided and is a customer user, use customer endpoint
    if (user && user.authority === 'CUSTOMER_USER' && user.customerId) {
      return this.get<PageData<Asset>>(`/customer/${user.customerId}/assets`, { params });
    }
    
    // For tenant admin and sys admin, use tenant endpoint
    return this.get<PageData<Asset>>('/tenant/assets', { params });
  }

  /**
   * Assign asset to customer
   */
  async assignAssetToCustomer(customerId: string, assetId: string): Promise<Asset> {
    return this.post<Asset>(`/customer/${customerId}/asset/${assetId}`);
  }

  /**
   * Unassign asset from customer
   */
  async unassignAssetFromCustomer(assetId: string): Promise<Asset> {
    return this.delete<Asset>(`/customer/asset/${assetId}`);
  }

  /**
   * Get customer assets with pagination
   */
  async getCustomerAssets(customerId: string, pageLink: PageLink): Promise<PageData<Asset>> {
    // Use the customer-specific endpoint with customer ID
    return this.getPage<Asset>(`/customer/${customerId}/assets`, pageLink);
  }

  /**
   * Get tenant asset infos with pagination
   */
  async getTenantAssetInfos(pageLink: PageLink): Promise<PageData<Asset>> {
    return this.getPage<Asset>('/tenant/assetInfos', pageLink);
  }

  /**
   * Get customer asset infos with pagination
   */
  async getCustomerAssetInfos(customerId: string, pageLink: PageLink): Promise<PageData<Asset>> {
    return this.getPage<Asset>(`/customer/${customerId}/assetInfos`, pageLink);
  }

  /**
   * Find assets by name
   */
  async findAssetsByName(assetName: string): Promise<Asset[]> {
    const params = { assetName };
    return this.get<Asset[]>('/tenant/assets', { params });
  }

  /**
   * Get asset profile by ID
   */
  async getAssetProfile(assetProfileId: string): Promise<AssetProfile> {
    return this.get<AssetProfile>(`/assetProfile/${assetProfileId}`);
  }

  /**
   * Get asset profiles with pagination
   */
  async getAssetProfiles(pageLink: PageLink): Promise<PageData<AssetProfile>> {
    return this.getPage<AssetProfile>('/assetProfiles', pageLink);
  }

  /**
   * Save asset profile
   */
  async saveAssetProfile(assetProfile: AssetProfile): Promise<AssetProfile> {
    return this.post<AssetProfile>('/assetProfile', assetProfile);
  }

  /**
   * Delete asset profile
   */
  async deleteAssetProfile(assetProfileId: string): Promise<void> {
    return this.delete<void>(`/assetProfile/${assetProfileId}`);
  }

  /**
   * Set default asset profile
   */
  async setDefaultAssetProfile(assetProfileId: string): Promise<AssetProfile> {
    return this.post<AssetProfile>(`/assetProfile/${assetProfileId}/default`);
  }

  /**
   * Get default asset profile info
   */
  async getDefaultAssetProfileInfo(): Promise<AssetProfile> {
    return this.get<AssetProfile>('/assetProfileInfo/default');
  }

  /**
   * Get asset profile info by ID
   */
  async getAssetProfileInfo(assetProfileId: string): Promise<AssetProfile> {
    return this.get<AssetProfile>(`/assetProfileInfo/${assetProfileId}`);
  }

  /**
   * Get asset profile infos with pagination
   */
  async getAssetProfileInfos(pageLink: PageLink): Promise<PageData<AssetProfile>> {
    return this.getPage<AssetProfile>('/assetProfileInfos', pageLink);
  }

  /**
   * Bulk import assets
   */
  async bulkImportAssets(assets: Asset[]): Promise<any> {
    return this.post<any>('/asset/bulk_import', assets);
  }

  /**
   * Process assets bulk import
   */
  async processAssetsBulkImport(bulkImportRequest: any): Promise<any> {
    return this.post<any>('/asset/bulk_import/process', bulkImportRequest);
  }

  /**
   * Get assets by entity group ID
   */
  async getAssetsByEntityGroupId(entityGroupId: string, pageLink: PageLink): Promise<PageData<Asset>> {
    return this.getPage<Asset>(`/entityGroup/${entityGroupId}/assets`, pageLink);
  }

  /**
   * Add assets to entity group
   */
  async addAssetsToEntityGroup(entityGroupId: string, assetIds: string[]): Promise<void> {
    return this.post<void>(`/entityGroup/${entityGroupId}/assets`, assetIds);
  }

  /**
   * Remove assets from entity group
   */
  async removeAssetsFromEntityGroup(entityGroupId: string, assetIds: string[]): Promise<void> {
    return this.delete<void>(`/entityGroup/${entityGroupId}/assets`, { data: assetIds });
  }

  /**
   * Get asset attributes
   */
  async getAssetAttributes(assetId: string, scope: string): Promise<any[]> {
    const params = { scope };
    return this.get<any[]>(`/plugins/telemetry/ASSET/${assetId}/values/attributes`, { params });
  }

  /**
   * Save asset attributes
   */
  async saveAssetAttributes(assetId: string, scope: string, attributes: any): Promise<void> {
    return this.post<void>(`/plugins/telemetry/ASSET/${assetId}/${scope}`, attributes);
  }

  /**
   * Delete asset attributes
   */
  async deleteAssetAttributes(assetId: string, scope: string, keys: string[]): Promise<void> {
    const params = { keys: keys.join(',') };
    return this.delete<void>(`/plugins/telemetry/ASSET/${assetId}/${scope}`, { params });
  }

  /**
   * Get asset telemetry
   */
  async getAssetTelemetry(
    assetId: string,
    keys: string[],
    startTs?: number,
    endTs?: number,
    interval?: number,
    limit?: number,
    agg?: string
  ): Promise<any> {
    const params: Record<string, string> = {
      keys: keys.join(','),
    };

    if (startTs !== undefined) params.startTs = startTs.toString();
    if (endTs !== undefined) params.endTs = endTs.toString();
    if (interval !== undefined) params.interval = interval.toString();
    if (limit !== undefined) params.limit = limit.toString();
    if (agg) params.agg = agg;

    return this.get<any>(`/plugins/telemetry/ASSET/${assetId}/values/timeseries`, { params });
  }

  /**
   * Get latest asset telemetry
   */
  async getLatestAssetTelemetry(assetId: string, keys?: string[]): Promise<any> {
    const params = keys ? { keys: keys.join(',') } : {};
    return this.get<any>(`/plugins/telemetry/ASSET/${assetId}/values/timeseries`, { params });
  }
}

// Factory function for creating asset service instance
export const createAssetService = (httpClient: HttpClient): AssetService => {
  return new AssetService(httpClient);
};