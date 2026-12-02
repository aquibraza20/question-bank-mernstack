import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
  CircularProgress
} from '@mui/material';
import { Add, Search, Delete } from '@mui/icons-material';

const Topics = () => {
  const [topics, setTopics] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  // Dialog / Create Form
  const [openDialog, setOpenDialog] = useState(false);
  const [name, setName] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const topRes = await api.get('/admin/topics');
      setTopics(topRes.data);

      const subRes = await api.get('/admin/subjects');
      setSubjects(subRes.data);
    } catch (err) {
      console.error(err);
      setError('Error loading topics and subjects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenDialog = () => {
    setName('');
    setSelectedSubjectId(subjects[0]?._id || '');
    setOpenDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !selectedSubjectId) return;

    setSubmitting(true);
    setError('');
    try {
      await api.post('/admin/topics', { name, subject: selectedSubjectId });
      setOpenDialog(false);
      loadData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error creating topic');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this topic?')) {
      try {
        await api.delete(`/admin/topics/${id}`);
        loadData();
      } catch (err) {
        console.error(err);
        setError('Error deleting topic.');
      }
    }
  };

  const filteredTopics = topics.filter((t) => {
    const matchSubject = subjectFilter ? t.subject?._id === subjectFilter : true;
    const matchSearch = searchQuery
      ? t.name.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchSubject && matchSearch;
  });

  return (
    <Box className="fade-in">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3.5}>
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Topic Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Define learning topics and syllabus chapters under academic subjects to categorize questions.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpenDialog}>
          Add Topic
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Filter bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6}>
              <TextField
                placeholder="Search topics by name..."
                size="small"
                fullWidth
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <Search fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Select
                size="small"
                fullWidth
                displayEmpty
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
              >
                <MenuItem value="">All Subjects</MenuItem>
                {subjects.map((sub) => (
                  <MenuItem key={sub._id} value={sub._id}>
                    {sub.name} ({sub.code})
                  </MenuItem>
                ))}
              </Select>
            </Grid>
            <Grid item xs={12} sm={2}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => {
                  setSearchQuery('');
                  setSubjectFilter('');
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Topic Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Subject Code</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Subject Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTopics.length > 0 ? (
                filteredTopics.map((t) => (
                  <TableRow key={t._id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{t.name}</TableCell>
                    <TableCell>{t.subject?.code}</TableCell>
                    <TableCell>{t.subject?.name}</TableCell>
                    <TableCell>{t.subject?.department?.name || 'N/A'}</TableCell>
                    <TableCell align="center">
                      <IconButton size="small" color="error" onClick={() => handleDelete(t._id)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    No topics found. Add a topic above.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* --- ADD TOPIC DIALOG --- */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle sx={{ fontWeight: 700 }}>Add Learning Topic</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              <TextField
                label="Topic Name"
                fullWidth
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. React Virtual DOM"
              />
              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  Parent Subject
                </Typography>
                <Select
                  size="small"
                  fullWidth
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                >
                  {subjects.map((sub) => (
                    <MenuItem key={sub._id} value={sub._id}>
                      {sub.name} ({sub.code})
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Topic'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

// Internal stack helper
const Stack = ({ children, spacing }) => (
  <Box display="flex" flexDirection="column" gap={spacing ? spacing * 8 : 8}>
    {children}
  </Box>
);

export default Topics;
