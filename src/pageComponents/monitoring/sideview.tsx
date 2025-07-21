import React, { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText,  
  Box, 
  Paper, 
  InputBase, 
  IconButton, 
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  FormControl,
  Select,
  MenuItem,
  ListItemButton
} from '@mui/material';
import { 
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  Dashboard as DashboardIcon,
  Monitor as MonitorIcon,
  Task as TaskIcon,
  Map as MapIcon,
  Email as EmailIcon,
  Assessment as AssessmentIcon,
  Fence as FenceIcon,
  People as PeopleIcon,
  Devices as DevicesIcon
} from '@mui/icons-material';

const CastleMaticDashboard = () => {
  const [activeTab, setActiveTab] = useState('units');
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
  };

  const handleGroupChange = (event: any) => {
    setSelectedGroup(event.target.value);
  };

  const navItems = [
    { text: 'Dashboard', icon: <DashboardIcon /> },
    { text: 'Monitoring', icon: <MonitorIcon /> },
    { text: 'Tasks', icon: <TaskIcon /> },
    { text: 'Tracks', icon: <MapIcon /> },
    { text: 'Messages', icon: <EmailIcon /> },
    { text: 'Reports', icon: <AssessmentIcon /> },
    { text: 'Geofences', icon: <FenceIcon /> },
    { text: 'Notifications', icon: <NotificationsIcon /> },
    { text: 'Users', icon: <PeopleIcon /> },
    { text: 'Units', icon: <DevicesIcon /> },
  ];

  const groups = [
    { name: 'BITUMEN SPRAYER\'S', count: 2 },
    { name: 'DG SETS', count: 46 },
    { name: 'DIESEL TANKER/BOWSER', count: 8 },
    { name: 'EXCAVATOR\'S', count: 8 },
    { name: 'GRADER', count: 3 },
    { name: 'Hire', count: 30 },
    { name: 'Idling Vehicles', count: 52 },
    { name: 'LMV\'S', count: 6 },
    { name: 'Meil_Total_Bihar_PKG2', count: 151 },
    { name: 'NOFUEL', count: 42 },
    { name: 'Rollers', count: 8 },
    { name: 'TIPPER\'S', count: 26 },
    { name: 'TRANSIT MIXER\'S', count: 8 },
    { name: 'WATER TANKERS', count: 5 },
    { name: 'WHEEL LOADER', count: 4 },
    { name: 'WITH_FUEL', count: 79 },
  ];

  const units = [
    { id: 'AMB_BRO1PL4290', name: 'AMB_BRO1PL4290', status: 'active', location: 'Motipur' },
    { id: 'BP_BRO1GK7107', name: 'BP_BRO1GK7107', status: 'active', location: 'Kudra' },
    { id: 'BP_BRO1GM8357', name: 'BP_BRO1GM8357', status: 'active', location: '' },
    { id: 'BRO1GM7347-HIRE', name: 'BRO1GM7347-HIRE', status: 'active', location: 'Saogle' },
    { id: 'BRO1GP4305-HIRE', name: 'BRO1GP4305-HIRE', status: 'active', location: '' },
    { id: 'BRO1PE5871-HIRE', name: 'BRO1PE5871-HIRE', status: 'active', location: '' },
    { id: 'BRO1PE8553-HIRE', name: 'BRO1PE8553-HIRE', status: 'active', location: '' },
    { id: 'BRO1PF2445-HIRE', name: 'BRO1PF2445-HIRE', status: 'active', location: '' },
    { id: 'BRO1PG5290-HIRE', name: 'BRO1PG5290-HIRE', status: 'active', location: '' },
    { id: 'BRO1PJ7429-HIRE', name: 'BRO1PJ7429-HIRE', status: 'active', location: '' },
    { id: 'BRO2X9628-HIRE', name: 'BRO2X9628-HIRE', status: 'active', location: '' },
    { id: 'BR21P3433-HIRE', name: 'BR21P3433-HIRE', status: 'active', location: '' },
    { id: 'BR56A4005-HIRE', name: 'BR56A4005-HIRE', status: 'active', location: '' },
    { id: 'BS_BRO1GN5842', name: 'BS_BRO1GN5842', status: 'active', location: '' },
    { id: 'BS_BRO1GN5843', name: 'BS_BRO1GN5843', status: 'active', location: '' },
    { id: 'COMMERCIAL - BRO1...', name: 'COMMERCIAL - BRO1...', status: 'active', location: '' },
    { id: 'DG_35KVACJGS2003..', name: 'DG_35KVACJGS2003..', status: 'active', location: '' },
    { id: 'DG_40KVA-0031', name: 'DG_40KVA-0031', status: 'inactive', location: '' },
    { id: 'DG_62.5KVA100538', name: 'DG_62.5KVA100538', status: 'active', location: '' },
    { id: 'DG_62.5KVA100666/...', name: 'DG_62.5KVA100666/...', status: 'active', location: '' },
    { id: 'DG_62.5KVA120298', name: 'DG_62.5KVA120298', status: 'inactive', location: '' },
    { id: 'DG_125KVACJGS181..', name: 'DG_125KVACJGS181..', status: 'active', location: '' },
    { id: 'DG_125KVAP125M3T-2', name: 'DG_125KVAP125M3T-2', status: 'active', location: '' },
    { id: 'DG_250KVA0483', name: 'DG_250KVA0483', status: 'active', location: '' },
    { id: 'DG_250KVAF250M3H...', name: 'DG_250KVAF250M3H...', status: 'active', location: '' },
    { id: 'DZ_10303', name: 'DZ_10303', status: 'active', location: '' },
    { id: 'DZ_10335', name: 'DZ_10335', status: 'inactive', location: '' },
    { id: 'EX_3274660', name: 'EX_3274660', status: 'active', location: '' },
    { id: 'EX_3274672', name: 'EX_3274672', status: 'active', location: '' },
    { id: 'EX_3274709', name: 'EX_3274709', status: 'active', location: '' },
    { id: 'EX_N730767', name: 'EX_N730767', status: 'active', location: '' },
    { id: 'EX_N730784', name: 'EX_N730784', status: 'active', location: '' },
    { id: 'EX_N730793', name: 'EX_N730793', status: 'active', location: '' },
    { id: 'EX_N731099', name: 'EX_N731099', status: 'active', location: '' },
    { id: 'HIRE JCB BACKHOE ...', name: 'HIRE JCB BACKHOE ...', status: 'inactive', location: '' },
  ];

  return (
 
      <Box component="main" sx={{ flexGrow: 1, p: 1, backgroundColor: '#f1f5f9',overflow:'hidden' }}>
        {/* Top AppBar */}
       <AppBar 
  position="static" 
  color="transparent" 
  elevation={0}
  sx={{ 
    backgroundColor: 'white',
    borderRadius: '8px',
    mb: 1,
    border: '1px solid #e2e8f0',
    display:{xs:'none',md:'flex'},
  }}
>
  <Toolbar>
    <Paper
      component="form"
      sx={{ p: '2px 4px', display: 'flex', alignItems: 'center', width: 400, mr: 2 }}
    >
      <InputBase
        sx={{ ml: 1, flex: 1 }}
        placeholder="Search..."
        inputProps={{ 'aria-label': 'search' }}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      <IconButton type="button" sx={{ p: '10px' }} aria-label="search">
        <SearchIcon />
      </IconButton>
    </Paper>

    {/* Horizontal List */}
    <List 
      sx={{ 
        display: 'flex', 
        flexDirection: 'row', 
        padding: 0,
      }}
    >
     {navItems.map((item) => (
  <ListItem disablePadding key={item.text}>
    <ListItemButton
      selected={item.text.toLowerCase() === activeTab}
      onClick={() => setActiveTab(item.text.toLowerCase())} // Add this if needed
      sx={{
        borderRadius: '4px',
        '&.Mui-selected': {
          backgroundColor: '#e2e8f0',
          color: '#1e293b',
        },
        '&.Mui-selected:hover': {
          backgroundColor: '#e2e8f0',
        },
        '&:hover': {
          backgroundColor: '#f1f5f9',
        },
        whiteSpace: 'nowrap',
        py: 1,
        minHeight: 36,
      }}
    >
      <ListItemIcon
        sx={{
          color: 'inherit',
          minWidth: 'auto',
        }}
      >
        {item.icon}
      </ListItemIcon>
      {/* Uncomment if you want to show the text */}
      {/* <ListItemText
        primary={item.text}
        primaryTypographyProps={{
          variant: 'body2',
          fontWeight: 'medium',
        }}
      /> */}
    </ListItemButton>
  </ListItem>
))}
    </List>
  </Toolbar>
</AppBar>

        {/* Content Area */}
        <Grid container spacing={2}>
          {/* Left Sidebar - Groups */}
          <Grid size={{xs:3}} sx={{display:{xs:'none',md:'flex'}}}>
            <Card sx={{ height: 'calc(100vh - 180px)', overflow: 'auto' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Groups
                </Typography>
                
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <Select
                    value={selectedGroup}
                    label="Filter by Group"
                    onChange={handleGroupChange}
                  >
                    <MenuItem value="all">All Groups</MenuItem>
                    {groups.map(group => (
                      <MenuItem key={group.name} value={group.name}>
                        {group.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <List dense sx={{ overflow: 'auto' }}>
                  {groups.map((group) => (
                   <ListItem disablePadding key={group.name}>
  <ListItemButton>
    <ListItemText primary={`${group.name} (${group.count})`} />
  </ListItemButton>
</ListItem>

                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Main Content - Units */}
          <Grid size={{xs:9}}>
            <Card sx={{ height: 'calc(100vh - 180px)', overflow: 'auto' }}>
              <CardContent>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                  <Tabs 
                    value={activeTab} 
                    onChange={handleTabChange} 
                    aria-label="basic tabs example"
                  >
                    <Tab label="Units" value="units" />
                    <Tab label="Map" value="map" />
                  </Tabs>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    {selectedGroup === 'all' ? 'All Units' : selectedGroup}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    Map data ©2025 Google Imagery ©2025 NASA | Terms | Report a map error
                  </Typography>
                </Box>

                <List dense sx={{ overflow: 'auto' }}>
                  {units.map((unit) => (
                    <ListItem 
                      key={unit.id}
                      sx={{
                        borderBottom: '1px solid #e2e8f0',
                        '&:hover': {
                          backgroundColor: '#f8fafc',
                        },
                        py: 1.5,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <Box sx={{ 
                          width: 12, 
                          height: 12, 
                          borderRadius: '50%', 
                          backgroundColor: unit.status === 'active' ? '#10b981' : '#ef4444',
                          mr: 2 
                        }} />
                        
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {unit.name}
                          </Typography>
                          {unit.location && (
                            <Typography variant="caption" sx={{ color: '#64748b' }}>
                              {unit.location}
                            </Typography>
                          )}
                        </Box>
                        
                        <Typography variant="body2" sx={{ color: '#64748b' }}>
                          &gt;
                        </Typography>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
  );
};

export default CastleMaticDashboard;