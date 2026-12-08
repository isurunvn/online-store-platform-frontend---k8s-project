import React from 'react';
import { Chip } from '@mui/material';
import { OrderStatus } from '../../types';

const colors = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  SHIPPED: 'primary',
  DELIVERED: 'success',
  CANCELLED: 'default',
} as const;

export const statusLabel = (status: OrderStatus) => status.charAt(0) + status.slice(1).toLowerCase();

const StatusChip: React.FC<{ status: OrderStatus }> = ({ status }) => (
  <Chip size="small" color={colors[status]} label={statusLabel(status)} />
);

export default StatusChip;
