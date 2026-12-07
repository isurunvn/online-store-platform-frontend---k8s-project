import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Chip, Stack,
  Alert, InputAdornment, Tooltip,
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';
import { productService } from '../../api/services/productService';
import { getErrorMessage } from '../../api/errors';
import { Product, Category } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { useNotify } from '../../components/common/Notifier';

// Number boxes are kept as text while typing, and converted only on save.
const emptyForm = { name: '', description: '', price: '', stockQuantity: '', categoryId: '' };

const AdminProductsPage: React.FC = () => {
  const notify = useNotify();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [busy, setBusy] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Only the first load shows the spinner; later refreshes keep the page in place.
  const refresh = async () => {
    try {
      const [productPage, categoryList] = await Promise.all([
        productService.getProducts(0, 100),
        productService.getCategories(),
      ]);
      setProducts(productPage.content);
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
  }, []);

  const createCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = categoryName.trim();
    if (!name) return;
    setBusy(true);
    try {
      await productService.createCategory(name);
      setCategoryName('');
      notify(`Category "${name}" created`);
      await refresh();
    } catch (err) {
      notify(getErrorMessage(err, 'Could not create the category'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const deleteCategory = async (category: Category) => {
    if (!window.confirm(`Delete the category "${category.name}"?`)) return;
    try {
      await productService.deleteCategory(category.id);
      notify(`Category "${category.name}" deleted`);
      await refresh();
    } catch (err) {
      notify(getErrorMessage(err, 'Could not delete the category (is a product still using it?)'), 'error');
    }
  };

  const openDialog = (product?: Product) => {
    setEditingId(product?.id ?? null);
    setForm(product
      ? {
          name: product.name,
          description: product.description ?? '',
          price: String(product.price),
          stockQuantity: String(product.stockQuantity),
          categoryId: String(product.categoryId),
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
    if (!window.confirm(`Delete "${product.name}"?`)) return;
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
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">Manage Products</Typography>
      {loadError && <ErrorAlert message={loadError} />}

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>1. Categories</Typography>
        <Box component="form" onSubmit={createCategory} display="flex" gap={2} flexWrap="wrap" mb={2}>
          <TextField size="small" label="New category name" value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)} />
          <Button type="submit" variant="contained" disabled={busy || !categoryName.trim()}>
            Create category
          </Button>
        </Box>
        {categories.length === 0
          ? <Typography color="text.secondary">No categories yet. Create one before adding a product.</Typography>
          : (
            <Box display="flex" gap={1} flexWrap="wrap">
              {categories.map((c) => <Chip key={c.id} label={c.name} onDelete={() => deleteCategory(c)} />)}
            </Box>
          )}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">2. Products</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => openDialog()} disabled={categories.length === 0}>
            Add product
          </Button>
        </Box>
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
                <TableRow><TableCell colSpan={5} align="center">No products yet.</TableCell></TableRow>
              )}
              {products.map((product) => (
                <TableRow key={product.id} hover>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.categoryName || product.categoryId}</TableCell>
                  <TableCell align="right">${product.price.toFixed(2)}</TableCell>
                  <TableCell align="right">{product.stockQuantity}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton color="primary" aria-label={`Edit ${product.name}`} onClick={() => openDialog(product)}><Edit /></IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton color="error" aria-label={`Delete ${product.name}`} onClick={() => deleteProduct(product)}><Delete /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={saveProduct} noValidate>
          <DialogTitle>{editingId ? 'Edit product' : 'Add product'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              {saveError && <Alert severity="error">{saveError}</Alert>}
              <TextField label="Name" autoFocus {...field('name')} />
              <TextField label="Description" multiline rows={3} {...field('description')} />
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
    </Stack>
  );
};

export default AdminProductsPage;
