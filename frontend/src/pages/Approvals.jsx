import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tabs,
  Tab
} from '@mui/material';
import { Check, Close, RateReview, RateReviewOutlined, Info } from '@mui/icons-material';

const DIFFICULTY_COLORS = {
  easy: '#10b981',
  medium: '#f59e0b',
  hard: '#ef4444'
};

const Approvals = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0); // 0: Pending, 1: Approved, 2: Rejected

  // Moderation Dialog State
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadPendingQuestions = async () => {
    try {
      setLoading(true);
      setError('');
      // Fetch all questions, then filter by active tab status
      const res = await api.get('/questions');
      setQuestions(res.data);
    } catch (err) {
      console.error(err);
      setError('Error loading approvals queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingQuestions();
  }, []);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getStatusFromTab = () => {
    if (activeTab === 0) return 'pending';
    if (activeTab === 1) return 'approved';
    return 'rejected';
  };

  const filteredQuestions = questions.filter((q) => q.status === getStatusFromTab());

  const handleApprove = async (id) => {
    if (window.confirm('Are you sure you want to approve this question?')) {
      try {
        await api.post(`/questions/${id}/moderate`, { status: 'approved' });
        loadPendingQuestions();
      } catch (err) {
        console.error(err);
        setError('Error approving question.');
      }
    }
  };

  const handleOpenReject = (id) => {
    setSelectedQuestionId(id);
    setFeedback('');
    setOpenRejectDialog(true);
  };

  const handleRejectSubmit = async () => {
    if (!feedback.trim()) {
      alert('Please enter rejection feedback/comments.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/questions/${selectedQuestionId}/moderate`, {
        status: 'rejected',
        feedback
      });
      setOpenRejectDialog(false);
      loadPendingQuestions();
    } catch (err) {
      console.error(err);
      setError('Error rejecting question.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box className="fade-in">
      <Box mb={3.5}>
        <Typography variant="h4" fontWeight={800}>
          Moderation Panel
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Review and approve question submissions from the faculty to maintain academic quality standards.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
          sx={{ borderBottom: '1px solid #e2e8f0' }}
        >
          <Tab label={`Pending Review (${questions.filter(q => q.status === 'pending').length})`} />
          <Tab label={`Approved (${questions.filter(q => q.status === 'approved').length})`} />
          <Tab label={`Rejected (${questions.filter(q => q.status === 'rejected').length})`} />
        </Tabs>
      </Card>

      {/* Questions list */}
      {loading ? (
        <Box display="flex" justifyContent="center" py={10}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Question Title</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Topic</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Marks</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Difficulty</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Created By</TableCell>
                {activeTab === 2 && <TableCell sx={{ fontWeight: 700 }}>Rejection Feedback</TableCell>}
                {activeTab === 0 && <TableCell sx={{ fontWeight: 700 }} align="center">Moderation Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredQuestions.length > 0 ? (
                filteredQuestions.map((q) => (
                  <TableRow key={q._id} hover>
                    <TableCell sx={{ fontWeight: 600, maxInlineSize: 260 }}>{q.title}</TableCell>
                    <TableCell>{q.subject?.code}</TableCell>
                    <TableCell>{q.topic?.name || 'N/A'}</TableCell>
                    <TableCell sx={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}>{q.type}</TableCell>
                    <TableCell>{q.marks}</TableCell>
                    <TableCell sx={{ textTransform: 'capitalize', fontWeight: 600, color: DIFFICULTY_COLORS[q.difficulty] }}>
                      {q.difficulty}
                    </TableCell>
                    <TableCell>{q.createdBy?.name || 'N/A'}</TableCell>
                    {activeTab === 2 && (
                      <TableCell sx={{ color: 'error.main', fontStyle: 'italic', fontSize: '0.85rem' }}>
                        {q.feedback || 'No comments'}
                      </TableCell>
                    )}
                    {activeTab === 0 && (
                      <TableCell align="center">
                        <Box display="flex" gap={1} justifyContent="center">
                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            startIcon={<Check />}
                            onClick={() => handleApprove(q._id)}
                            sx={{ py: 0.5, px: 1.5, fontSize: '0.75rem' }}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="contained"
                            color="error"
                            size="small"
                            startIcon={<Close />}
                            onClick={() => handleOpenReject(q._id)}
                            sx={{ py: 0.5, px: 1.5, fontSize: '0.75rem' }}
                          >
                            Reject
                          </Button>
                        </Box>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={activeTab === 2 ? 9 : 8} align="center" sx={{ py: 6 }}>
                    No items in this queue.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* --- REJECTION FEEDBACK DIALOG --- */}
      <Dialog open={openRejectDialog} onClose={() => setOpenRejectDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Provide Rejection Feedback</DialogTitle>
        <DialogContent dividers>
          <Box pt={1}>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Enter comments or correction requests below. This feedback will be visible to the authoring faculty member.
            </Typography>
            <TextField
              label="Rejection Comments"
              multiline
              rows={3}
              fullWidth
              required
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="e.g. Please clarify equation terms, or fix MCQ options grammar."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRejectDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleRejectSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Reject Submission'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Approvals;
