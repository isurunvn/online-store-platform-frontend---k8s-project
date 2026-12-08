import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Divider, FormControlLabel, Grid, IconButton, Paper, Radio, RadioGroup, Typography } from '@mui/material';
import { Add, Remove, DeleteOutline, ShoppingCartOutlined } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { orderService } from '../api/services/orderService';
import { productService } from '../api/services/productService';
import { userService } from '../api/services/userService';
import { getErrorMessage } from '../api/errors';
import { Address } from '../types';
import { useNotify } from '../components/common/Notifier';
import EmptyState from '../components/common/EmptyState';
import AddressForm from '../components/AddressForm';
import ProductImage from '../components/product/ProductImage';
import { formatPrice } from '../format';

const CartPage: React.FC = () => {
  const { cartItems, updateQuantity, removeFromCart, refreshProducts, totalItems, totalPrice, clearCart } = useCart();
  const { isAuthenticated, isCustomer, login } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState<number>();
  const [addingAddress, setAddingAddress] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The saved cart may be old: re-check prices and stock when the page opens.
  useEffect(() => {
    const ids = cartItems.map((item) => item.product.id);
    Promise.allSettled(ids.map((id) => productService.getProductById(id))).then((results) => {
      const latest = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
      const missing = ids.filter((_id, i) => {
        const r = results[i];
        return r.status === 'rejected' && axios.isAxiosError(r.reason) && r.reason.response?.status === 404;
      });
      refreshProducts(latest, missing);
    });
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    userService.getMe()
      .then(() => userService.getAddresses())
      .then((list) => { setAddresses(list); setAddressId(list[0]?.id); })
      .catch((err) => setError(getErrorMessage(err, 'Could not load your addresses')));
  }, [isAuthenticated]);

  const soldOut = cartItems.filter((item) => item.product.stockQuantity === 0);

  const placeOrder = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const order = await orderService.createOrder({
        items: cartItems.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
        addressId,
      });
      clearCart();
      notify(`Order #${order.id} placed`);
      navigate('/orders');
    } catch (err) {
      setError(getErrorMessage(err, 'Checkout failed'));
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <EmptyState icon={<ShoppingCartOutlined />} title="Your cart is empty"
        action={<Button variant="contained" component={Link} to="/products">Continue shopping</Button>} />
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>Your cart</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {cartItems.map(({ product, quantity }) => (
            <Paper key={product.id} sx={{ p: 2, mb: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Box width={72} borderRadius={1} overflow="hidden"><ProductImage name={product.name} src={product.imageUrl} height={72} /></Box>
              <Box flex={1} minWidth={140}>
                <Typography component={Link} to={`/products/${product.id}`} fontWeight={600} color="inherit" sx={{ textDecoration: 'none' }}>{product.name}</Typography>
                <Typography variant="body2" color="text.secondary">{formatPrice(product.price)} each</Typography>
                {product.stockQuantity === 0 && <Typography variant="body2" color="error">Sold out — remove it to continue</Typography>}
              </Box>
              <Box display="flex" alignItems="center">
                <IconButton aria-label={`Decrease ${product.name}`} onClick={() => updateQuantity(product.id, quantity - 1)} disabled={quantity <= 1}><Remove /></IconButton>
                <Typography minWidth={28} textAlign="center">{quantity}</Typography>
                <IconButton aria-label={`Increase ${product.name}`} onClick={() => updateQuantity(product.id, quantity + 1)} disabled={quantity >= product.stockQuantity}><Add /></IconButton>
              </Box>
              <Typography fontWeight={700} minWidth={90} textAlign="right">{formatPrice(product.price * quantity)}</Typography>
              <IconButton aria-label={`Remove ${product.name}`} color="error" onClick={() => removeFromCart(product.id)}><DeleteOutline /></IconButton>
            </Paper>
          ))}

          {isAuthenticated && isCustomer && (
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>Delivery address</Typography>
              <RadioGroup value={addressId ?? ''} onChange={(e) => setAddressId(Number(e.target.value))}>
                {addresses.map((a) => (
                  <FormControlLabel key={a.id} value={a.id} control={<Radio />}
                    label={[a.street, a.city, a.state, a.postalCode, a.country].filter(Boolean).join(', ')} />
                ))}
              </RadioGroup>
              {addingAddress || addresses.length === 0 ? (
                <Box mt={2}>
                  <AddressForm
                    onSaved={(saved) => { setAddresses((current) => [...current, saved]); setAddressId(saved.id); setAddingAddress(false); }}
                    onCancel={addresses.length > 0 ? () => setAddingAddress(false) : undefined} />
                </Box>
              ) : (
                <Button onClick={() => setAddingAddress(true)}>Use a new address</Button>
              )}
            </Paper>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, position: { md: 'sticky' }, top: 88 }}>
            <Typography variant="h6">Order summary</Typography>
            <Box display="flex" justifyContent="space-between" mt={2}><Typography>Items ({totalItems})</Typography><Typography>{formatPrice(totalPrice)}</Typography></Box>
            <Box display="flex" justifyContent="space-between" mt={1}><Typography>Delivery</Typography><Typography>Free</Typography></Box>
            <Divider sx={{ my: 2 }} />
            <Box display="flex" justifyContent="space-between" mb={2}><Typography variant="h6">Total</Typography><Typography variant="h6" color="primary">{formatPrice(totalPrice)}</Typography></Box>

            {!isAuthenticated && <Button variant="contained" size="large" fullWidth onClick={login}>Sign in to check out</Button>}
            {isAuthenticated && !isCustomer && <Alert severity="info">This account has no CUSTOMER role, so it can't place orders. Sign in with a customer account.</Alert>}
            {isAuthenticated && isCustomer && (
              <>
                <Button variant="contained" size="large" fullWidth onClick={placeOrder} disabled={submitting || !addressId || soldOut.length > 0}>
                  {submitting ? 'Placing order...' : 'Place order'}
                </Button>
                {!addressId && <Typography variant="body2" color="text.secondary" mt={1}>Save a delivery address to place the order.</Typography>}
                <Typography variant="caption" color="text.secondary" display="block" mt={1}>No payment is taken: this is a demo store.</Typography>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CartPage;
