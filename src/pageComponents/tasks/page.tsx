'use client';
import { Box, Typography, Paper } from '@mui/material';

const TasksPage = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight="bold" mb={2}>
        Tasks
      </Typography>

      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: 3,
          backgroundColor: '#1e293b',
          color: '#cbd5e1',
          textAlign: 'center',
        }}
      >
        <Typography variant="h6">🚧 Feature Coming Soon...</Typography>
        <Typography variant="body2" mt={1}>
          We’re working on this module. Stay tuned!
        </Typography>
      </Paper>
    </Box>
  );
};

export default TasksPage;
