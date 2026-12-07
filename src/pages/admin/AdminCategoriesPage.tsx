import React, { useEffect, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import { Add, DeleteOutline, EditOutlined, CategoryOutlined } from '@mui/icons-material';
import { productService } from '../../api/services/productService';
import { getErrorMessage } from '../../api/errors';
import { Category } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useNotify } from '../../components/common/Notifier';

const AdminCategoriesPage: React.FC = () => {
  const notify = useNotify();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id?: number; name: string; description: string } | null>(null);
  const [removing, setRemoving] = useState<Category | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const refresh = () => productService.getCategories()
    .then((list) => { setCategories(list); setError(null); })
    .catch((err) => setError(getErrorMessage(err, 'Could not load categories')));

  useEffect(() => { refresh(); }, []);

  const openForm = (category?: Category) => {
    setSubmitted(false);
    setEditing({ id: category?.id, name: category?.name ?? '', description: category?.description ?? '' });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!editing || !editing.name.trim()) return;
    setSaving(true);
    try {
      const name = editing.name.trim();
      const description = editing.description.trim();
      if (editing.id) await productService.updateCategory(editing.id, name, description);
      else await productService.createCategory(name, description);
      notify(`Category "${name}" ${editing.id ? 'updated' : 'created'}`);
      setEditing(null);
      await refresh();
    } catch (err) {
      notify(getErrorMessage(err, 'Could not save the category'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category: Category) => {
    try {
      await productService.deleteCategory(category.id);
      notify(`Category "${category.name}" deleted`);
      await refresh();
    } catch (err) {
      notify(getErrorMessage(err, 'Could not delete the category'), 'error');
    }
  };

  if (error) return <ErrorAlert message={error} />;
  if (!categories) return <LoadingSpinner />;

  const addButton = <Button variant="contained" startIcon={<Add />} onClick={() => openForm()}>New category</Button>;

  return (
    <Box>
      {categories.length === 0 ? (
        <EmptyState icon={<CategoryOutlined />} title="No categories yet" hint="Products are grouped by category, so start here." action={addButton} />
      ) : (
        <>
          <Box display="flex" justifyContent="flex-end" mb={2}>{addButton}</Box>
          <Paper sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Description</TableCell><TableCell align="right">Products</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
              <TableBody>
                {categories.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell><Typography fontWeight={600}>{c.name}</Typography></TableCell>
                    <TableCell>{c.description}</TableCell>
                    <TableCell align="right">{c.productCount}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="Edit"><IconButton aria-label={`Edit ${c.name}`} onClick={() => openForm(c)}><EditOutlined /></IconButton></Tooltip>
                      <Tooltip title={c.productCount > 0 ? 'Move or delete its products first' : 'Delete'}>
                        <span><IconButton aria-label={`Delete ${c.name}`} color="error" disabled={c.productCount > 0} onClick={() => setRemoving(c)}><DeleteOutline /></IconButton></span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </>
      )}

      <Dialog open={!!editing} onClose={() => setEditing(null)} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={save} noValidate>
          <DialogTitle>{editing?.id ? 'Edit category' : 'New category'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <TextField label="Name" autoFocus value={editing?.name ?? ''} onChange={(e) => setEditing((c) => c && { ...c, name: e.target.value })}
                error={submitted && !editing?.name.trim()} helperText={submitted && !editing?.name.trim() ? 'Name is required' : ''} inputProps={{ maxLength: 255 }} />
              <TextField label="Description (optional)" multiline rows={2} value={editing?.description ?? ''} onChange={(e) => setEditing((c) => c && { ...c, description: e.target.value })} inputProps={{ maxLength: 255 }} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog open={!!removing} title={`Delete "${removing?.name}"?`} message="This cannot be undone." confirmLabel="Delete"
        onClose={() => setRemoving(null)} onConfirm={() => removing && remove(removing)} />
    </Box>
  );
};

export default AdminCategoriesPage;
