import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Chip,
  Stack,
  InputAdornment,
  IconButton
} from '@mui/material';
import { Email, Lock, Visibility, VisibilityOff, School } from '@mui/icons-material';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handlePresetLogin = (roleEmail) => {
    setEmail(roleEmail);
    setPassword('password123');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const presets = [
    { label: 'Admin', email: 'admin@qbms.com', color: 'primary' },
    { label: 'Faculty', email: 'faculty@qbms.com', color: 'success' },
    { label: 'HOD/Moderator', email: 'hod@qbms.com', color: 'warning' },
    { label: 'Exam Cell', email: 'examcell@qbms.com', color: 'secondary' }
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 10% 20%, rgba(47, 99, 255, 0.1) 0%, rgba(244, 246, 252, 1) 90.1%)',
        p: 2
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <Card
          sx={{
            width: 450,
            maxWidth: '100%',
            p: 2,
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: 4
          }}
        >
          <CardContent>
            {/* Header / Logo */}
            <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
              <Box
                sx={{
                  background: 'linear-gradient(135deg, #2f63ff 0%, #1e40af 100%)',
                  width: 50,
                  height: 50,
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  mb: 1.5,
                  boxShadow: '0 4px 12px rgba(47, 99, 255, 0.3)'
                }}
              >
                <School fontSize="medium" />
              </Box>
              <Typography variant="h5" component="h1" fontWeight={800} color="primary.main">
                QBMS
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Question Bank Management System
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="action" />
                      </InputAdornment>
                    )
                  }}
                />

                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  sx={{
                    py: 1.5,
                    fontSize: '1rem',
                    borderRadius: 2
                  }}
                >
                  {loading ? 'Logging in...' : 'Sign In'}
                </Button>
              </Stack>
            </form>

            {/* Quick Presets */}
            <Box mt={4} pt={3} borderTop="1px solid #e2e8f0">
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                mb={2}
                align="center"
                fontWeight={600}
                sx={{ letterSpacing: '0.5px' }}
              >
                QUICK ACCESS DEMO ACCOUNTS (Password: password123)
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 1.5
                }}
              >
                {presets.map((preset) => (
                  <Chip
                    key={preset.label}
                    label={preset.label}
                    color={preset.color}
                    variant="outlined"
                    clickable
                    onClick={() => handlePresetLogin(preset.email)}
                    sx={{
                      width: '100%',
                      py: 2.2,
                      height: 'auto',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      borderRadius: 2,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': {
                        bgcolor: (theme) => `${theme.palette[preset.color]?.light || 'rgba(0,0,0,0.04)'}`,
                        borderColor: (theme) => `${theme.palette[preset.color]?.main}`,
                        transform: 'translateY(-1px)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                      }
                    }}
                  />
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </Box>
  );
};

export default Login;
