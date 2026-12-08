import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Box, Tab, Tabs, Typography } from '@mui/material';

const tabs = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/orders', label: 'Orders' },
];

const AdminLayout: React.FC = () => {
  const { pathname } = useLocation();
  return (
    <Box>
      <Typography variant="h4" component="h1">Store administration</Typography>
      <Tabs value={tabs.some((t) => t.to === pathname) ? pathname : false} sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }} variant="scrollable">
        {tabs.map((tab) => <Tab key={tab.to} component={Link} to={tab.to} value={tab.to} label={tab.label} />)}
      </Tabs>
      <Outlet />
    </Box>
  );
};

export default AdminLayout;
