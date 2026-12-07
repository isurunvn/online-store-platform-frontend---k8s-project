import React from 'react';
import { Box, Button, Card, CardActionArea, CardContent, Typography } from '@mui/material';
import { AddShoppingCart } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { useCart } from '../../hooks/useCart';
import { useNotify } from '../common/Notifier';
import { formatPrice } from '../../format';
import ProductImage from './ProductImage';

export const stockText = (stock: number) => (stock === 0 ? 'Out of stock' : stock <= 5 ? `Only ${stock} left` : 'In stock');
export const stockColor = (stock: number) => (stock === 0 ? 'error.main' : stock <= 5 ? 'warning.dark' : 'success.main');

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart, cartItems } = useCart();
  const notify = useNotify();
  const inCart = cartItems.find((item) => item.product.id === product.id)?.quantity ?? 0;

  const add = () => {
    if (inCart >= product.stockQuantity) {
      notify(`You already have all ${product.stockQuantity} in your cart`, 'info');
      return;
    }
    addToCart(product, 1);
    notify(`${product.name} added to cart`);
  };

  return (
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardActionArea component={Link} to={`/products/${product.id}`}>
        <ProductImage name={product.name} src={product.imageUrl} height={180} />
        <CardContent sx={{ pb: 1 }}>
          <Typography variant="caption" color="text.secondary">{product.categoryName}</Typography>
          <Typography variant="h6" component="h2" noWrap>{product.name}</Typography>
          <Typography variant="body2" color="text.secondary" noWrap>{product.description || ' '}</Typography>
        </CardContent>
      </CardActionArea>
      <Box px={2} pb={2} mt="auto">
        <Box display="flex" justifyContent="space-between" alignItems="baseline" mb={1.5}>
          <Typography variant="h6">{formatPrice(product.price)}</Typography>
          <Typography variant="caption" color={stockColor(product.stockQuantity)}>{stockText(product.stockQuantity)}</Typography>
        </Box>
        <Button fullWidth variant="contained" startIcon={<AddShoppingCart />} disabled={product.stockQuantity === 0} onClick={add}>
          {product.stockQuantity === 0 ? 'Sold out' : 'Add to cart'}
        </Button>
      </Box>
    </Card>
  );
};

export default ProductCard;
