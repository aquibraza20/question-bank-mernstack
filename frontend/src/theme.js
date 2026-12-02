import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2f63ff', // Custom blue from the screenshot
      light: '#eef2ff',
      dark: '#1e3eb3',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#10b981', // Green for Approved
      light: '#ecfdf5',
      dark: '#047857'
    },
    warning: {
      main: '#f59e0b', // Amber/Yellow for Pending
      light: '#fef3c7',
      dark: '#b45309'
    },
    error: {
      main: '#ef4444', // Red for Rejected
      light: '#fee2e2',
      dark: '#b91c1c'
    },
    background: {
      default: '#f4f6fc', // Off-white canvas
      paper: '#ffffff', // Clean white cards
      sidebar: '#0a1128' // Deep navy/dark sidebar
    },
    text: {
      primary: '#1e293b', // Slate 800
      secondary: '#64748b' // Slate 500
    }
  },
  typography: {
    fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '2.5rem', fontWeight: 700 },
    h2: { fontSize: '2rem', fontWeight: 700 },
    h3: { fontSize: '1.75rem', fontWeight: 600 },
    h4: { fontSize: '1.5rem', fontWeight: 600 },
    h5: { fontSize: '1.25rem', fontWeight: 600 },
    h6: { fontSize: '1rem', fontWeight: 600 },
    subtitle1: { fontSize: '1rem', fontWeight: 500 },
    subtitle2: { fontSize: '0.875rem', fontWeight: 500 },
    body1: { fontSize: '1rem', fontWeight: 400 },
    body2: { fontSize: '0.875rem', fontWeight: 400 },
    button: { textTransform: 'none', fontWeight: 600 }
  },
  shape: {
    borderRadius: 12
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none'
          }
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #2f63ff 0%, #1e40af 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #1e40af 0%, #172554 100%)'
          }
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.05)',
          border: '1px solid rgba(226, 232, 240, 0.8)'
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none'
        }
      }
    }
  }
});

export default theme;
