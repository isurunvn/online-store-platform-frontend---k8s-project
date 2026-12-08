import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, Divider, Paper, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { ReceiptLongOutlined } from '@mui/icons-material';
import { orderService } from '../api/services/orderService';
import { getErrorMessage } from '../api/errors';
import { Order, OrderStatus } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import EmptyState from '../components/common/EmptyState';
import StatusChip, { statusLabel } from '../components/common/StatusChip';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useNotify } from '../components/common/Notifier';
import { formatDate, formatPrice } from '../format';

const steps: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

const OrdersPage: React.FC = () => {
  const notify = useNotify();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<Order | null>(null);

  useEffect(() => {
    orderService.getMyOrders().then(setOrders).catch((err) => setError(getErrorMessage(err, 'Could not load your orders')));
  }, []);

  const cancel = async (order: Order) => {
    try {
      const updated = await orderService.cancelOrder(order.id);
      setOrders((current) => current?.map((o) => (o.id === updated.id ? updated : o)) ?? null);
      notify(`Order #${order.id} cancelled`);
    } catch (err) {
      notify(getErrorMessage(err, 'Could not cancel the order'), 'error');
    }
  };

  if (error) return <ErrorAlert message={error} />;
  if (!orders) return <LoadingSpinner />;

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>My orders</Typography>
      {orders.length === 0 && (
        <EmptyState icon={<ReceiptLongOutlined />} title="No orders yet"
          action={<Button variant="contained" component={Link} to="/products">Start shopping</Button>} />
      )}
      {orders.map((order) => (
        <Paper key={order.id} sx={{ p: 3, mb: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
            <Box>
              <Typography variant="h6">Order #{order.id}</Typography>
              <Typography variant="body2" color="text.secondary">Placed {formatDate(order.createdAt)}</Typography>
            </Box>
            <StatusChip status={order.orderStatus} />
          </Box>

          {order.orderStatus !== 'CANCELLED' && (
            <Stepper activeStep={steps.indexOf(order.orderStatus) + 1} alternativeLabel sx={{ my: 2 }}>
              {steps.map((step) => <Step key={step}><StepLabel>{step === 'PENDING' ? 'Placed' : statusLabel(step)}</StepLabel></Step>)}
            </Stepper>
          )}

          <Divider sx={{ my: 2 }} />
          {order.orderItems.map((item) => (
            <Box key={item.id} display="flex" justifyContent="space-between" py={0.5}>
              <Typography>{item.quantity} × {item.productName || `Product #${item.productId}`}</Typography>
              <Typography>{formatPrice(item.quantity * item.unitPrice)}</Typography>
            </Box>
          ))}
          <Divider sx={{ my: 2 }} />
          <Box display="flex" justifyContent="space-between" flexWrap="wrap" gap={1}>
            <Typography variant="body2" color="text.secondary">{order.shippingAddress && `Delivering to ${order.shippingAddress}`}</Typography>
            <Typography fontWeight={700}>Total {formatPrice(order.totalAmount)}</Typography>
          </Box>
          {order.nextStatuses.includes('CANCELLED') && (
            <Button color="error" sx={{ mt: 1 }} onClick={() => setCancelling(order)}>Cancel order</Button>
          )}
        </Paper>
      ))}
      <ConfirmDialog open={!!cancelling} title={`Cancel order #${cancelling?.id}?`} message="The items go back into stock. This cannot be undone."
        confirmLabel="Cancel order" onClose={() => setCancelling(null)} onConfirm={() => cancelling && cancel(cancelling)} />
    </Box>
  );
};

export default OrdersPage;
