// app/page.tsx
'use client';


import { Box } from '@mui/material';
import CastleMaticDashboard from './sideview';

export default function Dashboard() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column',}}>
      <CastleMaticDashboard/>
        {/* <MapView /> */}
    </Box>
  );
}
