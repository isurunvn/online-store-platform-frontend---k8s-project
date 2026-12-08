import React from 'react';
import { Grid } from '@mui/material';
import { Product } from '../../types';
import ProductCard from './ProductCard';

const ProductGrid: React.FC<{ products: Product[] }> = ({ products }) => (
  <Grid container spacing={3}>
    {products.map((product) => (
      <Grid item key={product.id} xs={12} sm={6} md={4} lg={3}>
        <ProductCard product={product} />
      </Grid>
    ))}
  </Grid>
);

export default ProductGrid;
