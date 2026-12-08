import React, { useState } from 'react';
import { Box, Button, Grid, TextField } from '@mui/material';
import { userService } from '../api/services/userService';
import { getErrorMessage } from '../api/errors';
import { Address } from '../types';
import { useNotify } from './common/Notifier';

const blank: Address = { street: '', city: '', state: '', postalCode: '', country: '' };

const AddressForm: React.FC<{ onSaved: (address: Address) => void; onCancel?: () => void }> = ({ onSaved, onCancel }) => {
  const notify = useNotify();
  const [address, setAddress] = useState<Address>(blank);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = await userService.addAddress(address);
      setAddress(blank);
      notify('Address saved');
      onSaved(saved);
    } catch (err) {
      notify(getErrorMessage(err, 'Could not save the address'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const field = (key: keyof typeof blank, label: string, required = true) => (
    <TextField fullWidth size="small" label={label} required={required} value={address[key]}
      onChange={(e) => setAddress((current) => ({ ...current, [key]: e.target.value }))} />
  );

  return (
    <Box component="form" onSubmit={submit}>
      <Grid container spacing={2}>
        <Grid item xs={12}>{field('street', 'Street')}</Grid>
        <Grid item xs={12} sm={6}>{field('city', 'City')}</Grid>
        <Grid item xs={12} sm={6}>{field('state', 'State / province', false)}</Grid>
        <Grid item xs={12} sm={6}>{field('postalCode', 'Postal code')}</Grid>
        <Grid item xs={12} sm={6}>{field('country', 'Country')}</Grid>
        <Grid item xs={12} display="flex" gap={1}>
          <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving...' : 'Save address'}</Button>
          {onCancel && <Button onClick={onCancel}>Cancel</Button>}
        </Grid>
      </Grid>
    </Box>
  );
};

export default AddressForm;
