import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Button, Paper, Table, TableBody, TableCell, TableContainer, TablePagination, TableHead, TableRow,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Stack,
  Alert, InputAdornment, Tooltip,
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';
import { productService } from '../../api/services/productService';
import { getErrorMessage } from '../../api/errors';
import { Product, Category } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { useNotify } from '../../components/common/Notifier';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatPrice } from '../../format';

// Number boxes are kept as text while typing, and converted only on save.
const emptyForm = { name: '', description: '', price: '', stockQuantity: '', categoryId: '', imageUrl: '' };

const AdminProductsPage: React.FC = () => {
  const notify = useNotify();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [removing, setRemoving] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const latestRequest = useRef(0);

  // Only the first load shows the spinner; later refreshes keep the page in place.
  const refresh = async () => {
    const request = ++latestRequest.current;
    try {
      const [productPage, categoryList] = await Promise.all([
        productService.getProducts(page, pageSize, { search: query.trim(), sort: 'name,asc' }),
        productService.getCategories(),
      ]);
      // A slower, older search must not overwrite the newest one.
      if (request !== latestRequest.current) return;
      // Deleting the last row of a page leaves it empty, so step back one page.
      if (productPage.content.length === 0 && page > 0) {
        setPage(page - 1);
        return;
      }
      setProducts(productPage.content);
      setTotal(productPage.totalElements);
      setCategories(categoryList);
      setLoadError(null);
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Could not load the catalog'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [page, pageSize, query]);

  const openDialog = (product?: Product) => {
    setEditingId(product?.id ?? null);
    setForm(product
      ? {
          name: product.name,
          description: product.description ?? '',
          price: String(product.price),
          stockQuantity: String(product.stockQuantity),
          categoryId: String(product.categoryId),
          imageUrl: product.imageUrl ?? '',
        }
      : { ...emptyForm, categoryId: String(categories[0]?.id ?? '') });
    setSubmitted(false);
    setSaveError(null);
    setDialogOpen(true);
  };

  const errors = {
    name: form.name.trim() ? '' : 'Name is required',
    price: Number(form.price) > 0 ? '' : 'Enter a price greater than 0',
    stockQuantity: /^\d+$/.test(form.stockQuantity) ? '' : 'Enter a whole number, 0 or more',
    categoryId: form.categoryId ? '' : 'Choose a category',
    imageUrl: !form.imageUrl.trim() || /^https?:\/\/.+/.test(form.imageUrl.trim()) ? '' : 'Start with http:// or https://',
  };

  const field = (key: keyof typeof emptyForm) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((current) => ({ ...current, [key]: e.target.value })),
    error: submitted && !!errors[key as keyof typeof errors],
    helperText: submitted ? errors[key as keyof typeof errors] : '',
    fullWidth: true,
  });

  const saveProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      categoryId: Number(form.categoryId),
      imageUrl: form.imageUrl.trim(),
    };
    setBusy(true);
    setSaveError(null);
    try {
      if (editingId) await productService.updateProduct(editingId, payload);
      else await productService.createProduct(payload);
      setDialogOpen(false);
      notify(editingId ? 'Product updated' : 'Product added');
      await refresh();
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Could not save the product'));
    } finally {
      setBusy(false);
    }
  };

  const deleteProduct = async (product: Product) => {
    try {
      await productService.deleteProduct(product.id);
      notify('Product deleted');
      await refresh();
    } catch (err) {
      notify(getErrorMessage(err, 'Could not delete the product'), 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <Stack spacing={2}>
      {loadError && <ErrorAlert message={loadError} />}
      {categories.length === 0 && !loadError && (
        <Alert severity="info" action={<Button component={Link} to="/admin/categories" color="inherit">Create a category</Button>}>
          A product needs a category. Create one first.
        </Alert>
      )}
      <Box display="flex" gap={2} flexWrap="wrap" justifyContent="space-between">
        <TextField size="small" label="Search products" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} sx={{ minWidth: 240 }} />
        <Button variant="contained" startIcon={<Add />} onClick={() => openDialog()} disabled={categories.length === 0}>
          Add product
        </Button>
      </Box>
      <Paper>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="right">Stock</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.length === 0 && (
                <TableRow><TableCell colSpan={5} align="center">{query.trim() ? 'No product matches that search.' : 'No products yet.'}</TableCell></TableRow>
              )}
              {products.map((product) => (
                <TableRow key={product.id} hover>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.categoryName || product.categoryId}</TableCell>
                  <TableCell align="right">{formatPrice(product.price)}</TableCell>
                  <TableCell align="right">{product.stockQuantity}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton color="primary" aria-label={`Edit ${product.name}`} onClick={() => openDialog(product)}><Edit /></IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton color="error" aria-label={`Delete ${product.name}`} onClick={() => setRemoving(product)}><Delete /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={pageSize} rowsPerPageOptions={[10, 25, 50]}
          onPageChange={(_, next) => setPage(next)} onRowsPerPageChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }} />
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={saveProduct} noValidate>
          <DialogTitle>{editingId ? 'Edit product' : 'Add product'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              {saveError && <Alert severity="error">{saveError}</Alert>}
              <TextField label="Name" autoFocus {...field('name')} />
              <TextField label="Description" multiline rows={3} inputProps={{ maxLength: 255 }} {...field('description')} />
              <TextField label="Image URL (optional)" placeholder="https://..." {...field('imageUrl')} />
              <TextField label="Price" type="number" inputProps={{ min: 0, step: '0.01' }}
                InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }} {...field('price')} />
              <TextField label="Stock quantity" type="number" inputProps={{ min: 0, step: 1 }} {...field('stockQuantity')} />
              <TextField select label="Category" {...field('categoryId')}>
                {categories.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Saving...' : 'Save'}</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog open={!!removing} title={`Delete "${removing?.name}"?`} message="Past orders keep their record of it." confirmLabel="Delete"
        onClose={() => setRemoving(null)} onConfirm={() => removing && deleteProduct(removing)} />
    </Stack>
  );
};

export default AdminProductsPage;
