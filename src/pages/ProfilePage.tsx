import React, { useEffect, useState } from 'react';
import { Box, Button, Grid, IconButton, Paper, TextField, Typography } from '@mui/material';
import { DeleteOutline } from '@mui/icons-material';
import { userService } from '../api/services/userService';
import { getErrorMessage } from '../api/errors';
import { Address, User } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import ConfirmDialog from '../components/common/ConfirmDialog';
import AddressForm from '../components/AddressForm';
import { useNotify } from '../components/common/Notifier';

const ProfilePage: React.FC = () => {
  const notify = useNotify();
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Address | null>(null);

  useEffect(() => {
    userService.getMe()
      .then(async (me) => {
        setAddresses(await userService.getAddresses());
        setUser(me);
        setForm(me);
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load your profile')));
  }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form) return;
    try {
      const updated = await userService.updateMe(form);
      setUser(updated);
      setForm(updated);
      notify('Profile saved');
    } catch (err) {
      notify(getErrorMessage(err, 'Could not save your profile'), 'error');
    }
  };

  const remove = async (address: Address) => {
    try {
      await userService.deleteAddress(address.id!);
      setAddresses((current) => current.filter((a) => a.id !== address.id));
      notify('Address removed');
    } catch (err) {
      notify(getErrorMessage(err, 'Could not remove the address'), 'error');
    }
  };

  if (error) return <ErrorAlert message={error} />;
  if (!user || !form) return <LoadingSpinner />;

  const changed = form.firstName !== user.firstName || form.lastName !== user.lastName || (form.phone ?? '') !== (user.phone ?? '');
  const field = (key: 'firstName' | 'lastName' | 'phone', label: string, required = true) => (
    <TextField fullWidth label={label} required={required} value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
  );

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>My profile</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }} component="form" onSubmit={save}>
            <Typography variant="h6" gutterBottom>Personal details</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>{field('firstName', 'First name')}</Grid>
              <Grid item xs={12} sm={6}>{field('lastName', 'Last name')}</Grid>
              <Grid item xs={12}><TextField fullWidth label="Email" value={user.email} InputProps={{ readOnly: true }} helperText="Managed by your sign-in account" /></Grid>
              <Grid item xs={12}>{field('phone', 'Phone', false)}</Grid>
              <Grid item xs={12} display="flex" gap={1}>
                <Button type="submit" variant="contained" disabled={!changed}>Save changes</Button>
                {changed && <Button onClick={() => setForm(user)}>Discard</Button>}
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Delivery addresses</Typography>
            {addresses.length === 0 && <Typography color="text.secondary" mb={2}>No addresses saved yet.</Typography>}
            {addresses.map((a) => (
              <Box key={a.id} display="flex" justifyContent="space-between" alignItems="center" border={1} borderColor="divider" borderRadius={1} p={2} mb={1}>
                <Typography>{[a.street, a.city, a.state, a.postalCode, a.country].filter(Boolean).join(', ')}</Typography>
                <IconButton aria-label={`Remove address ${a.street}`} color="error" onClick={() => setRemoving(a)}><DeleteOutline /></IconButton>
              </Box>
            ))}
            <Typography variant="subtitle2" mt={3} mb={2}>Add an address</Typography>
            <AddressForm onSaved={(saved) => setAddresses((current) => [...current, saved])} />
          </Paper>
        </Grid>
      </Grid>
      <ConfirmDialog open={!!removing} title="Remove this address?" message="Past orders keep their delivery details." confirmLabel="Remove"
        onClose={() => setRemoving(null)} onConfirm={() => removing && remove(removing)} />
    </Box>
  );
};

export default ProfilePage;
