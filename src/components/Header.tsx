'use client';

import { Avatar, Box, Typography, InputBase, IconButton, Badge } from "@mui/material";
import { deepPurple } from "@mui/material/colors";
import { User, Search, Bell } from "lucide-react";

export default function Header() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'flex-start', md: 'center' },
        p: 1,
        pr: 2,
        gap: 2,
      }}
    >
      <Box pl={2}>
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
          Welcome
        </Typography>
        <Typography variant="caption" sx={{ fontSize: '12px' }}>
          Super Admin
        </Typography>
      </Box>

      <Box 
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          width: { xs: '100%', md: 'auto' },
          order: { xs: 3, md: 2 }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'action.hover',
            borderRadius: 1,
            px: 1,
            flexGrow: { xs: 1, md: 0 },
            minWidth: 300
          }}
        >
          <Search size={18} style={{ marginRight: 8 }} />
          <InputBase
            placeholder="Search..."
            sx={{ fontSize: '14px' }}
            inputProps={{ 'aria-label': 'search' }}
          />
        </Box>

        <IconButton aria-label="notifications" sx={{ color: 'text.primary' }}>
          <Badge badgeContent={4} color="error">
            <Bell size={20} />
          </Badge>
        </IconButton>

        <Avatar sx={{ bgcolor: deepPurple[500], width: 40, height: 40 }}>
          <User size={20} />
        </Avatar>
      </Box>
    </Box>
  );
}