import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Tabs,
  Tab,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import { Delete, Edit, Add, Security } from '@mui/icons-material';

const SettingsAdmin = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Data states
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [users, setUsers] = useState([]);

  // Modals / Form states
  const [openDeptDialog, setOpenDeptDialog] = useState(false);
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');

  const [openSubDialog, setOpenSubDialog] = useState(false);
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subSem, setSubSem] = useState('Semester 1');
  const [subDeptId, setSubDeptId] = useState('');
  const [subCredits, setSubCredits] = useState(4);

  const [openUserDialog, setOpenUserDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userRole, setUserRole] = useState('faculty');
  const [userDeptId, setUserDeptId] = useState('');
  const [userDesignation, setUserDesignation] = useState('');

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError('');
      const deptRes = await api.get('/admin/departments');
      setDepartments(deptRes.data);

      const subRes = await api.get('/admin/subjects');
      setSubjects(subRes.data);

      const userRes = await api.get('/admin/users');
      setUsers(userRes.data);
    } catch (err) {
      console.error(err);
      setError('Error loading administration data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // --- Department Functions ---
  const handleOpenDept = () => {
    setDeptName('');
    setDeptCode('');
    setOpenDeptDialog(true);
  };

  const handleDeptSubmit = async (e) => {
    e.preventDefault();
    if (!deptName.trim() || !deptCode.trim()) return;
    try {
      await api.post('/admin/departments', { name: deptName, code: deptCode });
      setOpenDeptDialog(false);
      loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating department');
    }
  };

  const handleDeleteDept = async (id) => {
    if (window.confirm('Delete this department? Warning: This might break subject mapping references.')) {
      try {
        await api.delete(`/admin/departments/${id}`);
        loadAllData();
      } catch (err) {
        setError('Error deleting department');
      }
    }
  };

  // --- Subject Functions ---
  const handleOpenSub = () => {
    setSubName('');
    setSubCode('');
    setSubSem('Semester 1');
    setSubDeptId(departments[0]?._id || '');
    setSubCredits(4);
    setOpenSubDialog(true);
  };

  const handleSubSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/subjects', {
        name: subName,
        code: subCode,
        semester: subSem,
        department: subDeptId,
        credits: parseInt(subCredits)
      });
      setOpenSubDialog(false);
      loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating subject');
    }
  };

  const handleDeleteSub = async (id) => {
    if (window.confirm('Delete this subject?')) {
      try {
        await api.delete(`/admin/subjects/${id}`);
        loadAllData();
      } catch (err) {
        setError('Error deleting subject');
      }
    }
  };

  // --- User Functions ---
  const handleOpenUserEdit = (userObj) => {
    setSelectedUser(userObj);
    setUserRole(userObj.role);
    setUserDeptId(userObj.department?._id || '');
    setUserDesignation(userObj.designation || '');
    setOpenUserDialog(true);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/users/${selectedUser._id}`, {
        role: userRole,
        department: userDeptId || null,
        designation: userDesignation
      });
      setOpenUserDialog(false);
      loadAllData();
    } catch (err) {
      setError('Error updating user configuration');
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Delete user profile?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        loadAllData();
      } catch (err) {
        setError('Error deleting user');
      }
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={8}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box className="fade-in">
      <Box mb={3.5}>
        <Typography variant="h4" fontWeight={800}>
          Admin Control Center
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Configure academic entities, departments, course subjects, and manage roles and privileges.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} indicatorColor="primary" textColor="primary" variant="fullWidth">
          <Tab label="Academic Departments" />
          <Tab label="Course Subjects" />
          <Tab label="User Roles & Access" />
        </Tabs>
      </Card>

      {/* --- TAB 1: DEPARTMENTS --- */}
      {activeTab === 0 && (
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" fontWeight={700}>Departments</Typography>
            <Button variant="contained" startIcon={<Add />} onClick={handleOpenDept}>Add Department</Button>
          </Box>
          <TableContainer component={Paper} sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}>
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Code</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Department Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {departments.map((dept) => (
                  <TableRow key={dept._id} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{dept.code}</TableCell>
                    <TableCell>{dept.name}</TableCell>
                    <TableCell align="center">
                      <IconButton color="error" onClick={() => handleDeleteDept(dept._id)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* --- TAB 2: SUBJECTS --- */}
      {activeTab === 1 && (
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" fontWeight={700}>Subjects</Typography>
            <Button variant="contained" startIcon={<Add />} onClick={handleOpenSub}>Add Subject</Button>
          </Box>
          <TableContainer component={Paper} sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}>
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Code</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Subject Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Semester</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Credits</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {subjects.map((sub) => (
                  <TableRow key={sub._id} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{sub.code}</TableCell>
                    <TableCell>{sub.name}</TableCell>
                    <TableCell>{sub.semester}</TableCell>
                    <TableCell>{sub.department?.name}</TableCell>
                    <TableCell>{sub.credits}</TableCell>
                    <TableCell align="center">
                      <IconButton color="error" onClick={() => handleDeleteSub(sub._id)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* --- TAB 3: USERS --- */}
      {activeTab === 2 && (
        <Box>
          <Typography variant="h6" fontWeight={700} mb={2}>User Access Rights</Typography>
          <TableContainer component={Paper} sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}>
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Designation</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>System Role</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((usr) => (
                  <TableRow key={usr._id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{usr.name}</TableCell>
                    <TableCell>{usr.email}</TableCell>
                    <TableCell>{usr.designation || 'N/A'}</TableCell>
                    <TableCell>{usr.department?.name || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        label={usr.role}
                        color={usr.role === 'admin' ? 'primary' : usr.role === 'hod' ? 'warning' : usr.role === 'examcell' ? 'secondary' : 'default'}
                        size="small"
                        sx={{ fontWeight: 600, textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" justifyContent="center">
                        <IconButton color="primary" onClick={() => handleOpenUserEdit(usr)}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton color="error" onClick={() => handleDeleteUser(usr._id)} disabled={usr.email === 'admin@qbms.com'}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* --- DEPT ADD DIALOG --- */}
      <Dialog open={openDeptDialog} onClose={() => setOpenDeptDialog(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleDeptSubmit}>
          <DialogTitle sx={{ fontWeight: 700 }}>Create Department</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              <TextField label="Department Name" required fullWidth value={deptName} onChange={(e) => setDeptName(e.target.value)} />
              <TextField label="Department Code (uppercase)" required fullWidth value={deptCode} onChange={(e) => setDeptCode(e.target.value)} placeholder="e.g. CSE" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDeptDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Create</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* --- SUB ADD DIALOG --- */}
      <Dialog open={openSubDialog} onClose={() => setOpenSubDialog(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleSubSubmit}>
          <DialogTitle sx={{ fontWeight: 700 }}>Create Course Subject</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              <TextField label="Subject Name" required fullWidth value={subName} onChange={(e) => setSubName(e.target.value)} />
              <TextField label="Subject Code" required fullWidth value={subCode} onChange={(e) => setSubCode(e.target.value)} placeholder="e.g. CSE301" />
              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary">Semester</Typography>
                <Select size="small" fullWidth value={subSem} onChange={(e) => setSubSem(e.target.value)}>
                  <MenuItem value="Semester 1">Semester 1</MenuItem>
                  <MenuItem value="Semester 2">Semester 2</MenuItem>
                  <MenuItem value="Semester 3">Semester 3</MenuItem>
                  <MenuItem value="Semester 4">Semester 4</MenuItem>
                  <MenuItem value="Semester 5">Semester 5</MenuItem>
                  <MenuItem value="Semester 6">Semester 6</MenuItem>
                </Select>
              </Box>
              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary">Department Mapping</Typography>
                <Select size="small" fullWidth value={subDeptId} onChange={(e) => setSubDeptId(e.target.value)}>
                  {departments.map(d => <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>)}
                </Select>
              </Box>
              <TextField label="Credits" required type="number" fullWidth value={subCredits} onChange={(e) => setSubCredits(e.target.value)} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenSubDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Create</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* --- USER EDIT DIALOG --- */}
      <Dialog open={openUserDialog} onClose={() => setOpenUserDialog(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleUserSubmit}>
          <DialogTitle sx={{ fontWeight: 700 }}>Adjust User Permissions</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              <Typography variant="subtitle2" fontWeight={600}>Configuring access for {selectedUser?.name}</Typography>
              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary">System Role</Typography>
                <Select size="small" fullWidth value={userRole} onChange={(e) => setUserRole(e.target.value)}>
                  <MenuItem value="faculty">Faculty (Draft only)</MenuItem>
                  <MenuItem value="hod">HOD / Moderator (Review & Approve)</MenuItem>
                  <MenuItem value="examcell">Exam Cell (Generate Papers)</MenuItem>
                  <MenuItem value="admin">System Administrator</MenuItem>
                </Select>
              </Box>
              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary">Department</Typography>
                <Select size="small" fullWidth value={userDeptId} onChange={(e) => setUserDeptId(e.target.value)}>
                  <MenuItem value="">None / Floating</MenuItem>
                  {departments.map(d => <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>)}
                </Select>
              </Box>
              <TextField label="Designation" fullWidth value={userDesignation} onChange={(e) => setUserDesignation(e.target.value)} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenUserDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Save Configurations</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

const Stack = ({ children, spacing, pt }) => (
  <Box display="flex" flexDirection="column" gap={spacing ? spacing * 8 : 8} sx={{ pt }}>
    {children}
  </Box>
);

export default SettingsAdmin;
