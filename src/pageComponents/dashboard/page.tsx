'use client';

import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import React from 'react';
// import { Card, CardContent } from '@/components/ui/card';
import { LineChart, Line, PieChart, Pie, Cell, Tooltip, XAxis, YAxis, Legend, ResponsiveContainer } from 'recharts';
// import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { ScrollArea } from '@/components/ui/scroll-area';

const healthData = [
  { name: 'Healthy', value: 126, color: '#4CAF50' },
  { name: 'Need attention', value: 25, color: '#FFC107' },
  { name: 'Unhealthy', value: 0, color: '#F44336' },
];
const connectionData = [
  { name: 'offline', value: 25, color: '#F1F1F1' },
   { name: 'online', value: 126, color: '#4CAF50' },
];
const motionData = [
  { name: 'Stationary', value: 70, color: '#F44336' },
  { name: 'Stationary with ignition on', value: 31, color: '#9C27B0' },
  { name: 'Moving', value: 1, color: '#4CAF50' },
  { name: 'Moving with ignition on', value: 20, color: '#FF9800' },
  { name: 'LBS detected data', value: 0, color: '#00BCD4' },
  { name: 'Wi-Fi detected data', value: 0, color: '#3F51B5' },
  { name: 'No actual state', value: 29, color: '#9E9E9E' },
  { name: 'No coordinates', value: 0, color: '#E91E63' },
];

const mileageData = [
  { date: '2025-07-04', BRO1GM7347: 200, BRO1PF2445: 170 },
  { date: '2025-07-05', BRO1GM7347: 180, BRO1PF2445: 160 },
  { date: '2025-07-06', BRO1GM7347: 290, BRO1PF2445: 190 },
  { date: '2025-07-07', BRO1GM7347: 210, BRO1PF2445: 150 },
  { date: '2025-07-08', BRO1GM7347: 230, BRO1PF2445: 170 },
  { date: '2025-07-09', BRO1GM7347: 170, BRO1PF2445: 160 },
  { date: '2025-07-10', BRO1GM7347: 220, BRO1PF2445: 180 },
];


export default function DashboardPage() {
  return (
<>
 <Grid container spacing={1}>
  <Grid size={{xs:12,md:4}}>
 <Card>
  <CardContent>
    <Box sx={{justifyContent:'space-between',display:'flex'}}>
    <Typography variant="h6">Health Check Status</Typography>
    <Typography color='#076B2A'>Online Data</Typography></Box>
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={healthData.map(item => ({
            ...item,
            name: `${item.name} (${item.value})`, // This adds the count
          }))}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={65}
        >
          {healthData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
        <Legend layout="vertical" verticalAlign="middle" align="right" />
      </PieChart>
    </ResponsiveContainer>
  </CardContent>
</Card>
</Grid>
<Grid size={{xs:12,md:4}}>
        <Card>
          <CardContent>
            <Box sx={{justifyContent:'space-between',display:'flex'}}>
            <Typography variant='h6'>Connection State</Typography>
            <Typography color='#076B2A'>Online Data</Typography></Box>
            <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={connectionData.map(item => ({
            ...item,
            name: `${item.name} (${item.value})`, // This adds the count
          }))}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={65}
        >
          {connectionData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
        <Legend layout="vertical" verticalAlign="middle" align="right" />
      </PieChart>
    </ResponsiveContainer>
          </CardContent>
        </Card>
        </Grid>
<Grid size={{xs:12,md:4}}>
        <Card>
          <CardContent>
            <Box sx={{justifyContent:'space-between',display:'flex'}}>
            <Typography variant='h6'>Motion State</Typography>
            <Typography color='#076B2A'>Online Data</Typography></Box>
            <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={motionData.map(item => ({
            ...item,
            name: `${item.name} (${item.value})`, // This adds the count
          }))}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={60}
        >
          {motionData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
        <Legend layout="vertical" verticalAlign="middle" align="right" />
      </PieChart>
    </ResponsiveContainer>
          </CardContent>
        </Card>
        </Grid>
</Grid>
        <Card>
          <CardContent>
           <Typography variant='h6'>Mileage</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={mileageData}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="BRO1GM7347" stroke="#4CAF50" />
                <Line type="monotone" dataKey="BRO1PF2445" stroke="#FFC107" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
     </>
  );
}
