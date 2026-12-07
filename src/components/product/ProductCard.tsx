import React from 'react';
import { Card, CardContent, Typography, CardActions, Button, Chip, Box } from '@mui/material';
import { Product } from '../../types';
import { Link } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useNotify } from '../common/Notifier';
import ProductImage from './ProductImage';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const notify = useNotify();

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <ProductImage name={product.name} height={160} />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography gutterBottom variant="h6" component="h2" noWrap>
          {product.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" noWrap>
          {product.description}
        </Typography>
        <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
          <Typography variant="h6" color="primary">
            ${product.price.toFixed(2)}
          </Typography>
          <Chip 
            label={product.stockQuantity > 0 ? `In Stock: ${product.stockQuantity}` : 'Out of Stock'} 
            color={product.stockQuantity > 0 ? "success" : "error"} 
            size="small"
          />
        </Box>
        <Typography variant="caption" color="text.secondary" display="block" mt={1}>
          Category: {product.categoryName || product.categoryId}
        </Typography>
      </CardContent>
      <CardActions>
        <Button size="small" component={Link} to={`/products/${product.id}`}>
          View Details
        </Button>
        <Button 
          size="small" 
          variant="contained" 
          disabled={product.stockQuantity === 0}
          onClick={() => { addToCart(product, 1); notify(`${product.name} added to cart`); }}
          sx={{ ml: 'auto' }}
        >
          Add to Cart
        </Button>
      </CardActions>
    </Card>
  );
};

export default ProductCard;
