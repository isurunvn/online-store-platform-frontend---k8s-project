import React, { useEffect, useState } from 'react';
import { Box, Button, MenuItem, Paper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { ReceiptLongOutlined } from '@mui/icons-material';
import { orderService } from '../../api/services/orderService';
import { getErrorMessage } from '../../api/errors';
import { Order, OrderStatus } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusChip, { statusLabel } from '../../components/common/StatusChip';
import { useNotify } from '../../components/common/Notifier';
import { formatDate, formatPrice } from '../../format';

const actionLabel: Record<OrderStatus, string> = {
  PENDING: 'Reopen',
  CONFIRMED: 'Confirm',
  SHIPPED: 'Mark shipped',
  DELIVERED: 'Mark delivered',
  CANCELLED: 'Cancel',
};

const AdminOrdersPage: React.FC = () => {
  const notify = useNotify();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('ALL');
  const [cancelling, setCancelling] = useState<Order | null>(null);

  const refresh = () => orderService.getAllOrders()
    .then((list) => { setOrders(list); setError(null); })
    .catch((err) => setError(getErrorMessage(err, 'Could not load orders')));

  useEffect(() => { refresh(); }, []);

  const move = async (order: Order, status: OrderStatus) => {
    try {
      await orderService.updateStatus(order.id, status);
      notify(`Order #${order.id} is now ${statusLabel(status).toLowerCase()}`);
    } catch (err) {
      notify(getErrorMessage(err, 'Could not update the order'), 'error');
    }
    await refresh();
  };

  if (error) return <ErrorAlert message={error} />;
  if (!orders) return <LoadingSpinner />;
  if (orders.length === 0) return <EmptyState icon={<ReceiptLongOutlined />} title="No orders yet" />;

  const visible = orders.filter((o) => filter === 'ALL' || o.orderStatus === filter);

  return (
    <Box>
      <TextField select size="small" label="Status" value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ minWidth: 200, mb: 2 }}>
        <MenuItem value="ALL">All orders</MenuItem>
        {(Object.keys(actionLabel) as OrderStatus[]).map((s) => <MenuItem key={s} value={s}>{statusLabel(s)}</MenuItem>)}
      </TextField>
      <Paper sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead><TableRow><TableCell>Order</TableCell><TableCell>Customer</TableCell><TableCell>Items</TableCell><TableCell align="right">Total</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {visible.length === 0 && <TableRow><TableCell colSpan={6} align="center">No orders with that status.</TableCell></TableRow>}
            {visible.map((o) => (
              <TableRow key={o.id} hover>
                <TableCell>#{o.id}<Typography variant="body2" color="text.secondary">{formatDate(o.createdAt)}</Typography></TableCell>
                <TableCell>{o.customerEmail || o.userId}<Typography variant="body2" color="text.secondary">{o.shippingAddress}</Typography></TableCell>
                <TableCell>{o.orderItems.map((i) => <Typography key={i.id} variant="body2">{i.quantity} × {i.productName || `#${i.productId}`}</Typography>)}</TableCell>
                <TableCell align="right">{formatPrice(o.totalAmount)}</TableCell>
                <TableCell><StatusChip status={o.orderStatus} /></TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  {o.nextStatuses.map((status) => (
                    <Button key={status} size="small" sx={{ ml: 1 }} color={status === 'CANCELLED' ? 'error' : 'primary'}
                      variant={status === 'CANCELLED' ? 'text' : 'contained'}
                      onClick={() => (status === 'CANCELLED' ? setCancelling(o) : move(o, status))}>
                      {actionLabel[status]}
                    </Button>
                  ))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
      <ConfirmDialog open={!!cancelling} title={`Cancel order #${cancelling?.id}?`} message="The items go back into stock." confirmLabel="Cancel order"
        onClose={() => setCancelling(null)} onConfirm={() => cancelling && move(cancelling, 'CANCELLED')} />
    </Box>
  );
};

export default AdminOrdersPage;
