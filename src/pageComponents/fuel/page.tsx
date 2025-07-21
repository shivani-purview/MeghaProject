// pages/fuel-dashboard.js
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import SearchIcon from '@mui/icons-material/Search';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Paper,
  Button,
  ListItemText,
  Menu,
  MenuItem,
  IconButton,
  Chip,
  FormControl,
  Select
} from '@mui/material';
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
  PieChart,
  Pie,
  Cell,
  LabelList
} from 'recharts';
import { ArrowDropDown, } from '@mui/icons-material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { toast } from 'react-toastify';
import {  getExcessFuelConsumptionApi, getFuelOverAllStatsApi, getFuelTheftByVehicleTypeApi, getFuelTheftDataApi, getLiveDataOwnWithFuelApi, getNormsAndConsumptionApi } from 'common/data/api';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import moment from 'moment';

interface IFuelStats {
  totalVehicles: number;
  fuelConsumed: string;
  fuelIssued: string;
  fuelTheft: string;
}
type NormsType = 'kmpl' | 'lph';
type IVehicleRow = {
  sno: number;
  vehicleType: string | null;
  vehicleName: string;
  fuelLevel: string;
  lastActive: string | null;
  status: string;
};

type IFuelTheftRecord = {
  sno: number;
  vehicleType: string | null;
  vehicleName: string;
  fuelType: string;
  theftDate: string;
  fuelStolen: string;
  status: string;
};

const getStatusChip = (status: string) => {
  if (status === 'Closed') {
    return <Chip label="Closed" color="success" variant="outlined" size="small" />;
  }
  if (status === 'Reported') {
    return <Chip label="Reported" color="warning" variant="outlined" size="small" />;
  }
  return <Chip label={status} variant="outlined" size="small" />;
};

const FuelDashboard = () => {
  const [fuelOverAllStats, setFuelOverAllStats] = useState<IFuelStats>({
    totalVehicles: 0,
    fuelConsumed: '',
    fuelIssued: '',
    fuelTheft: ''
  });
  const [totalVehicleData, setTotalVehicleData] = useState<IVehicleRow[]>([]);
  const [fuelTheftIncidentData, setFuelTheftIncidentData] = useState([]);
  const [fullNormsData, setFullNormsData] = useState<{ kmpl: any[], lph: any[] }>({ kmpl: [], lph: [] });
  const [normsAndConsumptionData, SetNormsAndConsumptionData] = useState<any[]>([]);
  const [selectedNormsType, setSelectedNormsType] = useState<NormsType>('lph');
  const [fuelTheftByVahicleTypeData, setFuelTheftByVehicleTypeData] = useState([]);
  const [excessFuelConsumptionData, SetExcessFuelConsumptionData] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('7');
  
  const totalFuelVehiclesRef = useRef<HTMLDivElement | null>(null);
  const totalFuelTheftRef = useRef<HTMLDivElement | null>(null);
  const totalFuelTheftIncidentsRef = useRef<HTMLDivElement | null>(null);
  const FIVE_MINUTES = 5 * 60 * 1000;
  const columnsTotalFuelVehicles: GridColDef<IVehicleRow>[] = [
    { field: 'id', headerName: 'S.no', width: 50 },
    {
      field: 'vehicleType',
      headerName: 'Vehicle Type',
      width: 120,
      renderCell: (params) => (
        <>{params.value || '—'}</>
      ),
    },
    {
      field: 'vehicleName',
      headerName: 'Vehicle Name',
      width: 220,
    },
    {
      field: 'vehicleCategory',
      headerName: 'Vehicle Category',
      width: 180,
    },
    {
      field: 'lastUpdatedTime',
      headerName: 'Last Active',
      width: 180,
      renderCell: (params) => (
        <>{params.value || '—'}</>
      ),
    },
    {
      field: 'fuelLevel',
      headerName: 'Fuel Level',
      width: 120,
      renderCell: (params) => (
        <>{params.value} L</>
      ),
    },
    {
      field: 'tankCapacity',
      headerName: 'Tank Capacity',
      width: 120,
    },
    // {
    //   field: 'status',
    //   headerName: 'Status',
    //   width: 130,
    //   renderCell: (params) => (
    //     <Chip
    //       label={
    //         <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //           <Box component="span" sx={{ mx: 0.5 }}>
    //             •
    //           </Box>
    //           {params.value}
    //         </Box>
    //       }
    //       size="small"
    //       sx={{
    //         borderRadius: '12px',
    //         backgroundColor:
    //           params.value === 'Active' ? '#e8f5e9' : '#ffebee',
    //         color: params.value === 'Active' ? '#2e7d32' : '#c62828',
    //         fontWeight: 500,
    //         '& .MuiChip-label': {
    //           display: 'flex',
    //           alignItems: 'center',
    //         },
    //       }}
    //     />
    //   ),
    // },
  ];

  const columnsFuelTheftIncidents: GridColDef<IFuelTheftRecord>[] = [
    { field: 'sno', headerName: 'S.no', width: 80 },
    {
      field: 'vehicleType',
      headerName: 'Vehicle Type',
      width: 150,
      renderCell: (params) => params.value || '-',
    },
    { field: 'vehicleName', headerName: 'Vehicle Name', width: 180 },
    { field: 'fuelType', headerName: 'Fuel Type', width: 120 },
    {
      field: 'theftDate',
      headerName: 'Theft Date',
      width: 150,
      renderCell: (params) =>
        params.value === 'NA' ? '-' : new Date(params.value).toLocaleDateString('en-GB'),
    },
    {
      field: 'fuelStolen',
      headerName: 'Fuel Stolen',
      width: 120,
      renderCell: (params) =>
        params.value !== '0' && params.value !== 'NA' ? `${params.value} L` : '-',
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => getStatusChip(params.value),
    },
  ];

  const handleNormsChange = (value: NormsType) => {
    setSelectedNormsType(value);
    const updated = fullNormsData[value].map((item: any) => ({
      name: item.name,
      Norms: Number(item.norms),
      Consumption: Number(item.consumption),
    }));
    SetNormsAndConsumptionData(updated);
  };

useEffect(() => {
  let isMounted = true;
  const fetchFuelStats = async () => {
    let requestData = {};
    if(selectedPeriod == '7'){
      const toDate = moment().subtract(1, 'day'); // yesterday
      const fromDate = moment(toDate).subtract(6, 'days'); // 7 days including yesterday
       requestData = {
        fromDate: fromDate.format('DD/MM/YYYY'),
        toDate: toDate.format('DD/MM/YYYY')
      };
    }else if(selectedPeriod == '1'){
      const yesterday = moment().subtract(1, 'day').format('DD/MM/YYYY');
       requestData = {
        fromDate: yesterday,
        toDate: yesterday
          };
    }
    try {
      const fuelStatsResponse = await getFuelOverAllStatsApi(requestData);
      if (isMounted && fuelStatsResponse) {
        setFuelOverAllStats(fuelStatsResponse);
      }
      const fuelNormsAndConsumptionResponse = await getNormsAndConsumptionApi(requestData);
      if (isMounted && fuelNormsAndConsumptionResponse) {
        setFullNormsData(fuelNormsAndConsumptionResponse);
        const formatted = fuelNormsAndConsumptionResponse.lph.map((item: any) => ({
          name: item.name,
          Norms: Number(item.norms),
          Consumption: Number(item.consumption),
        }));
        SetNormsAndConsumptionData(formatted);
      }
      // const totalVehicleDataResponse = await getTotalVehicleDataApi(requestData);
      // if (isMounted && totalVehicleDataResponse) {
      //   setTotalVehicleData(totalVehicleDataResponse);
      // }
      const fuelTheftIncidentResponse = await getFuelTheftDataApi(requestData);
      if (isMounted && fuelTheftIncidentResponse) {
        setFuelTheftIncidentData(fuelTheftIncidentResponse);
      }
      const fuelTheftByVahicleTypeResponse = await getFuelTheftByVehicleTypeApi(requestData);
      if (isMounted && fuelTheftByVahicleTypeResponse) {
        const updateData = fuelTheftByVahicleTypeResponse
                           .map((el: any) => ({
                             ...el,
                             value: Number(el.value),
                           }))
                           .filter((el: any) => el.value > 0);
        setFuelTheftByVehicleTypeData(updateData);
      }
      const excessFuelConsumptionResponse = await getExcessFuelConsumptionApi(requestData);
      if (isMounted && excessFuelConsumptionResponse) {
        const updateData = excessFuelConsumptionResponse
                           .map((el: any) => ({
                             ...el,
                             value: Number(el.value),
                           })).filter((el:any) => el.value > 0);
          SetExcessFuelConsumptionData(updateData);
      }
    } catch (err: any) {
      if (isMounted) toast.error('Error while fetching fuel stats!');
      console.log(err);
    }
  };
  fetchFuelStats();
  return () => {
    isMounted = false;
  };
}, [selectedPeriod]);

useEffect(() => {
  let isMounted = true;
  const fetchStatus = async () => {
    try {
      const response = await getLiveDataOwnWithFuelApi();
      if (isMounted && response) {
        setTotalVehicleData(response);
      }
    } catch (err) {
      console.error('Error while fetching status', err);
    }
  };
  fetchStatus();
  const interval = setInterval(fetchStatus, FIVE_MINUTES);
  return () => {
    isMounted = false;
    clearInterval(interval);
  };
}, []);
  // Data for Hired vs Owned chart
  const hiredVsOwnedData = [
    { name: 'Tippers', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'Trucks', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'Vans', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'Buses', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'Sedans', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'Wagons', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'Jeeps', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'SUV', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'XUV', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
    { name: 'Cranes', 'Owned Vehicles': 0, 'Hired Vehicles': 0 },
  ];

  // Data for Fuel Debit chart
  const fuelDebitData = [
    { name: 'Day 1', 'Hired Vehicles': 0 },
    { name: 'Day 2', 'Hired Vehicles': 0 },
    { name: 'Day 3', 'Hired Vehicles': 0 },
    { name: 'Day 4', 'Hired Vehicles': 0 },
    { name: 'Day 5', 'Hired Vehicles': 0 },
    { name: 'Day 6', 'Hired Vehicles': 0 },
    { name: 'Day 7', 'Hired Vehicles': 0 },
  ];

  // Color palette matching the PDF
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
 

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

  // const periods = [
  //   'Past 7 days',
  //   'Past 30 days',
  //   'This month',
  //   'Last month',
  //   'Custom range'
  // ];
  const dateFilter = [{value:'1', name: 'Yesterday'},{value:'7', name: 'Past 7 days'}]
  return (
    <Box sx={{ p:2, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Fuel Utilization Dashboard
        </Typography>
        <Box>
      <Button
        variant="outlined"
        onClick={handleClick}
        size='small'
        endIcon={<ArrowDropDown />}
        sx={{display:{xs:'none',md:'flex'}}}
      >
        {dateFilter.find((p) => p.value === selectedPeriod)?.name || selectedPeriod}
      </Button>
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        disableScrollLock={true}
      >
        {dateFilter.map((period) => (
          <MenuItem 
            key={period.value} 
            onClick={() => handleSelect(period.value)}
            selected={period.value === selectedPeriod}
          >
            <ListItemText primary={period.name} />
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
          <Card sx={{ display: 'flex', justifyContent: 'space-between', height: '100%' }}
                onClick={() => totalFuelVehiclesRef.current?.scrollIntoView({ behavior: 'smooth' })}>
            {/* sx={{ backgroundColor: '#e3f2fd' }} */}
            <CardContent sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                TOTAL FUEL VEHICLES
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                {fuelOverAllStats.totalVehicles}
              </Typography>
            </CardContent>
             <Image 
          src={'/Dashboardassets/vehicle.svg'} 
          alt="Fuel consumption illustration"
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
          FUEL CONSUMED
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          {fuelOverAllStats.fuelConsumed} L
        </Typography>
      </CardContent>
        <Image 
          src={'/Dashboardassets/Frame 1171276298 (1).svg'} 
          alt="Fuel consumption illustration"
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
                FUEL FILLED
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {fuelOverAllStats.fuelIssued} L
              </Typography>
            </CardContent>
            <Image 
               src={'/Dashboardassets/Frame 1171276298.svg'} 
               alt="Fuel consumption illustration"
               width={50}
               height={50}
               style={{ objectFit: 'contain',justifyItems:'center',display:'flex',margin:'auto', marginRight:'8px' }}
             />
          </Card>
        </Grid>
         <Grid size={{xs:12,md:3}}>
         <Card sx={{ display: 'flex', justifyContent: 'space-between', height: '100%' }}
               onClick={() => totalFuelTheftRef.current?.scrollIntoView({ behavior: 'smooth' })}>
           <CardContent sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                FUEL THEFT
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {fuelOverAllStats.fuelTheft} L
              </Typography>
            </CardContent>
            <Image 
               src={'/Dashboardassets/Frame 1171276298 (3).svg'} 
               alt="Fuel consumption illustration"
               width={50}
               height={50}
               style={{ objectFit: 'contain',justifyItems:'center',display:'flex',margin:'auto', marginRight:'8px' }}
             />
            {/* <Image 
          src={'/Dashboardassets/Frame 1171276298 (1).svg'} 
          alt="Fuel consumption illustration"
          width={50}
          height={50}
          style={{ objectFit: 'contain',justifyItems:'center',display:'flex',margin:'auto', marginRight:'8px' }}
        /> */}
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Grid container spacing={2}>
        {/* Norms vs Consumption */}
         <Grid size={{xs:12,md:12}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Norms vs Consumption
                </Typography>
                <Box sx={{display:{xs:'none',md:'flex'}}}>
                   {/* <Button
                     size="small"
                     variant="outlined"
                     sx={{ mr: 1, color: '#000' }}
                     endIcon={<ExpandMoreIcon />}
                   >
                    Lt/hrs
                   </Button> */}
                   <FormControl size="small" sx={{ minWidth: 120, mr: 1 }}>
                      <Select
                        value={selectedNormsType}
                        onChange={(e) => handleNormsChange(e.target.value as NormsType)}
                        displayEmpty
                      >
                        <MenuItem value="lph">Lt/Hr</MenuItem>
                        <MenuItem value="kmpl">Lt/Km</MenuItem>
                      </Select>
                    </FormControl>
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
              {selectedNormsType == 'lph' ? 'Lt/Hrs' : 'Lt/Km' }
              </Typography>
             <ResponsiveContainer width="100%" height={300}>
              <BarChart data={normsAndConsumptionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Norms" fill="#ffc658">
                  <LabelList 
                    dataKey="Norms" 
                    position="top" 
                    formatter={(value:any) => `${value}`} 
                  />
                </Bar>
                <Bar dataKey="Consumption" fill="#ff8042">
                  <LabelList 
                    dataKey="Consumption" 
                    position="top" 
                    formatter={(value:any) => `${value}`} 
                  />
                </Bar>
              </BarChart>
          </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Fuel Consumption Hired vs Owned */}
         <Grid size={{xs:12,md:7}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Fuel Consumption Hired vs Owned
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
                <BarChart data={hiredVsOwnedData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Owned Vehicles" fill="#537FF1" stackId="a" />
                  <Bar dataKey="Hired Vehicles" fill="#405a91" stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Excess Fuel Consumption */}
        <Grid size={{xs:12,md:5}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Excess Fuel Consumption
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
              <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={excessFuelConsumptionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, value }) => `${name}: ${value} L`}
                >
                  {excessFuelConsumptionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend 
                  layout="horizontal" 
                  verticalAlign="bottom" 
                  align="center"
                  formatter={(value, _, index) => {
                    const data:any = excessFuelConsumptionData[index];
                    return `${value}: ${data.value} L`;
                  }}
                  wrapperStyle={{
                    paddingTop: '20px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Fuel Theft */}
         <Grid size={{xs:12,md:5}} ref={totalFuelTheftRef}>
          <Card onClick={() => totalFuelTheftIncidentsRef.current?.scrollIntoView({ behavior: 'smooth' })}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Fuel Theft By Vehicle Type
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
              <ResponsiveContainer width="100%" height={230}>
                {fuelTheftByVahicleTypeData.length > 0 ? <PieChart>
                  <Pie
                    data={fuelTheftByVahicleTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value }) => `${name}: ${Number(value)} L`}
                  >
                    {fuelTheftByVahicleTypeData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    formatter={(value, _, index) => {
                      const data:any = fuelTheftByVahicleTypeData[index];
                      return `${value}: ${data?.value ?? 0} L`;
                    }}
                    wrapperStyle={{
                      paddingTop: '20px',
                    }}
                  />
                </PieChart> : <Typography variant='h3' sx={{display:'flex', justifyContent:'center', alignItems:'center'}}>No Records Found</Typography>}
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Fuel Debit */}
       <Grid size={{xs:12,md:7}}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Fuel Debit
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
              <ResponsiveContainer width="100%" height={230}>
                <BarChart
                  data={fuelDebitData}
                  layout="vertical"
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" /> 
                  <YAxis dataKey="name" type="category" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Hired Vehicles" fill="#8979FF" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{xs:12, md:12}} ref={totalFuelVehiclesRef}>
             <Card>
               <CardContent>
                 <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                   <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                     Total Fuel Vehicles
                   </Typography>
                   <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
                     <IconButton aria-label="search" sx={{ mr: 1 }}>
                       <SearchIcon fontSize="small" />
                     </IconButton>
                     <Button
                       size="small"
                       variant="contained"
                       sx={{ mr: 1, bgcolor: '#F6F6F6', color: '#000' }}
                       startIcon={<FileUploadOutlinedIcon />}
                     >
                       Export PDF
                     </Button>
                     <Button
                       size="small"
                       variant="outlined"
                       sx={{ color: '#005981' }}
                       endIcon={<ArrowForwardIosIcon fontSize="small" />}
                     >
                       See All
                     </Button>
                   </Box>
                 </Box>
                 <Paper style={{ height: 400, width: '100%' }}>
                   <DataGrid
                     rows={totalVehicleData}
                     columns={columnsTotalFuelVehicles}
                    //  paginationModel={{ pageSize: 5, page: 0 }}
                     pageSizeOptions={[5]}
                     //   size="small"
                     sx={{
                       '& .MuiDataGrid-columnHeaders': {
                         fontSize: '0.8rem',
                       },
                       '& .MuiDataGrid-cell': {
                         fontSize: '12px !important',
                       },
                     }}
                     disableRowSelectionOnClick
                     getRowId={(row:any) => row?.id}
                   />
                 </Paper>
               </CardContent>
             </Card>
            </Grid>

         {/* Fuel Theft Incidents Table */}
         <Grid size={{xs:12, md:12}} ref={totalFuelTheftIncidentsRef}>
             <Card>
               <CardContent>
                 <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                   <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      Fuel Theft Incidents
                   </Typography>
                   <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
                     <IconButton aria-label="search" sx={{ mr: 1 }}>
                       <SearchIcon fontSize="small" />
                     </IconButton>
                     <Button
                       size="small"
                       variant="contained"
                       sx={{ mr: 1, bgcolor: '#F6F6F6', color: '#000' }}
                       startIcon={<FileUploadOutlinedIcon />}
                     >
                       Export PDF
                     </Button>
                     <Button
                       size="small"
                       variant="outlined"
                       sx={{ color: '#005981' }}
                       endIcon={<ArrowForwardIosIcon fontSize="small" />}
                     >
                       See All
                     </Button>
                   </Box>
                 </Box>
                 <Paper style={{ height: 400, width: '100%' }}>
                   <DataGrid
                     rows={fuelTheftIncidentData}
                     columns={columnsFuelTheftIncidents}
                    //  paginationModel={{ pageSize: 5, page: 0 }}
                     pageSizeOptions={[5]}
                     //   size="small"
                     sx={{
                       '& .MuiDataGrid-columnHeaders': {
                         fontSize: '0.8rem',
                       },
                       '& .MuiDataGrid-cell': {
                         fontSize: '12px !important',
                       },
                     }}
                     disableRowSelectionOnClick
                     getRowId={(row) => row?.sno}
                   />
                 </Paper>
               </CardContent>
             </Card>
            </Grid>
      </Grid>
    </Box>
  );
};

export default FuelDashboard;