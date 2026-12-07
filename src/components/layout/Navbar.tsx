import React, { useState } from 'react';
import { AppBar, Toolbar, Typography, Button, IconButton, Badge, Box, Menu, MenuItem, Drawer, List, ListItemButton, ListItemText, Divider } from '@mui/material';
import { ShoppingCart, Menu as MenuIcon, AccountCircle, Storefront } from '@mui/icons-material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';

const Navbar: React.FC = () => {
  const { isAuthenticated, login, logout, isAdmin, tokenParsed } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const links = [
    { to: '/products', label: 'Products', show: true },
    { to: '/orders', label: 'My orders', show: isAuthenticated },
    { to: '/admin', label: 'Admin', show: isAdmin },
  ].filter((link) => link.show);

  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  const go = (path: string) => {
    setAnchorEl(null);
    navigate(path);
  };

  return (
    <AppBar position="sticky">
      <Toolbar>
        <IconButton edge="start" color="inherit" aria-label="Open menu" onClick={() => setDrawerOpen(true)}
          sx={{ mr: 1, display: { sm: 'none' } }}>
          <MenuIcon />
        </IconButton>
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          <List sx={{ width: 240 }} onClick={() => setDrawerOpen(false)}>
            {links.map((link) => (
              <ListItemButton key={link.to} component={Link} to={link.to} selected={isActive(link.to)}>
                <ListItemText primary={link.label} />
              </ListItemButton>
            ))}
          </List>
        </Drawer>

        <Box component={Link} to="/" display="flex" alignItems="center" gap={1} flexGrow={1}
          sx={{ textDecoration: 'none', color: 'inherit' }}>
          <Storefront />
          <Typography variant="h6">Online Store</Typography>
        </Box>

        <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
          {links.map((link) => (
            <Button key={link.to} color="inherit" component={Link} to={link.to}
              sx={{ bgcolor: isActive(link.to) ? 'rgba(255,255,255,0.18)' : 'transparent' }}>
              {link.label}
            </Button>
          ))}
        </Box>

        <IconButton color="inherit" aria-label={`Cart with ${totalItems} items`} component={Link} to="/cart" sx={{ mx: 1 }}>
          <Badge badgeContent={totalItems} color="secondary">
            <ShoppingCart />
          </Badge>
        </IconButton>

        {isAuthenticated ? (
          <>
            <IconButton aria-label="Account menu" onClick={(e) => setAnchorEl(e.currentTarget)} color="inherit">
              <AccountCircle />
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem disabled>{tokenParsed?.preferred_username}</MenuItem>
              <Divider />
              <MenuItem onClick={() => go('/profile')}>Profile</MenuItem>
              <MenuItem onClick={() => { setAnchorEl(null); logout(); }}>Logout</MenuItem>
            </Menu>
          </>
        ) : (
          <Button color="inherit" variant="outlined" onClick={() => login()}>Login</Button>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
