import React, { ReactNode } from 'react';
import { Box, Paper, Typography } from '@mui/material';

const EmptyState: React.FC<{ icon: ReactNode; title: string; hint?: string; action?: ReactNode }> = ({ icon, title, hint, action }) => (
  <Paper sx={{ py: 7, px: 3, textAlign: 'center' }}>
    <Box sx={{ color: 'text.disabled', '& svg': { fontSize: 48 } }}>{icon}</Box>
    <Typography variant="h6" mt={1}>{title}</Typography>
    {hint && <Typography color="text.secondary" mt={0.5}>{hint}</Typography>}
    {action && <Box mt={3}>{action}</Box>}
  </Paper>
);

export default EmptyState;
