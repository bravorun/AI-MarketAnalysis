import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0d366b',
      dark: '#0b2a54',
      light: '#2a78d6',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#c98500',
      contrastText: '#ffffff',
    },
    success: {
      main: '#006300',
    },
    error: {
      main: '#d03b3b',
    },
    background: {
      default: '#f9f9f7',
      paper: '#ffffff',
    },
    text: {
      primary: '#0b0b0b',
      secondary: '#52514e',
    },
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600 },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { boxShadow: 'none', borderBottom: '1px solid rgba(11,11,11,0.08)' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
  },
});
