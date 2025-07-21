import { red } from '@mui/material/colors';
import { createTheme, responsiveFontSizes } from '@mui/material/styles';
import { Inter, Nunito, Poppins, Raleway, Roboto, Space_Grotesk } from 'next/font/google';

export const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  fallback: ['Helvetica', 'Arial', 'sans-serif'],
});

export const poppins = Poppins({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  fallback: ['Helvetica', 'Arial', 'sans-serif'],
});
export const nunito = Nunito({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  fallback: ['sans-serif'],
});
export const space_grotesk = Space_Grotesk({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  fallback: ['sans-serif'],
});
export const inter = Inter({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  fallback: ['Helvetica', 'Arial', 'sans-serif'],
});
export const raleway = Raleway({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  fallback: ['Helvetica', 'Arial', 'sans-serif'],
});
// Create a theme instance.
const theme = createTheme({
  palette: {
    primary: {
      main: '#0D47CD',
    },
    secondary: {
      main: '#D9771A',
    },
    info: {
      main: '#808080',
    },
    error: {
      main: red.A400,
    },
    success: {
      main: '#21B24B',
    },
    header: '#FFFFFF',
  },
  typography: {
    fontFamily: roboto.style.fontFamily,
    h1: {
      fontFamily: poppins.style.fontFamily,
    },
    h2: {
      fontFamily: poppins.style.fontFamily,
      fontSize: '2rem',
      fontWeight: 500,
    },
    h3: {
      fontFamily: poppins.style.fontFamily,
      fontSize: '1.75rem',
      fontWeight: 500,
    },
    h4: {
      fontFamily: poppins.style.fontFamily,
      fontSize: '1rem !important',
      fontWeight: 500,
    },
    h5: {
      fontFamily: poppins.style.fontFamily,
      fontSize: '1.25rem !important',
    },
    h6: {
      fontFamily: poppins.style.fontFamily,
      fontSize: '0.8rem',
    },
    body1: {
      fontSize: '0.7rem !important',
    },
    p: {
      fontSize: '0.8rem !important',
    },
    body2: {
      fontSize: '1rem !important',
    },
  },
  components: {
    MuiButtonBase: {
      defaultProps: {
        disableRipple: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none !important',
          height: '38px',
          fontSize: '0.8rem !important',
          fontWeight: '400 !important',
          borderRadius: '6px !important',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        sizeSmall: {
          fontSize: '0.8rem !important',
          height: '28px',
          padding: '0.5rem 1rem',
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          height: '36px',
          fontSize: '13px !important',
          color: '#7E7E7E',
          '&.Mui-disabled': {
            color: '#7E7E7E',
            backgroundColor: '#F9F9F9',
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 0,
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontSize: '14px !important',
          top: '-7px !important',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: {
          borderColor: '#DEDEDE',
          borderWidth: '2px',
          borderRadius: '6px',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        container: {
          backgroundColor: '#F9F9F9',
        },
      },
    },
  },
});

export default responsiveFontSizes(theme);
