'use client';
import { Box, Grid } from '@mui/material';
import LoginComponent from './LoginComponent';
import React from 'react';

export default function Login() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #081c4d, #0a3d62)",
        overflow: "hidden",
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Grid container justifyContent="center">
        <Grid
          size={{md:12, xs:12, sm:12}}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <Box
            component="img"
            src="/CM/logo.jpg"
            alt="brand_logo"
            sx={{
              width: {
                xs: '50%',
                sm: '30%',
                md: '25%',
              },
              mb: 2,
              borderRadius: '6px',
              height: 'auto',
            }}
          />
          <LoginComponent />
        </Grid>
      </Grid>
    </Box>
  );
}
