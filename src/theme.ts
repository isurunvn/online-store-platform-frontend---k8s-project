import { createTheme } from '@mui/material';

export const theme = createTheme({
  palette: {
    primary: { main: '#3346b8' },
    secondary: { main: '#e0562b' },
    background: { default: '#f7f8fc' },
    divider: '#e4e7f0',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 650 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: '1px solid #e4e7f0' } } },
    MuiAppBar: { styleOverrides: { root: { border: 0 } } },
    MuiMenu: { defaultProps: { elevation: 4 } },
    MuiDialog: { defaultProps: { PaperProps: { elevation: 8 } } },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});
