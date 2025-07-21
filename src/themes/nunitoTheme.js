import { red } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import baseTheme, { nunito } from './baseTheme';

const nunitoTheme = createTheme({
  ...baseTheme,
  palette: {
    primary: {
      main: '#21325B',
    },
    secondary: {
      main: '#C50092',
      light: '#EF9208',
      stepper: '#FFE2F7',
    },
    info: {
      main: '#dbdbdb',
    },
    error: {
      main: red.A400,
    },
    success: {
      main: '#21B24B',
    },
    header: '#21325B',
    footer: {
      bg1: '#7E0486',
      bg2: '#57005A',
      text1: '#FFF',
    },
  },
  typography: {
    fontFamily: nunito.style.fontFamily,
    h1: {
      fontFamily: nunito.style.fontFamily,
    },
    h2: {
      fontFamily: nunito.style.fontFamily,
      fontSize: '2rem',
      fontWeight: 500,
    },
    h3: {
      fontFamily: nunito.style.fontFamily,
      fontSize: '1.75rem',
      fontWeight: 500,
    },
    h4: {
      fontFamily: nunito.style.fontFamily,
      fontSize: '1rem !important',
      fontWeight: 500,
    },
    h5: {
      fontFamily: nunito.style.fontFamily,
      fontSize: '1rem !important',
    },
    h6: {
      fontFamily: nunito.style.fontFamily,
      fontSize: '0.75rem',
    },
    body1: {
      fontSize: '0.6rem !important',
    },
    p: {
      fontSize: '0.7rem !important',
    },
    body2: {
      fontSize: '1rem !important',
    },
  },
});

export default nunitoTheme;
