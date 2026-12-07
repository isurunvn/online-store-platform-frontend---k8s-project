import React, { useEffect, useState } from 'react';
import { Typography, Box, Pagination, TextField, MenuItem } from '@mui/material';
import ProductGrid from '../components/product/ProductGrid';
import { productService } from '../api/services/productService';
import { getErrorMessage } from '../api/errors';
import { Product, Category } from '../types';
import ErrorAlert from '../components/common/ErrorAlert';

const PAGE_SIZE = 12;

const ProductListPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);

  useEffect(() => {
    // A learning-sized catalog: load it once, then filter and sort in the browser.
    Promise.all([productService.getProducts(0, 100), productService.getCategories()])
      .then(([productPage, categoryList]) => {
        setProducts(productPage.content);
        setCategories(categoryList);
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load products')))
      .finally(() => setLoading(false));
  }, []);

  const term = search.trim().toLowerCase();
  const matches = products
    .filter((p) => categoryId === 'all' || String(p.categoryId) === categoryId)
    .filter((p) => `${p.name} ${p.description ?? ''}`.toLowerCase().includes(term))
    .sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price;
      if (sort === 'price-high') return b.price - a.price;
      return a.name.localeCompare(b.name);
    });
  const pageCount = Math.ceil(matches.length / PAGE_SIZE);

  // Any filter change goes back to the first page.
  const filter = (set: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    setPage(1);
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>Products</Typography>
      <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
        <TextField size="small" label="Search products" value={search} onChange={filter(setSearch)} sx={{ flex: 1, minWidth: 200 }} />
        <TextField select size="small" label="Category" value={categoryId} onChange={filter(setCategoryId)} sx={{ minWidth: 180 }}>
          <MenuItem value="all">All categories</MenuItem>
          {categories.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Sort by" value={sort} onChange={filter(setSort)} sx={{ minWidth: 180 }}>
          <MenuItem value="name">Name</MenuItem>
          <MenuItem value="price-low">Price: low to high</MenuItem>
          <MenuItem value="price-high">Price: high to low</MenuItem>
        </TextField>
      </Box>

      {error && <ErrorAlert message={error} />}

      <ProductGrid products={matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} loading={loading} />

      {pageCount > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination count={pageCount} page={page} onChange={(_e, value) => setPage(value)} color="primary" />
        </Box>
      )}
    </Box>
  );
};

export default ProductListPage;
