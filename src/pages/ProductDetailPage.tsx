import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Box, Breadcrumbs, Button, Grid, IconButton, Paper, Typography, Link as MuiLink } from '@mui/material';
import { Add, Remove, AddShoppingCart, SearchOff } from '@mui/icons-material';
import { productService } from '../api/services/productService';
import { getErrorMessage } from '../api/errors';
import { Product } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { useCart } from '../hooks/useCart';
import { useNotify } from '../components/common/Notifier';
import ProductImage from '../components/product/ProductImage';
import { stockColor, stockText } from '../components/product/ProductCard';
import { formatPrice } from '../format';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart, cartItems } = useCart();
  const notify = useNotify();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!id) return;
    setProduct(null);
    setError(null);
    setQuantity(1);
    productService.getProductById(id).then(setProduct).catch((err) => setError(getErrorMessage(err, 'Could not load this product')));
  }, [id]);

  if (error) return <EmptyState icon={<SearchOff />} title="Product unavailable" hint={error} action={<Button component={Link} to="/products" variant="contained">Back to products</Button>} />;
  if (!product) return <LoadingSpinner />;

  const inCart = cartItems.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const available = Math.max(0, product.stockQuantity - inCart);

  const add = () => {
    addToCart(product, quantity);
    notify(`${quantity} × ${product.name} added to cart`);
    setQuantity(1);
  };

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <MuiLink component={Link} to="/products" underline="hover">Products</MuiLink>
        <MuiLink component={Link} to={`/products?category=${product.categoryId}`} underline="hover">{product.categoryName}</MuiLink>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Paper sx={{ p: { xs: 2, md: 4 } }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Box borderRadius={2} overflow="hidden"><ProductImage name={product.name} src={product.imageUrl} height={380} /></Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h4" component="h1">{product.name}</Typography>
            <Typography variant="h4" color="primary" my={2}>{formatPrice(product.price)}</Typography>
            <Typography color={stockColor(product.stockQuantity)} fontWeight={600}>{stockText(product.stockQuantity)}</Typography>
            <Typography color="text.secondary" my={3}>{product.description || 'No description yet.'}</Typography>

            {available > 0 && (
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Typography mr={1}>Quantity</Typography>
                <IconButton aria-label="Decrease quantity" onClick={() => setQuantity((q) => q - 1)} disabled={quantity <= 1}><Remove /></IconButton>
                <Typography minWidth={32} textAlign="center">{quantity}</Typography>
                <IconButton aria-label="Increase quantity" onClick={() => setQuantity((q) => q + 1)} disabled={quantity >= available}><Add /></IconButton>
              </Box>
            )}
            <Box display="flex" gap={2} flexWrap="wrap">
              <Button variant="contained" size="large" startIcon={<AddShoppingCart />} disabled={available === 0} onClick={add}>
                {product.stockQuantity === 0 ? 'Sold out' : available === 0 ? 'All available are in your cart' : 'Add to cart'}
              </Button>
              {inCart > 0 && <Button component={Link} to="/cart" size="large" variant="outlined">View cart ({inCart})</Button>}
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default ProductDetailPage;
