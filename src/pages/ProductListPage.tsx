import React, { useEffect, useState } from 'react';
import { Box, Chip, FormControlLabel, InputAdornment, MenuItem, Pagination, Paper, Switch, TextField, Typography, Button } from '@mui/material';
import { Search, SearchOff } from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';
import { productService } from '../api/services/productService';
import { getErrorMessage } from '../api/errors';
import { Category, PagedResponse, Product } from '../types';
import ErrorAlert from '../components/common/ErrorAlert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const PAGE_SIZE = 12;

const ProductListPage: React.FC = () => {
  // Filters live in the URL, so the back button and shared links keep them.
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const categoryId = Number(params.get('category')) || undefined;
  const inStock = params.get('inStock') === 'true';
  const sort = params.get('sort') ?? 'name,asc';
  const page = Number(params.get('page')) || 1;

  const [text, setText] = useState(search);
  const [result, setResult] = useState<PagedResponse<Product> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);

  const setParam = (key: string, value: string) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    }, { replace: true });

  useEffect(() => {
    productService.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  // Wait for a pause in typing before searching.
  useEffect(() => {
    if (text.trim() === search) return;
    const timer = setTimeout(() => setParam('q', text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text, search]);

  useEffect(() => {
    let stale = false;
    productService.getProducts(page - 1, PAGE_SIZE, { search, categoryId, inStock, sort })
      .then((data) => { if (!stale) { setResult(data); setError(null); } })
      .catch((err) => { if (!stale) setError(getErrorMessage(err, 'Could not load products')); });
    return () => { stale = true; };
  }, [search, categoryId, inStock, sort, page]);

  const filtered = Boolean(search || categoryId || inStock);
  const clear = () => { setText(''); setParams({}, { replace: true }); };

  return (
    <Box>
      <Paper sx={{ p: { xs: 3, md: 5 }, mb: 3, border: 0, color: 'common.white', background: 'linear-gradient(120deg, #27358f, #5566d6)' }}>
        <Typography variant="h4" component="h1">Find your next favourite thing</Typography>
        <Typography sx={{ opacity: 0.85, mt: 1 }}>Browse the catalog, add to your cart and check out in a minute.</Typography>
      </Paper>

      <Box display="flex" gap={2} flexWrap="wrap" alignItems="center" mb={2}>
        <TextField size="small" placeholder="Search products" value={text} onChange={(e) => setText(e.target.value)}
          inputProps={{ 'aria-label': 'Search products' }} sx={{ flex: 1, minWidth: 220, bgcolor: 'common.white' }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }} />
        <TextField select size="small" label="Sort by" value={sort} onChange={(e) => setParam('sort', e.target.value)} sx={{ minWidth: 190, bgcolor: 'common.white' }}>
          <MenuItem value="name,asc">Name</MenuItem>
          <MenuItem value="price,asc">Price: low to high</MenuItem>
          <MenuItem value="price,desc">Price: high to low</MenuItem>
          <MenuItem value="createdAt,desc">Newest</MenuItem>
        </TextField>
        <FormControlLabel label="In stock only" control={<Switch checked={inStock} onChange={(e) => setParam('inStock', e.target.checked ? 'true' : '')} />} />
      </Box>

      {categories.length > 0 && (
        <Box display="flex" gap={1} flexWrap="wrap" mb={3}>
          <Chip label="All" color={!categoryId ? 'primary' : 'default'} onClick={() => setParam('category', '')} />
          {categories.map((category) => (
            <Chip key={category.id} label={category.name} color={categoryId === category.id ? 'primary' : 'default'}
              onClick={() => setParam('category', String(category.id))} />
          ))}
        </Box>
      )}

      {error && <ErrorAlert message={error} />}
      {!result && !error && <LoadingSpinner />}

      {result && result.content.length === 0 && (
        <EmptyState icon={<SearchOff />} title={filtered ? 'Nothing matches those filters' : 'The store has no products yet'}
          action={filtered ? <Button variant="outlined" onClick={clear}>Clear filters</Button> : undefined} />
      )}
      {result && <ProductGrid products={result.content} />}

      {result && result.totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination count={result.totalPages} page={page} onChange={(_e, value) => setParam('page', String(value))} color="primary" />
        </Box>
      )}
    </Box>
  );
};

export default ProductListPage;
