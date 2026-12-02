import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  Dashboard,
  HelpOutline,
  AddCircleOutline,
  Category,
  Book,
  SignalCellularAlt,
  Psychology,
  Assignment,
  FolderCopy,
  Layers,
  RateReview,
  ThumbUp,
  ThumbDown,
  BarChart,
  History,
  Subject,
  Business,
  People,
  Settings as SettingsIcon,
  Search,
  Notifications,
  Mail,
  ExitToApp,
  Menu as MenuIcon
} from '@mui/icons-material';

const drawerWidth = 260;

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/' },
    { category: 'QUESTION BANK' },
    { text: 'Questions', icon: <HelpOutline />, path: '/questions' },
    { text: 'Add Question', icon: <AddCircleOutline />, path: '/questions/add', roles: ['admin', 'faculty', 'hod'] },
    { text: 'Topics', icon: <Book />, path: '/topics' },
    
    { category: 'PAPER MANAGEMENT' },
    { text: 'Generate Paper', icon: <Assignment />, path: '/generate-paper', roles: ['admin', 'examcell', 'hod'] },
    { text: 'Question Papers', icon: <FolderCopy />, path: '/papers' },

    { category: 'APPROVALS', roles: ['admin', 'hod'] },
    { text: 'Pending Approvals', icon: <RateReview />, path: '/approvals/pending', roles: ['admin', 'hod'], badgeKey: 'pending' },
    { text: 'Approved Questions', icon: <ThumbUp />, path: '/approvals/approved', roles: ['admin', 'hod'] },
    { text: 'Rejected Questions', icon: <ThumbDown />, path: '/approvals/rejected', roles: ['admin', 'hod'] },

    { category: 'SETTINGS', roles: ['admin'] },
    { text: 'Subjects', icon: <Subject />, path: '/settings/subjects', roles: ['admin'] },
    { text: 'Departments', icon: <Business />, path: '/settings/departments', roles: ['admin'] },
    { text: 'Users', icon: <People />, path: '/settings/users', roles: ['admin'] }
  ];

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.sidebar', color: 'rgba(255,255,255,0.7)' }}>
      {/* Brand Logo Header */}
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            bgcolor: 'primary.main',
            width: 32,
            height: 32,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 800,
            boxShadow: '0 0 10px rgba(47,99,255,0.4)'
          }}
        >
          Q
        </Box>
        <Box>
          <Typography variant="subtitle1" fontWeight={800} sx={{ color: 'white', lineHeight: 1.2 }}>
            QBMS
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', display: 'block', fontSize: '0.6875rem' }}>
            Question Bank System
          </Typography>
        </Box>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      {/* Navigation List */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', py: 1.5, px: 1 }}>
        <List disablePadding>
          {menuItems.map((item, idx) => {
            // Role Filter check
            if (item.roles && user && !item.roles.includes(user.role)) return null;

            if (item.category) {
              return (
                <Typography
                  key={`cat-${idx}`}
                  variant="caption"
                  sx={{
                    px: 2,
                    pt: 2.5,
                    pb: 1,
                    display: 'block',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    letterSpacing: '1px',
                    color: 'rgba(255,255,255,0.3)'
                  }}
                >
                  {item.category}
                </Typography>
              );
            }

            const active = location.pathname === item.path;

            return (
              <ListItemButton
                key={item.text}
                component={Link}
                to={item.path}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  py: 1,
                  px: 2,
                  bgcolor: active ? 'rgba(47, 99, 255, 0.15)' : 'transparent',
                  color: active ? 'white' : 'rgba(255,255,255,0.65)',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.03)',
                    color: 'white'
                  },
                  '& .MuiListItemIcon-root': {
                    color: active ? 'primary.main' : 'rgba(255,255,255,0.45)',
                    minWidth: 36
                  }
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: active ? 600 : 500 }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      {/* Logged in User Profile Footer */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }} onClick={handleProfileMenuOpen}>
        <Avatar src="" alt={user?.name} sx={{ width: 38, height: 38, border: '2px solid #2f63ff' }}>
          {user?.name?.charAt(0)}
        </Avatar>
        <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
          <Typography variant="body2" fontWeight={600} noWrap sx={{ color: 'white' }}>
            {user?.name}
          </Typography>
          <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.4)', display: 'block', textTransform: 'capitalize' }}>
            {user?.role === 'examcell' ? 'Exam Cell' : user?.role}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* AppBar / Header */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(8px)',
          color: 'text.primary',
          boxShadow: 'none',
          borderBottom: '1px solid #e2e8f0',
          zIndex: 10
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: 3 }}>
          <Box display="flex" alignItems="center">
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>

            {/* Top Search Bar */}
            <TextField
              size="small"
              placeholder="Search questions, topics, subjects..."
              variant="outlined"
              sx={{
                width: { xs: 200, sm: 320 },
                '& .MuiOutlinedInput-root': {
                  borderRadius: 10,
                  bgcolor: '#f1f5f9',
                  '& fieldset': { border: 'none' },
                  fontSize: '0.85rem'
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" color="action" />
                  </InputAdornment>
                )
              }}
            />
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            {/* Notifications */}
            <IconButton size="large" sx={{ color: '#64748b' }}>
              <Badge badgeContent={5} color="error">
                <Notifications fontSize="small" />
              </Badge>
            </IconButton>

            {/* Messages */}
            <IconButton size="large" sx={{ color: '#64748b' }}>
              <Badge badgeContent={3} color="primary">
                <Mail fontSize="small" />
              </Badge>
            </IconButton>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            {/* Profile Dropdown */}
            <Box display="flex" alignItems="center" gap={1.5} sx={{ cursor: 'pointer' }} onClick={handleProfileMenuOpen}>
              <Box textAlign="right" sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" fontWeight={600}>
                  {user?.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                  {user?.role}
                </Typography>
              </Box>
              <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.9rem', fontWeight: 600 }}>
                {user?.name?.charAt(0)}
              </Avatar>
            </Box>

            {/* Profile Menu */}
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{
                elevation: 3,
                sx: { width: 180, mt: 1.5, borderRadius: 2, p: 0.5 }
              }}
            >
              <MenuItem onClick={handleLogout} sx={{ gap: 1.5, borderRadius: 1 }}>
                <ExitToApp fontSize="small" color="error" />
                <Typography variant="body2" color="error.main" fontWeight={600}>
                  Logout
                </Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawers (Mobile & Desktop) */}
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' }
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' }
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          pt: '88px', // offset for header toolbar height
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
