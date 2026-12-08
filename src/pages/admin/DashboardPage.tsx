import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Grid, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { productService } from '../../api/services/productService';
import { orderService } from '../../api/services/orderService';
import { getErrorMessage } from '../../api/errors';
import { Order, Product } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import StatusChip from '../../components/common/StatusChip';
import { formatDate, formatPrice } from '../../format';

const DashboardPage: React.FC = () => {
  const [data, setData] = useState<{ products: Product[]; productCount: number; orders: Order[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([productService.getProducts(0, 100, { sort: 'stockQuantity,asc' }), orderService.getAllOrders()])
      .then(([page, orders]) => setData({ products: page.content, productCount: page.totalElements, orders }))
      .catch((err) => setError(getErrorMessage(err, 'Could not load the dashboard')));
  }, []);

  if (error) return <ErrorAlert message={error} />;
  if (!data) return <LoadingSpinner />;

  const open = data.orders.filter((o) => o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'CANCELLED');
  const value = data.orders.filter((o) => o.orderStatus !== 'CANCELLED').reduce((sum, o) => sum + o.totalAmount, 0);
  const low = data.products.filter((p) => p.stockQuantity <= 5);
  const cards = [
    ['Products', String(data.productCount)],
    ['Open orders', String(open.length)],
    ['Order value', formatPrice(value)],
    ['Low on stock', String(low.length)],
  ];

  return (
    <Grid container spacing={3}>
      {cards.map(([label, figure]) => (
        <Grid item xs={6} md={3} key={label}>
          <Paper sx={{ p: 3 }}>
            <Typography color="text.secondary">{label}</Typography>
            <Typography variant="h4">{figure}</Typography>
          </Paper>
        </Grid>
      ))}
      <Grid item xs={12} md={7}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6">Recent orders</Typography>
          {data.orders.length === 0 ? <Typography color="text.secondary">No orders yet.</Typography> : (
            <Table size="small">
              <TableHead><TableRow><TableCell>Order</TableCell><TableCell>Date</TableCell><TableCell>Status</TableCell><TableCell align="right">Total</TableCell></TableRow></TableHead>
              <TableBody>
                {data.orders.slice(0, 5).map((o) => (
                  <TableRow key={o.id}><TableCell>#{o.id}</TableCell><TableCell>{formatDate(o.createdAt)}</TableCell><TableCell><StatusChip status={o.orderStatus} /></TableCell><TableCell align="right">{formatPrice(o.totalAmount)}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <Button component={Link} to="/admin/orders" sx={{ mt: 1 }}>Manage orders</Button>
        </Paper>
      </Grid>
      <Grid item xs={12} md={5}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>Low stock</Typography>
          {low.length === 0 && <Typography color="text.secondary">Everything is well stocked.</Typography>}
          {low.slice(0, 6).map((p) => (
            <Alert key={p.id} severity={p.stockQuantity === 0 ? 'error' : 'warning'} sx={{ mb: 1 }}>{p.name}: {p.stockQuantity} left</Alert>
          ))}
          <Button component={Link} to="/admin/products">Manage products</Button>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default DashboardPage;
