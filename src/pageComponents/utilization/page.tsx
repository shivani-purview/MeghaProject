// pages/fuel-dashboard.js
import React, { useState } from 'react';
import Image from 'next/image';
import SearchIcon from '@mui/icons-material/Search';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
  Button,
  ListItemText,
  Menu,
  MenuItem,
  IconButton,
  Chip,
  Select
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LabelList
} from 'recharts';
import { ArrowDropDown, } from '@mui/icons-material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import PieChart3D from './PieChart3D';
const FuelDashboard = () => {
  const theme = useTheme();

  // Data for Utilization vs Availability chart
  const UtilizationData = [
    { name: 'Tippers', Utilization: 27, Availability: 97 },
    { name: 'Trucks', Utilization: 31, Availability: 97 },
    { name: 'Vans', Utilization: 76, Availability: 76 },
    { name: 'Buses', Utilization: 24, Availability: 55 },
    { name: 'Sedans', Utilization: 69, Availability: 87 },
    { name: 'Wagons', Utilization: 55, Availability: 65 },
    { name: 'Jeeps', Utilization: 96, Availability: 44 },
    { name: 'SUV', Utilization: 34, Availability: 11 },
    { name: 'XUV', Utilization: 39, Availability: 68 },
    { name: 'Cranes', Utilization: 38, Availability: 91 },
  ];
const hiredVsOwnedData = [
  {
    name: 'Day 1',
    'Working Hrs': 40,
    'Breakdown Hrs': 10,
    'Idle Hrs': 20,
    total: 455,
  },
  {
    name: 'Day 2',
    'Working Hrs': 50,
    'Breakdown Hrs': 15,
    'Idle Hrs': 18,
    total: 489,
  },
  {
    name: 'Day 3',
    'Working Hrs': 38,
    'Breakdown Hrs': 22,
    'Idle Hrs': 10,
    total: 440,
  },
  {
    name: 'Day 4',
    'Working Hrs': 30,
    'Breakdown Hrs': 20,
    'Idle Hrs': 12,
    total: 455,
  },
  {
    name: 'Day 5',
    'Working Hrs': 55,
    'Breakdown Hrs': 15,
    'Idle Hrs': 17,
    total: 495,
  },
  {
    name: 'Day 6',
    'Working Hrs': 20,
    'Breakdown Hrs': 18,
    'Idle Hrs': 24,
    total: 395,
  },
  {
    name: 'Day 7',
    'Working Hrs': 35,
    'Breakdown Hrs': 25,
    'Idle Hrs': 20,
    total: 425,
  },
];
  const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <Box
        sx={{
          bgcolor: 'white',
          boxShadow: 1,
          p: 1,
          borderRadius: 1,
          fontSize: '0.875rem',
        }}
      >
        <Typography variant="caption" fontWeight="bold">
          {label} – June 2025
        </Typography>
        <Typography variant="body2" fontWeight="bold">
          {payload[0].payload.total} L
        </Typography>
      </Box>
    );
  }
  return null;
};

  // Data for Total Vehicles table
  const totalVehiclesData = [
    { id: 1, type: 'Tipper', vehicleId: 'Hired', group: 'Tipper', lastActive: '10 July 2025', status: 'Surplus' },
    { id: 2, type: 'Water Tanker', vehicleId: 'Hired', group: 'Water Tanker', lastActive: '9 July 2025', status: 'Surplus' },
    { id: 3, type: 'Excavator', vehicleId: 'Owned', group: 'Excavator', lastActive: '9 July 2025', status: 'Surplus' },
    { id: 4, type: 'Crane', vehicleId: 'Owned', group: 'Crane', lastActive: '9 July 2025', status: 'Surplus' },
  ];

  // Data for Fuel Theft Incidents table
  const theftIncidentsData = [
    { id: 1, type: 'Tipper', vehicleId: 'Hired', fuelType: '10', theftDate: '8', fuelStolen: '5', status: '23' },
    { id: 2, type: 'Water Tanker', vehicleId: 'Owned', fuelType: '10', theftDate: '8', fuelStolen: '5', status: '80' },
    { id: 3, type: 'Excavator', vehicleId: 'Hired', fuelType: '10', theftDate: '8', fuelStolen: '5', status: '90' },
    { id: 4, type: 'Crane', vehicleId: 'Owned', fuelType: '10', theftDate: '8', fuelStolen: '5', status: '20' },
    { id: 5, type: 'Water Tanker', vehicleId: 'Owned', fuelType: '10', theftDate: '8', fuelStolen: '5', status: '80' },
    { id: 6, type: 'Excavator', vehicleId: 'Hired', fuelType: '10', theftDate: '8', fuelStolen: '5', status: '90' },
  ];
 const [anchorEl, setAnchorEl] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('Past 7 days');
const vehicleCategoryData = [
  { name: "Tippers", "Owned Vehicles": 320, "Hired Vehicles": 200 },
  { name: "Trucks", "Owned Vehicles": 520, "Hired Vehicles": 240 },
  { name: "Vans", "Owned Vehicles": 220, "Hired Vehicles": 130 },
  { name: "Buses", "Owned Vehicles": 300, "Hired Vehicles": 170 },
  { name: "Sedans", "Owned Vehicles": 430, "Hired Vehicles": 180 },
  { name: "Wagons", "Owned Vehicles": 620, "  Hired Vehicles": 190 },
  { name: "Jeeps", "Owned Vehicles": 480, "Hired Vehicles": 220 },
  { name: "SUV", "Owned Vehicles": 510, "Hired Vehicles": 190 },
  { name: "XUV", "Owned Vehicles": 290, "Hired Vehicles": 150 },
  { name: "Cranes", "Owned Vehicles": 370, "Hired Vehicles": 180 },
];
  const handleClick = (event:any) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (period:any) => {
    setSelectedPeriod(period);
    handleClose();
    // Add your time period change logic here
  };

  const periods = [
    'Past 7 days',
    'Past 30 days',
    'This month',
    'Last month',
    'Custom range'
  ];
  const [vehicleType, setVehicleType] = useState('Owned Vehicles');
  const [unitType, setUnitType] = useState('Hrs/Kms');
  return (
    <Box sx={{ p:2, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
         Utilization Dashboard
        </Typography>
        <Box>
      <Button
        variant="outlined"
        onClick={handleClick}
        size='small'
        endIcon={<ArrowDropDown />}
        sx={{display:{xs:'none',md:'flex'}}}
      >
        {selectedPeriod}
      </Button>
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        disableScrollLock={true}
      >
        {periods.map((period) => (
          <MenuItem 
            key={period} 
            onClick={() => handleSelect(period)}
            selected={period === selectedPeriod}
          >
            <ListItemText primary={period} />
          </MenuItem>
        ))}
      </Menu>
    </Box>
      </Box>
      
      <Typography variant="subtitle1" sx={{ mb: 2 }}>
     Analyze fuel consumption trends, identify inefficiencies, and optimize fleet performance.
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb:2 }}>
        <Grid size={{xs:12,md:3}}>
          <Card sx={{ display: 'flex', justifyContent: 'space-between', height: '100%' }}>
            {/* sx={{ backgroundColor: '#e3f2fd' }} */}
            <CardContent sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
               Total Equipment
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                12,426
              </Typography>
            </CardContent>
             <Image 
               src={'/Dashboardassets/Frame 1171276298.svg'} 
               alt="Fuel Availability illustration"
               width={50}
               height={50}
               style={{ objectFit: 'contain',justifyItems:'center',display:'flex',margin:'auto', marginRight:'8px' }}
             />
          </Card>
        </Grid>
        <Grid size={{xs:12,md:3}}>
          <Card sx={{ display: 'flex', justifyContent: 'space-between', height: '100%' }}>
      <CardContent sx={{ flex: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          Average Utilization
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
         72%
        </Typography>
      </CardContent>
        <Image 
          src={'/Dashboardassets/chat-arrow-grow 1.svg'} 
          alt="Fuel Availability illustration"
          width={50}
          height={50}
          style={{ objectFit: 'contain',justifyItems:'center',display:'flex',margin:'auto', marginRight:'8px' }}
        />
    </Card>
        </Grid>
         <Grid size={{xs:12,md:3}}>
          <Card sx={{ display: 'flex', justifyContent: 'space-between', height: '100%' }}>
              <CardContent sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
               Total Idle Hours
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                2,242 hrs
              </Typography>
            </CardContent>
            <Image 
          src={'/Dashboardassets/pause 1.svg'} 
          alt="Fuel Availability illustration"
          width={50}
          height={50}
          style={{ objectFit: 'contain',justifyItems:'center',display:'flex',margin:'auto', marginRight:'8px' }}
        />
          </Card>
        </Grid>
         <Grid size={{xs:12,md:3}}>
         <Card sx={{ display: 'flex', justifyContent: 'space-between', height: '100%' }}>
           <CardContent sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
               Breakdown Hrs
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                554 hrs
              </Typography>
            </CardContent>
            <Image 
       src={'/Dashboardassets/Frame 1171276298 (5).svg'} 
          alt="Fuel Availability illustration"
          width={50}
          height={50}
          style={{ objectFit: 'contain',justifyItems:'center',display:'flex',margin:'auto', marginRight:'8px' }}
        />
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Grid container spacing={2}>
        {/* Utilization vs Availability */}
         <Grid size={{xs:12,md:12}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                 Utilization vs Availability
                </Typography>
                <Box sx={{display:{xs:'none',md:'flex'}}}>
                   <Button
  size="small"
  variant="outlined"
  sx={{ mr: 1, color: '#000' }}
  endIcon={<ExpandMoreIcon />}
>
 Lt/hrs
</Button>
                  <Button
  size="small"
  variant="contained"
  sx={{ mr: 1, bgcolor: '#F6F6F6', color: '#000' }}
  startIcon={<FileUploadOutlinedIcon />}
>
  Export PDF
</Button>
                  <Button size="small" variant='outlined' sx={{color:'#005981'}}  endIcon={<ArrowForwardIosIcon fontSize='small'/>}>See All</Button>
                </Box>
              </Box>
              <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>
                Lt/hrs
              </Typography>
             <ResponsiveContainer width="100%" height={300}>
  <BarChart data={UtilizationData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="name" />
    <YAxis />
    <Tooltip />
    <Legend />
    <Bar dataKey="Utilization" fill="#60A5FA">
      <LabelList 
        dataKey="Utilization" 
        position="top" 
        formatter={(value:any) => `${value}`} 
      />
    </Bar>
    <Bar dataKey="Availability" fill="#22C55E">
      <LabelList 
        dataKey="Availability" 
        position="top" 
        formatter={(value:any) => `${value}`} 
      />
    </Bar>
  </BarChart>
</ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Fuel Availability Hired vs Owned */}
       <Grid size={{xs:12,md:7}}>
      <Card>
        <CardContent>
          {/* Title + Actions */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Daily Log details
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Select
                size="small"
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
              >
                <MenuItem value="Owned Vehicles">Owned Vehicles</MenuItem>
                <MenuItem value="Hired Vehicles">Hired Vehicles</MenuItem>
              </Select>
              <Select
                size="small"
                value={unitType}
                onChange={(e) => setUnitType(e.target.value)}
              >
                <MenuItem value="Hrs/Kms">Hrs/Kms</MenuItem>
                <MenuItem value="Litres">Litres</MenuItem>
              </Select>
              <Button
                size="small"
                variant="outlined"
                sx={{ color: '#005981',p:2.1 }}
                endIcon={<ArrowForwardIosIcon fontSize="small" />}
              >
                See All
              </Button>
            </Box>
          </Box>

          {/* Unit Type Subtitle */}
          <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>
            {unitType}
          </Typography>

          {/* Bar Chart */}
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={hiredVsOwnedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="Working Hrs" fill="#60A5FA" stackId="a" />
              <Bar dataKey="Breakdown Hrs" fill="#FB7185" stackId="a" />
              <Bar dataKey="Idle Hrs" fill="#9CA3AF" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </Grid>

        {/* Excess Fuel Availability */}
        <Grid size={{xs:12,md:5}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                 Idle Reasons
                </Typography>
                <Box sx={{display:{xs:'none',md:'flex'}}}>
                 
                  <Button
  size="small"
  variant="contained"
  sx={{ mr: 1, bgcolor: '#F6F6F6', color: '#000' }}
  startIcon={<FileUploadOutlinedIcon />}
>
  Export PDF
</Button>
                  <Button size="small" variant='outlined' sx={{color:'#005981'}}  endIcon={<ArrowForwardIosIcon fontSize='small'/>}>See All</Button>
                </Box>
              </Box>
             <Box sx={{ height: 300 }}>
          <PieChart3D />
        </Box>
            </CardContent>
          </Card>
        </Grid>

         {/* <Grid size={{xs:12,md:5}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Fuel Theft
                </Typography>
                <Box sx={{display:{xs:'none',md:'flex'}}}>
                 
                  <Button
  size="small"
  variant="contained"
  sx={{ mr: 1, bgcolor: '#F6F6F6', color: '#000' }}
  startIcon={<FileUploadOutlinedIcon />}
>
  Export PDF
</Button>
                  <Button size="small" variant='outlined' sx={{color:'#005981'}}  endIcon={<ArrowForwardIosIcon fontSize='small'/>}>See All</Button>
                </Box>
              </Box>
              <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>
                June 2025
              </Typography>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={fuelTheftData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {fuelTheftData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid> */}

        {/* Fuel Debit */}
       <Grid size={{xs:12,md:12}}>
           <Card>
      <CardContent>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
           Comparison Utilization Hire Vs Own 
          </Typography>
          <Box sx={{ display: { xs: "none", md: "flex" } }}>
            <Button
              size="small"
              variant="contained"
              sx={{ mr: 1, bgcolor: "#F6F6F6", color: "#000" }}
              startIcon={<FileUploadOutlinedIcon />}
            >
              Export PDF
            </Button>
            <Button
              size="small"
              variant="outlined"
              sx={{ color: "#005981" }}
              endIcon={<ArrowForwardIosIcon fontSize="small" />}
            >
              See All
            </Button>
          </Box>
        </Box>

        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={vehicleCategoryData} barGap={8}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, "auto"]} tickFormatter={(val) => `${val}%`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="Owned Vehicles" stackId="a" fill="#F59E0B" />
            <Bar dataKey="Hired Vehicles" stackId="a" fill="#22C55E" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
        </Grid>

        {/* Total Vehicles Table */}
         <Grid size={{xs:12,md:12}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Surplus Vehicles
                </Typography>
                 <Box sx={{display:{xs:'none',md:'flex'}}}>
                  <IconButton 
    aria-label="search" 
    sx={{ 
      mr:1
    }}
  >
    <SearchIcon fontSize="small" />
        <FilterListIcon fontSize='small'/>
  </IconButton>
                  <Button
  size="small"
  variant="contained"
  sx={{ mr: 1, bgcolor: '#F6F6F6', color: '#000' }}
  startIcon={<FileUploadOutlinedIcon />}
>
  Export PDF
</Button>
                  <Button size="small" variant='outlined' sx={{color:'#005981'}}  endIcon={<ArrowForwardIosIcon fontSize='small'/>}>See All</Button>
                </Box>
              </Box>
              <TableContainer component={Paper}>
                <Table 
    size="small" 
    sx={{ 
      borderCollapse: 'collapse',
      '& .MuiTableCell-root': {
        borderRight: `1px solid ${theme.palette.divider}`,
        '&:last-child': {
          borderRight: 'none'
        }
      }
    }}
  >
                  <TableHead>
                    <TableRow sx={{ backgroundColor: theme.palette.grey[200] }}>
                      <TableCell>S.no</TableCell>
                      <TableCell>Vehicle ID / Name</TableCell>
                      <TableCell>Vehicle Type</TableCell>
                      <TableCell>Group</TableCell>
                      {/* <TableCell>Last Active</TableCell> */}
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {totalVehiclesData.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.id}</TableCell>
                        <TableCell>{row.type}</TableCell>
                        <TableCell>{row.vehicleId}</TableCell>
                        <TableCell>{row.group}</TableCell>
                        {/* <TableCell>{row.lastActive}</TableCell> */}
                        <TableCell>
                          <Chip 
  label={
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Box component="span" sx={{ mx: 0.5 }}>•</Box>
      {row.status}
    </Box>
  }
  size="small"
  sx={{
    borderRadius: '12px',
    backgroundColor: row.status === 'Active' ? '#e8f5e9' : '#E5E5E5',
    color: row.status === 'Active' ? '#2e7d32' : '#595959',
    fontWeight: 500,
    '& .MuiChip-label': {
      display: 'flex',
      alignItems: 'center'
    }
  }}
/>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Fuel Theft Incidents Table */}
        <Grid size={{xs:12,md:12}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Daily Log – Own & Hire
                </Typography>
                 <Box  sx={{display:{xs:'none',md:'flex'}}}>
                  <IconButton 
    aria-label="search" 
    sx={{ 
      mr:1
    }}
  >
    <SearchIcon fontSize="small" />
    <FilterListIcon fontSize='small'/>
  </IconButton>
                  <Button
  size="small"
  variant="contained"
  sx={{ mr: 1, bgcolor: '#F6F6F6', color: '#000' }}
  startIcon={<FileUploadOutlinedIcon />}
>
  Export PDF
</Button>
                  <Button size="small" variant='outlined' sx={{color:'#005981'}}  endIcon={<ArrowForwardIosIcon fontSize='small'/>}>See All</Button>
                </Box>
              </Box>
           <TableContainer component={Paper}>
  <Table 
    size="small" 
    sx={{ 
      borderCollapse: 'collapse',
      '& .MuiTableCell-root': {
        borderRight: `1px solid ${theme.palette.divider}`,
        '&:last-child': {
          borderRight: 'none'
        }
      }
    }}
  >
    <TableHead>
      <TableRow sx={{ 
        backgroundColor: theme.palette.grey[200],
        '& .MuiTableCell-root': {
          fontWeight: 'bold',
          borderBottom: `2px solid ${theme.palette.divider}`
        }
      }}>
        <TableCell>S.no</TableCell>
        <TableCell>Group</TableCell>
        <TableCell>Vehicle Type</TableCell>
        <TableCell>Working Hrs</TableCell>
        <TableCell>Idle Hrs</TableCell>
        <TableCell>B/D Hrs</TableCell>
        <TableCell>KM Run</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {theftIncidentsData.map((row) => (
        <TableRow 
          key={row.id}
          sx={{ 
            '&:last-child .MuiTableCell-root': {
              borderBottom: 'none'
            }
          }}
        >
          <TableCell>{row.id}</TableCell>
          <TableCell>{row.type}</TableCell>
          <TableCell>{row.vehicleId}</TableCell>
          <TableCell>{row.fuelType}</TableCell>
          <TableCell>{row.theftDate}</TableCell>
          <TableCell>{row.fuelStolen}</TableCell>
          <TableCell>
      {row.status}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default FuelDashboard;