import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Box,
  Card,
  CardContent,
  Typography,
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
  Chip,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  History as HistoryIcon,
  Search,
  FilterList,
  CheckCircle,
  Cancel,
  Info
} from '@mui/icons-material';

const DIFFICULTY_COLORS = {
  easy: '#10b981',
  medium: '#f59e0b',
  hard: '#ef4444'
};

const STATUS_COLORS = {
  approved: 'success',
  pending: 'warning',
  rejected: 'error'
};

const QuestionBank = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters State
  const [subjectFilter, setSubjectFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Dialog / Form State
  const [openForm, setOpenForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [marks, setMarks] = useState(5);
  const [difficulty, setDifficulty] = useState('medium');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [bloomTaxonomy, setBloomTaxonomy] = useState('understand');
  const [type, setType] = useState('short');
  const [options, setOptions] = useState(['', '', '', '']); // MCQ options
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [explanation, setExplanation] = useState('');

  // History Dialog State
  const [openHistory, setOpenHistory] = useState(false);
  const [selectedQuestionHistory, setSelectedQuestionHistory] = useState([]);

  // Load Initial Data
  const loadData = async () => {
    try {
      setLoading(true);
      const qRes = await api.get('/questions');
      setQuestions(qRes.data);

      const subRes = await api.get('/admin/subjects');
      setSubjects(subRes.data);

      const topRes = await api.get('/admin/topics');
      setTopics(topRes.data);
    } catch (err) {
      console.error(err);
      setError('Error loading Question Bank.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter topics based on selected subject in Form
  const filteredFormTopics = topics.filter((t) => t.subject?._id === selectedSubjectId);

  // Apply filters on front-end (or call api with query params, let's do front-end for speed and responsiveness!)
  const filteredQuestions = questions.filter((q) => {
    const matchSubject = subjectFilter ? q.subject?._id === subjectFilter : true;
    const matchDifficulty = difficultyFilter ? q.difficulty === difficultyFilter : true;
    const matchType = typeFilter ? q.type === typeFilter : true;
    const matchSearch = searchQuery
      ? q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.explanation?.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchSubject && matchDifficulty && matchType && matchSearch;
  });

  const handleOpenCreate = () => {
    setIsEditing(false);
    setSelectedQuestionId(null);
    setTitle('');
    setDescription('');
    setMarks(5);
    setDifficulty('medium');
    setSelectedSubjectId(subjects[0]?._id || '');
    setSelectedTopicId(topics.filter(t => t.subject?._id === subjects[0]?._id)[0]?._id || '');
    setBloomTaxonomy('understand');
    setType('short');
    setOptions(['', '', '', '']);
    setCorrectAnswer('');
    setExplanation('');
    setOpenForm(true);
  };

  const handleOpenEdit = (q) => {
    setIsEditing(true);
    setSelectedQuestionId(q._id);
    setTitle(q.title);
    setDescription(q.description || '');
    setMarks(q.marks);
    setDifficulty(q.difficulty);
    setSelectedSubjectId(q.subject?._id || '');
    setSelectedTopicId(q.topic?._id || '');
    setBloomTaxonomy(q.bloomTaxonomy);
    setType(q.type);
    setOptions(q.options && q.options.length > 0 ? [...q.options] : ['', '', '', '']);
    setCorrectAnswer(q.correctAnswer || '');
    setExplanation(q.explanation || '');
    setOpenForm(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      title,
      description,
      marks: parseInt(marks),
      difficulty,
      topic: selectedTopicId,
      subject: selectedSubjectId,
      bloomTaxonomy,
      type,
      options: type === 'mcq' ? options : [],
      correctAnswer,
      explanation
    };

    try {
      if (isEditing) {
        await api.put(`/questions/${selectedQuestionId}`, payload);
      } else {
        await api.post('/questions', payload);
      }
      setOpenForm(false);
      loadData(); // Reload table
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error saving question');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await api.delete(`/questions/${id}`);
        loadData();
      } catch (err) {
        console.error(err);
        setError('Error deleting question');
      }
    }
  };

  const handleViewHistory = (q) => {
    setSelectedQuestionHistory(q.versions || []);
    setOpenHistory(true);
  };

  return (
    <Box className="fade-in">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3.5}>
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Question Bank
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your centralized exam repository. Create, edit, and review academic questions.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpenCreate}>
          Create Question
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Filter Card */}
      <Card sx={{ mb: 3.5 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={3.5}>
              <TextField
                placeholder="Search question titles..."
                size="small"
                fullWidth
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <Search fontSize="small" color="action" sx={{ mr: 1 }} />
                }}
              />
            </Grid>

            <Grid item xs={12} sm={2.5}>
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
                    {sub.name}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            <Grid item xs={12} sm={2}>
              <Select
                size="small"
                fullWidth
                displayEmpty
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
              >
                <MenuItem value="">All Difficulties</MenuItem>
                <MenuItem value="easy">Easy</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="hard">Hard</MenuItem>
              </Select>
            </Grid>

            <Grid item xs={12} sm={2}>
              <Select
                size="small"
                fullWidth
                displayEmpty
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="mcq">MCQ</MenuItem>
                <MenuItem value="true_false">True/False</MenuItem>
                <MenuItem value="short">Short Answer</MenuItem>
                <MenuItem value="long">Long Answer</MenuItem>
                <MenuItem value="case_study">Case Study</MenuItem>
                <MenuItem value="programming">Programming</MenuItem>
              </Select>
            </Grid>

            <Grid item xs={12} sm={2} textAlign="right">
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => {
                  setSubjectFilter('');
                  setDifficultyFilter('');
                  setTypeFilter('');
                  setSearchQuery('');
                }}
                fullWidth
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Questions List */}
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
                <TableCell sx={{ fontWeight: 700 }}>Bloom's</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredQuestions.length > 0 ? (
                filteredQuestions.map((q) => (
                  <TableRow key={q._id} hover>
                    <TableCell sx={{ fontWeight: 500, maxInlineSize: 320 }}>
                      {q.title}
                      {q.feedback && q.status === 'rejected' && (
                        <Tooltip title={`Rejection feedback: ${q.feedback}`}>
                          <IconButton size="small" color="error">
                            <Info fontSize="inherit" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                    <TableCell>{q.subject?.code}</TableCell>
                    <TableCell>{q.topic?.name || 'N/A'}</TableCell>
                    <TableCell sx={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}>{q.type}</TableCell>
                    <TableCell>{q.marks}</TableCell>
                    <TableCell sx={{ textTransform: 'capitalize', fontWeight: 600, color: DIFFICULTY_COLORS[q.difficulty] }}>
                      {q.difficulty}
                    </TableCell>
                    <TableCell sx={{ textTransform: 'capitalize' }}>{q.bloomTaxonomy}</TableCell>
                    <TableCell>
                      <Chip
                        label={q.status}
                        size="small"
                        color={STATUS_COLORS[q.status]}
                        sx={{ fontWeight: 600, fontSize: '0.75rem', textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <IconButton size="small" color="primary" onClick={() => handleOpenEdit(q)}>
                          <Edit fontSize="small" />
                        </IconButton>
                        {q.versions && q.versions.length > 0 && (
                          <IconButton size="small" color="info" onClick={() => handleViewHistory(q)}>
                            <HistoryIcon fontSize="small" />
                          </IconButton>
                        )}
                        <IconButton size="small" color="error" onClick={() => handleDelete(q._id)}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    No matching questions found in the bank.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* --- ADD / EDIT QUESTION DIALOG --- */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleFormSubmit}>
          <DialogTitle sx={{ fontWeight: 700 }}>
            {isEditing ? 'Modify Question Details' : 'Create New Question'}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={3} pt={1}>
              <TextField
                label="Question Title (Question Statement)"
                fullWidth
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <TextField
                label="Detailed Description / Programming Prompt (Optional)"
                fullWidth
                multiline
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary">Subject</Typography>
                  <Select
                    size="small"
                    fullWidth
                    value={selectedSubjectId}
                    onChange={(e) => {
                      setSelectedSubjectId(e.target.value);
                      // Set default topic for that subject
                      const related = topics.filter(t => t.subject?._id === e.target.value);
                      if (related.length > 0) setSelectedTopicId(related[0]._id);
                    }}
                  >
                    {subjects.map((sub) => (
                      <MenuItem key={sub._id} value={sub._id}>{sub.name}</MenuItem>
                    ))}
                  </Select>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary">Topic</Typography>
                  <Select
                    size="small"
                    fullWidth
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    disabled={!selectedSubjectId}
                  >
                    {filteredFormTopics.map((top) => (
                      <MenuItem key={top._id} value={top._id}>{top.name}</MenuItem>
                    ))}
                  </Select>
                </Grid>
              </Grid>

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary">Question Type</Typography>
                  <Select size="small" fullWidth value={type} onChange={(e) => setType(e.target.value)}>
                    <MenuItem value="mcq">MCQ</MenuItem>
                    <MenuItem value="true_false">True/False</MenuItem>
                    <MenuItem value="short">Short Answer</MenuItem>
                    <MenuItem value="long">Long Answer</MenuItem>
                    <MenuItem value="case_study">Case Study</MenuItem>
                    <MenuItem value="programming">Programming</MenuItem>
                  </Select>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary">Difficulty</Typography>
                  <Select size="small" fullWidth value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                    <MenuItem value="easy">Easy</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="hard">Hard</MenuItem>
                  </Select>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary">Bloom's Taxonomy</Typography>
                  <Select size="small" fullWidth value={bloomTaxonomy} onChange={(e) => setBloomTaxonomy(e.target.value)}>
                    <MenuItem value="remember">Remember</MenuItem>
                    <MenuItem value="understand">Understand</MenuItem>
                    <MenuItem value="apply">Apply</MenuItem>
                    <MenuItem value="analyze">Analyze</MenuItem>
                    <MenuItem value="evaluate">Evaluate</MenuItem>
                    <MenuItem value="create">Create</MenuItem>
                  </Select>
                </Grid>
              </Grid>

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Marks Allocation"
                    type="number"
                    size="small"
                    fullWidth
                    required
                    value={marks}
                    onChange={(e) => setMarks(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={8}>
                  <TextField
                    label="Correct Answer Key"
                    size="small"
                    fullWidth
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    helperText={type === 'mcq' ? 'Specify option label, e.g. "useState"' : ''}
                  />
                </Grid>
              </Grid>

              {/* MCQ Options inputs if type is MCQ */}
              {type === 'mcq' && (
                <Box border="1px dashed #cbd5e1" p={2} borderRadius={2}>
                  <Typography variant="subtitle2" fontWeight={700} mb={1.5}>MCQ Options</Typography>
                  <Grid container spacing={2}>
                    {options.map((opt, oIdx) => (
                      <Grid item xs={6} key={oIdx}>
                        <TextField
                          label={`Option ${String.fromCharCode(65 + oIdx)}`}
                          size="small"
                          fullWidth
                          required
                          value={opt}
                          onChange={(e) => {
                            const newOpts = [...options];
                            newOpts[oIdx] = e.target.value;
                            setOptions(newOpts);
                          }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              <TextField
                label="Detailed Explanation / Solution steps"
                fullWidth
                multiline
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setOpenForm(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {isEditing ? 'Apply Changes' : 'Submit for HOD Approval'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* --- REVISION HISTORY MODAL --- */}
      <Dialog open={openHistory} onClose={() => setOpenHistory(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Version Control History</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} pt={1}>
            {selectedQuestionHistory.length > 0 ? (
              selectedQuestionHistory.map((rev, idx) => (
                <Box key={idx} p={1.8} border="1px solid #e2e8f0" borderRadius={2} bgcolor="#fafafa">
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="subtitle2" color="primary" fontWeight={700}>
                      Version {idx + 1}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(rev.updatedAt).toLocaleString()}
                    </Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600} mb={0.5}>
                    Title: {rev.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Type: {rev.type.toUpperCase()} • Marks: {rev.marks} • Difficulty: {rev.difficulty}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary" align="center" py={2}>
                No prior edits found. This is the original version.
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenHistory(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Stack utility replacement helper
const Stack = ({ children, spacing, direction = 'column', pt, borderTop, borderBottom, px, pb, py, sx, ...rest }) => (
  <Box
    display="flex"
    flexDirection={direction}
    gap={spacing ? spacing * 8 : 8}
    sx={{ pt, px, pb, py, borderTop, borderBottom, ...sx }}
    {...rest}
  >
    {children}
  </Box>
);

export default QuestionBank;
