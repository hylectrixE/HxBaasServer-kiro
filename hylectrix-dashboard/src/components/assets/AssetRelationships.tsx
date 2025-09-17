/**
 * Asset relationships visualization component
 */

import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Alert,
  Divider,
  IconButton,
  Collapse,
} from '@mui/material';
import {
  AccountTree as RelationIcon,
  DeviceHub as DeviceIcon,
  Business as AssetIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Link as LinkIcon,
  Apartment as TenantIcon,
} from '@mui/icons-material';
import { LoadingSpinner } from '../shared';
import { apiService } from '../../services/instances';
import type { Asset, EntityRelationInfo } from '../../types';

export interface AssetRelationshipsProps {
  asset: Asset;
}

interface RelationGroup {
  type: string;
  relations: EntityRelationInfo[];
}

export function AssetRelationships({ asset }: AssetRelationshipsProps) {
  const [relations, setRelations] = useState<EntityRelationInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['Contains', 'Manages']));

  useEffect(() => {
    const loadRelations = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load relations from this asset
        const fromRelations = await apiService.get<EntityRelationInfo[]>(
          `/relations/info?fromId=${asset.id.id}&fromType=ASSET`
        );

        // Load relations to this asset
        const toRelations = await apiService.get<EntityRelationInfo[]>(
          `/relations/info?toId=${asset.id.id}&toType=ASSET`
        );

        // Combine and deduplicate relations
        const allRelations = [...fromRelations, ...toRelations];
        const uniqueRelations = allRelations.filter((relation, index, self) => 
          index === self.findIndex(r => 
            r.from.id === relation.from.id && 
            r.to.id === relation.to.id && 
            r.type === relation.type
          )
        );

        setRelations(uniqueRelations);
      } catch (err) {
        console.error('Failed to load asset relations:', err);
        setError('Failed to load asset relationships');
      } finally {
        setLoading(false);
      }
    };

    loadRelations();
  }, [asset]);

  const toggleGroup = (groupType: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupType)) {
      newExpanded.delete(groupType);
    } else {
      newExpanded.add(groupType);
    }
    setExpandedGroups(newExpanded);
  };

  const getEntityIcon = (entityType: string) => {
    switch (entityType) {
      case 'DEVICE':
        return <DeviceIcon color="primary" />;
      case 'ASSET':
        return <AssetIcon color="secondary" />;
      case 'TENANT':
        return <TenantIcon color="action" />;
      default:
        return <LinkIcon color="action" />;
    }
  };

  const getRelationDirection = (relation: EntityRelationInfo) => {
    const isFromAsset = relation.from.id === asset.id.id;
    return isFromAsset ? 'outgoing' : 'incoming';
  };

  const getRelatedEntity = (relation: EntityRelationInfo) => {
    const isFromAsset = relation.from.id === asset.id.id;
    return isFromAsset ? relation.to : relation.from;
  };

  const getRelatedEntityName = (relation: EntityRelationInfo) => {
    const isFromAsset = relation.from.id === asset.id.id;
    return isFromAsset ? relation.toName : relation.fromName;
  };

  // Group relations by type
  const relationGroups: RelationGroup[] = relations.reduce((groups, relation) => {
    const existingGroup = groups.find(g => g.type === relation.type);
    if (existingGroup) {
      existingGroup.relations.push(relation);
    } else {
      groups.push({
        type: relation.type,
        relations: [relation]
      });
    }
    return groups;
  }, [] as RelationGroup[]);

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <LoadingSpinner message="Loading relationships..." />
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent>
          <Alert severity="error">{error}</Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <RelationIcon color="primary" />
          <Typography variant="h6">
            Asset Relationships
          </Typography>
          <Chip 
            label={`${relations.length} relations`} 
            size="small" 
            variant="outlined" 
          />
        </Box>

        {relationGroups.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
            No relationships found for this asset
          </Typography>
        ) : (
          <Box>
            {relationGroups.map((group, groupIndex) => (
              <Box key={group.type}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    py: 1,
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                  onClick={() => toggleGroup(group.type)}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle2" fontWeight="medium">
                      {group.type}
                    </Typography>
                    <Chip 
                      label={group.relations.length} 
                      size="small" 
                      variant="outlined" 
                    />
                  </Box>
                  <IconButton size="small">
                    {expandedGroups.has(group.type) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  </IconButton>
                </Box>

                <Collapse in={expandedGroups.has(group.type)}>
                  <List dense sx={{ pl: 2 }}>
                    {group.relations.map((relation, relationIndex) => {
                      const relatedEntity = getRelatedEntity(relation);
                      const relatedEntityName = getRelatedEntityName(relation);
                      const direction = getRelationDirection(relation);

                      return (
                        <ListItem key={relationIndex} sx={{ py: 0.5 }}>
                          <ListItemIcon sx={{ minWidth: 36 }}>
                            {getEntityIcon(relatedEntity.entityType)}
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2">
                                  {relatedEntityName || 'Unknown'}
                                </Typography>
                                <Chip
                                  label={relatedEntity.entityType}
                                  size="small"
                                  variant="outlined"
                                  sx={{ fontSize: '0.75rem', height: 20 }}
                                />
                                <Chip
                                  label={direction}
                                  size="small"
                                  color={direction === 'outgoing' ? 'primary' : 'secondary'}
                                  variant="outlined"
                                  sx={{ fontSize: '0.75rem', height: 20 }}
                                />
                              </Box>
                            }
                            secondary={
                              <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                                {relatedEntity.id}
                              </Typography>
                            }
                          />
                        </ListItem>
                      );
                    })}
                  </List>
                </Collapse>

                {groupIndex < relationGroups.length - 1 && <Divider sx={{ my: 1 }} />}
              </Box>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}