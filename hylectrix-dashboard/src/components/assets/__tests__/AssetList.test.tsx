/**
 * Tests for AssetList component
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { AssetList } from '../AssetList';
import { useAssets } from '../../../hooks/useAssets';
import type { Asset } from '../../../types';

// Mock the useAssets hook
vi.mock('../../../hooks/useAssets');
const mockUseAssets = vi.mocked(useAssets);

// Mock Material-UI components that might cause issues in tests
vi.mock('@mui/material', async () => {
  const actual = await vi.importActual('@mui/material');
  return {
    ...actual,
    Select: ({ children, onChange, value, ...props }: any) => (
      <select {...props} onChange={(e) => onChange({ target: { value: e.target.value } })} value={value}>
        {children}
      </select>
    ),
    MenuItem: ({ children, value, ...props }: any) => (
      <option {...props} value={value}>
        {children}
      </option>
    ),
  };
});

const mockAsset: Asset = {
  id: { id: 'asset-1', entityType: 'ASSET' },
  tenantId: { id: 'tenant-1', entityType: 'TENANT' },
  name: 'Test Asset',
  type: 'Building',
  createdTime: Date.now(),
  label: 'Test Label',
  additionalInfo: {},
};

const mockUseAssetsReturn = {
  assets: [mockAsset],
  loading: false,
  error: null,
  totalCount: 1,
  page: 0,
  pageSize: 10,
  searchText: '',
  assetType: '',
  assetTypes: ['Building', 'Equipment'],
  loadAssets: vi.fn(),
  setPage: vi.fn(),
  setPageSize: vi.fn(),
  setSearchText: vi.fn(),
  setAssetType: vi.fn(),
  refreshAssets: vi.fn(),
  deleteAsset: vi.fn(),
};

describe('AssetList', () => {
  const mockOnViewAsset = vi.fn();
  const mockOnEditAsset = vi.fn();
  const mockOnCreateAsset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAssets.mockReturnValue(mockUseAssetsReturn);
  });

  it('should render asset list with data', () => {
    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    expect(screen.getByText('Assets')).toBeInTheDocument();
    expect(screen.getByText('Test Asset')).toBeInTheDocument();
    expect(screen.getByText('Building')).toBeInTheDocument();
  });

  it('should show add asset button when onCreateAsset is provided', () => {
    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    expect(screen.getByText('Add Asset')).toBeInTheDocument();
  });

  it('should not show add asset button when onCreateAsset is not provided', () => {
    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
      />
    );

    expect(screen.queryByText('Add Asset')).not.toBeInTheDocument();
  });

  it('should call onViewAsset when view button is clicked', () => {
    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    const viewButton = screen.getByLabelText('View Details');
    fireEvent.click(viewButton);

    expect(mockOnViewAsset).toHaveBeenCalledWith(mockAsset);
  });

  it('should call onEditAsset when edit button is clicked', () => {
    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    const editButton = screen.getByLabelText('Edit Asset');
    fireEvent.click(editButton);

    expect(mockOnEditAsset).toHaveBeenCalledWith(mockAsset);
  });

  it('should show delete confirmation dialog when delete button is clicked', () => {
    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    const deleteButton = screen.getByLabelText('Delete Asset');
    fireEvent.click(deleteButton);

    expect(screen.getByText('Delete Asset')).toBeInTheDocument();
    expect(screen.getByText(/Are you sure you want to delete the asset "Test Asset"/)).toBeInTheDocument();
  });

  it('should call deleteAsset when delete is confirmed', async () => {
    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    const deleteButton = screen.getByLabelText('Delete Asset');
    fireEvent.click(deleteButton);

    const confirmButton = screen.getByText('Delete');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(mockUseAssetsReturn.deleteAsset).toHaveBeenCalledWith('asset-1');
    });
  });

  it('should filter assets by type when type is selected', () => {
    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    const typeSelect = screen.getByDisplayValue('All Types');
    fireEvent.change(typeSelect, { target: { value: 'Building' } });

    expect(mockUseAssetsReturn.setAssetType).toHaveBeenCalledWith('Building');
  });

  it('should show loading state', () => {
    mockUseAssets.mockReturnValue({
      ...mockUseAssetsReturn,
      loading: true,
      assets: [],
    });

    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should show error state', () => {
    mockUseAssets.mockReturnValue({
      ...mockUseAssetsReturn,
      error: 'Failed to load assets',
      assets: [],
    });

    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    expect(screen.getByText('Failed to load assets')).toBeInTheDocument();
  });

  it('should show empty state when no assets', () => {
    mockUseAssets.mockReturnValue({
      ...mockUseAssetsReturn,
      assets: [],
      totalCount: 0,
    });

    render(
      <AssetList
        onViewAsset={mockOnViewAsset}
        onEditAsset={mockOnEditAsset}
        onCreateAsset={mockOnCreateAsset}
      />
    );

    expect(screen.getByText('No assets found')).toBeInTheDocument();
  });
});