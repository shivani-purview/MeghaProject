'use client';

import React, { useEffect, useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  AppBar,
  Toolbar,
  IconButton,
  useMediaQuery,} from '@mui/material';
import HomeFilledIcon from '@mui/icons-material/HomeFilled';
// import HomeIcon from '@mui/icons-material/Home';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import { useTheme } from '@mui/material/styles';
import DashboardIcon from '@mui/icons-material/InsertChart';
// import TaskAltIcon from '@mui/icons-material/TaskAlt';
// import MapIcon from '@mui/icons-material/Map';
// import ChatIcon from '@mui/icons-material/Chat';
// import BarChartIcon from '@mui/icons-material/BarChart';
// import ShareLocationIcon from '@mui/icons-material/ShareLocation';
// import DriveEtaIcon from '@mui/icons-material/DriveEta';
// import AssignmentIcon from '@mui/icons-material/Assignment';
// import NotificationsIcon from '@mui/icons-material/Notifications';
// import PersonIcon from '@mui/icons-material/Person';
// import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
// import AppsIcon from '@mui/icons-material/Apps';
import { LogOut, Settings as SettingsIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { logout } from 'common/lib/features/auth/authSlice';
import { clearAuthToken } from 'common/axios';
import { useAppSelector } from 'common/lib/store';

const SideBar = () => {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const [mobileOpen, setMobileOpen] = useState(false);
  const clientId = useAppSelector((state) => state.common.clientId) || 'MEIL-5345'; 
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  useEffect(() => {
    if (!window.location.href.includes('clientId='))
      window.location.href = `${window.location.href}/?clientId=${clientId}`;
  },[clientId]);
  const sidebarList = [
    // { label: 'Home', icon: <HomeIcon  />, path: '/' },
    { label: 'Fuel', icon: <DashboardIcon  />, path: `/fuel` },
    { label: 'Utilization', icon: <HomeFilledIcon />, path: '/utilization' },
    // { label: 'Monitoring', icon: <MapIcon />, path: '/monitoring' },
    // { label: 'Tasks', icon: <TaskAltIcon />, path: '/tasks' },
    // { label: 'Tracks', icon: <MapIcon />, path: '/tracks' },
    // { label: 'Messages', icon: <ChatIcon />, path: '/messages' },
    // { label: 'Reports', icon: <BarChartIcon />, path: '/reports' },
    // { label: 'Geofences', icon: <ShareLocationIcon />, path: '/geofences' },
    // { label: 'Drivers', icon: <DriveEtaIcon />, path: '/drivers' },
    // { label: 'Jobs', icon: <AssignmentIcon />, path: '/jobs' },
    // { label: 'Notifications', icon: <NotificationsIcon />, path: '/notifications' },
    // { label: 'Users', icon: <PersonIcon />, path: '/users' },
    // { label: 'Units', icon: <DirectionsCarIcon />, path: '/units' },
    // { label: 'Apps', icon: <AppsIcon />, path: '/apps' },
  ];

  const drawerContent = (
    <>
 <Box
      sx={{
        overflowY: 'auto',
        flexGrow: 1,
        pt: { xs: 7, md: 0 },
        '&::-webkit-scrollbar': { display: 'none' },
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        pl: 2,
      }}
    ><Box
  sx={{
    display: { xs: 'none', md: 'flex' },
    p: 1,
    width: '100%',
  }}
>
  <Box
    component="img"
    src="/CM/logo.jpg"
    alt="brand_logo"
    sx={{
      width: '90%',
      maxWidth: '160px',
      objectFit: 'contain',
    }}
  />
</Box>
<List disablePadding>
  {sidebarList.map((section, idx) => {
    const isActive = pathname === section.path;
    return (
      <ListItem
        key={idx}
        component={Link}
        href={section.path}
        sx={{
          padding: '3px 6px',
          cursor: 'pointer',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          backgroundColor: isActive ? '#F7A804' : 'transparent',
          '&:hover': {
            transform: 'scale(1.03)',
            background: isActive ? '' :'#FFE682', //'linear-gradient(45deg #fff)',
            boxShadow: '0 4px 15px rgba(255, 255, 255, 0.1)',
          },
        }}
      >
        <ListItemIcon
          sx={{
            color: isActive ? 'white' : 'gray',
            minWidth: 'auto',
            mr: 1,
            transition: 'color 0.3s ease',
            fontSize: 20,
          }}
        >
          {section.icon}
        </ListItemIcon>
        <ListItemText
          primary={section.label}
          sx={{
            '& .MuiTypography-root': {
              fontSize: '0.9rem !important',
              fontWeight: 600,
              color: isActive ? 'white' : 'gray',
              transition: 'color 0.3s ease',
            },
          }}
        />
      </ListItem>
    );
  })}
</List>
    </Box>
    <Box sx={{ px: 2, borderTop: '1px solid #444' }}>
        <List disablePadding>
          {[
            { label: 'Settings', path: '/settings', icon: <SettingsIcon /> },
            //  { label: 'Logout', path: '', icon: <LogOut /> }
          ].map((item, idx) => {
            const isActive = pathname === item.path;
            return (
              <Link href={item.path}
                key={idx}
              >
                <ListItem
                  sx={{
                    padding: '4px 8px',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    marginBottom: '4px',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    backgroundColor: isActive ? '#2d3748' : 'transparent',
                    '&:hover': {
                      transform: 'scale(1.03)',
                      background: 'linear-gradient(45deg, #1a1a1a, #333333)',
                      boxShadow: '0 4px 15px rgba(255, 255, 255, 0.1)',
                      '& .MuiListItemIcon-root': {
                        color: 'white',
                      },
                      '& .MuiTypography-root': {
                        color: 'white',
                      },
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: isActive ? 'white' : 'gray',
                      minWidth: 'auto',
                      mr: 1,
                      transition: 'color 0.3s ease',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    sx={{
                      '& .MuiTypography-root': {
                        fontSize: '0.7rem !important',
                        fontWeight: 600,
                        color: isActive ? 'white' : 'gray',
                        transition: 'color 0.3s ease',
                      },
                    }}
                  />
                </ListItem>
              </Link>
            );
          })}{' '}
          <Link
            onClick={() => {
              // sessionStorage.setItem('auth-token', '');
              clearAuthToken();
              dispatch(logout());
              // if (pathname !== '/loginPage') {
              //   router.replace('/loginPage');
              // }
            }}
            href={`/loginPage&clientId=${clientId}`}
          >
            <ListItem
              sx={{
                padding: '4px 8px',
                cursor: 'pointer',
                borderRadius: '4px',
                marginBottom: '4px',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                backgroundColor: 'transparent',
                '&:hover': {
                  transform: 'scale(1.03)',
                  background: 'linear-gradient(45deg, #1a1a1a, #333333)',
                  boxShadow: '0 4px 15px rgba(255, 255, 255, 0.1)',
                  '& .MuiListItemIcon-root': {
                    color: 'white',
                  },
                  '& .MuiTypography-root': {
                    color: 'white',
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: 'gray',
                  minWidth: 'auto',
                  mr: 1,
                  transition: 'color 0.3s ease',
                }}
              >
                <LogOut/>
              </ListItemIcon>
              <ListItemText
                primary={"Logout"}
                sx={{
                  '& .MuiTypography-root': {
                    fontSize: '0.7rem !important',
                    fontWeight: 600,
                    color: 'gray',
                    transition: 'color 0.3s ease',
                  },
                }}
              />
            </ListItem>
          </Link>
        </List>
      </Box>
   </> 
  );

  return (
    <>
      {isMobile && (
        <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
          <Toolbar>
            <IconButton color="inherit" edge="start" onClick={handleDrawerToggle}>
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </IconButton>
            <img src="/CM/logo.jpg" alt="brand_logo" style={{ width: '40%', borderRadius: '6px' }} />
          </Toolbar>
        </AppBar>
      )}

      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: isMobile ? '100%' : '16%',
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: isMobile ? '100%' : '16.5%',
            color: 'white',
            height: '100vh',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default SideBar;