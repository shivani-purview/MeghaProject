import ElectricCarIcon from '@mui/icons-material/ElectricCar';
import SensorOccupiedIcon from '@mui/icons-material/SensorOccupied'; // for people detection
import SpeedIcon from '@mui/icons-material/Speed';
import NotificationImportantIcon from '@mui/icons-material/NotificationImportant';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VideoCameraFrontIcon from '@mui/icons-material/VideoCameraFront';
import CancelIcon from '@mui/icons-material/Cancel';
import BuildIcon from '@mui/icons-material/Build';

export const LIVE_MONITORING_DATA = {
  Overview: {
    fields: [
      {
        title: 'Active Vehicles',
        total: '24',
        status: '+20% from last hour',
        color: 'green',
        icon: <ElectricCarIcon sx={{ color: '#1e88e5' }} />,
      },
      {
        title: 'People Detected',
        total: '156',
        status: '+18% from last hour',
        color: 'green',
        icon: <SensorOccupiedIcon sx={{ color: '#43a047' }} />,
      },
      {
        title: 'Clear Launch Pace',
        total: '8/12',
        status: '17% Probability',
        icon: <SpeedIcon sx={{ color: '#fb8c00' }} />,
      },
      {
        title: 'Active Alerts',
        total: '3',
        status: '2 high priority',
        icon: <NotificationImportantIcon sx={{ color: '#e53935' }} />,
      },
    ],
  },
  'Traffic Signals': {
    title: 'Traffic Signal Status',
    fields: [
      { title: 'Line 1', colorStatus: 'green', status: '20s remainaing' },
      { title: 'Line 2', colorStatus: 'red', status: '45s remainaing' },
      { title: 'Line 3', colorStatus: 'yellow', status: '5s remainaing' },
      { title: 'Line 4', colorStatus: 'green', status: '25s remainaing' },
    ],
  },
  'Launch Pads': {
    title: 'Launch Pad Status',
    fields: [
      {
        title: 'Pad A',
        status: 'CLEAR',
        color: 'blue',
        vehicleStatus: '0 vehicles present',
      },
      {
        title: 'Pad B',
        status: 'OCCUPIED',
        color: 'red',
        vehicleStatus: '2 vehicles present',
      },
      {
        title: 'Pad C',
        status: 'CLEAR',
        color: 'blue',
        vehicleStatus: '0 vehicles present',
      },
    ],
  },
  'Queue Pads': {
    title: 'Queue Pad Status',
    fields: [
      {
        title: 'Pad A',
        status: 'OCCUPIED',
        color: 'red',
        vehicleStatus: '2 vehicles present',
      },
      {
        title: 'Pad B',
        status: 'CLEAR',
        color: 'blue',
        vehicleStatus: '0 vehicles present',
      },
      {
        title: 'Pad C',
        status: 'CLEAR',
        color: 'blue',
        vehicleStatus: '0 vehicles present',
      },
    ],
  },
};

export const cameraFeedData = {
  stats: [
    {
      title: 'Total Cameras',
      count: '4',
      color: '#2A2E31',
      icon: <VideoCameraFrontIcon sx={{ color: '#1E40AF' }} />,
    },
    {
      title: 'working',
      count: '4',
      color: '#24A745',
      icon: <CheckCircleIcon sx={{ color: '#24A745' }} />,
    },
    {
      title: 'Not Working',
      count: '0',
      color: '#E13D47',
      icon: <CancelIcon sx={{ color: '#E13D47' }} />,
    },
    {
      title: 'Maintenance',
      count: '0',
      color: '#FFC107',
      icon: <BuildIcon sx={{ color: '#FFC107' }} />,
    },
  ],
  cameraData: [
    { title: 'Main Entrance', status: 'WORKING', place: 'Gate A' },
    { title: 'Loading Bay 1', status: 'WORKING', place: 'Bay A' },
    { title: 'Parking Area', status: 'WORKING', place: 'Section B' },
    { title: 'Security Checkpoint', status: 'WORKING', place: 'Main Hall' },
  ],
};
