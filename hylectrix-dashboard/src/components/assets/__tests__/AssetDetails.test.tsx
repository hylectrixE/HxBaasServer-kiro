/**
 * Tests for AssetDetails component
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { AssetDetails } from '../AssetDetails';
import { assetService } from '../../../services/instances';
import type { Asset, AssetProfile } from '../../../types';

// Mock the asset service
vi.mock('../../../services/instances', () => ({
  assetService: {
    getAssetProfileInfo: vi.fn(),
    getAssetAttributes: vi.fn(),
  },
}));

const mockAssetService = vi.mocked(assetService);

const mockAsset: Asset = {
  id: { id: 'asset-1', entityType: 'ASSET' },
  tenantId: { id: 'tenant-1', entityType: 'TENANT' },
  customerId: { id: 'customer-1', entityType: 'CUSTOMER' },
  assetProfileId: { id: 'profile-1', entityType: 'ASSET_PROFILE' },
  name: 'Test Asset',
  type: 'Building',
  createdTime: Date.now(),
  label: 'Test Label',
  additionalInfo: {
    description: 'Test description',
    location: 'Test location',
  },
};

const mockAssetProfile: AssetProfile = {
  id: { id: 'profile-1', entityType: 'ASSET_PROFILE' },
  name: 'Building Profile',
  description: 'Profile for buildings',
};

const mockAttributes = [
  { key: 'temperature', value: '25.5' },
  { key: 'humidity', value: '60' },
];

describe('AssetDetails', () => {
  const mockOnClose = vi.fn();
  const mockOnEdit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockAssetService.getAssetProfileInfo.mockResolvedValue(mockAssetProfile);
    mockAssetService.getAssetAttributes.mockResolvedValue(mockAttributes);
  });

  it('should render asset details when open', async () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByText('Asset Details')).toBeInTheDocument();
    expect(screen.getByText('Test Asset')).toBeInTheDocument();
    expect(screen.getByText('Building')).toBeInTheDocument();
    expect(screen.getByText('Test Label')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();

    await waitFor(() => {
      expect(mockAssetService.getAssetProfileInfo).toHaveBeenCalledWith('profile-1');
      expect(mockAssetService.getAssetAttributes).toHaveBeenCalledWith('asset-1', 'SERVER_SCOPE');
    });
  });

  it('should not render when not open', () => {
    render(
      <AssetDetails
        open={false}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.queryByText('Asset Details')).not.toBeInTheDocument();
  });

  it('should not render when asset is null', () => {
    render(
      <AssetDetails
        open={true}
        asset={null}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.queryByText('Asset Details')).not.toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    const closeButton = screen.getByLabelText('Close');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should call onEdit when edit button is clicked', () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    const editButton = screen.getByLabelText('Edit Asset');
    fireEvent.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockAsset);
  });

  it('should not show edit button when onEdit is not provided', () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
      />
    );

    expect(screen.queryByLabelText('Edit Asset')).not.toBeInTheDocument();
  });

  it('should display asset profile information when loaded', async () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Asset Profile')).toBeInTheDocument();
      expect(screen.getByText('Building Profile')).toBeInTheDocument();
      expect(screen.getByText('Profile for buildings')).toBeInTheDocument();
    });
  });

  it('should display asset attributes when loaded', async () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Attributes')).toBeInTheDocument();
      expect(screen.getByText('temperature')).toBeInTheDocument();
      expect(screen.getByText('25.5')).toBeInTheDocument();
      expect(screen.getByText('humidity')).toBeInTheDocument();
      expect(screen.getByText('60')).toBeInTheDocument();
    });
  });

  it('should display additional information when available', () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByText('Additional Information')).toBeInTheDocument();
    expect(screen.getByText(/"description": "Test description"/)).toBeInTheDocument();
    expect(screen.getByText(/"location": "Test location"/)).toBeInTheDocument();
  });

  it('should handle loading state', () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByText('Loading asset details...')).toBeInTheDocument();
  });

  it('should handle error state when asset profile fails to load', async () => {
    mockAssetService.getAssetProfileInfo.mockRejectedValue(new Error('Failed to load profile'));

    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Failed to load asset details')).toBeInTheDocument();
    });
  });

  it('should display system information correctly', () => {
    render(
      <AssetDetails
        open={true}
        asset={mockAsset}
        onClose={mockOnClose}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByText('System Information')).toBeInTheDocument();
    expect(screen.getByText('asset-1')).toBeInTheDocument();
    expect(screen.getByText('tenant-1')).toBeInTheDocument();
    expect(screen.getByText('customer-1')).toBeInTheDocument();
    expect(screen.getByText('profile-1')).toBeInTheDocument();
  });
});