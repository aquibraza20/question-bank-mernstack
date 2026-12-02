import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Select,
  MenuItem,
  TextField,
  LinearProgress,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Stack,
  Divider
} from '@mui/material';
import {
  Description,
  HelpOutline,
  CheckCircle,
  HourglassEmpty,
  FolderCopy,
  Book,
  FileDownload,
  Visibility,
  AddCircleOutline,
  PlayArrow,
  Check,
  TrendingUp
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

const BLOOM_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'];

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Paper Generation Form State
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [examType, setExamType] = useState('End Semester Exam');
  const [totalMarks, setTotalMarks] = useState(100);
  const [duration, setDuration] = useState(180);
  const [numSets, setNumSets] = useState(4);
  const [generating, setGenerating] = useState(false);
  const [generatedPaper, setGeneratedPaper] = useState(null);
  const [selectedSetIdx, setSelectedSetIdx] = useState(0);

  // Section configs (default distribution matching the mockup)
  const [sections, setSections] = useState([
    { sectionName: 'Section A', questionType: 'mcq', count: 10, marksPerQuestion: 2, difficultyMix: 'Easy 60%' },
    { sectionName: 'Section B', questionType: 'short', count: 5, marksPerQuestion: 5, difficultyMix: 'Medium 60%' },
    { sectionName: 'Section C', questionType: 'long', count: 2, marksPerQuestion: 15, difficultyMix: 'Hard 60%' },
    { sectionName: 'Section D', questionType: 'case_study', count: 1, marksPerQuestion: 20, difficultyMix: 'Mixed' }
  ]);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/analytics/dashboard');
      setStats(res.data);
      
      const subRes = await api.get('/admin/subjects');
      setSubjects(subRes.data);
      if (subRes.data.length > 0) {
        setSelectedSubject(subRes.data[0]._id);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleGeneratePaper = async () => {
    if (!selectedSubject) {
      setError('Please select a subject');
      return;
    }
    setGenerating(true);
    setError('');
    setGeneratedPaper(null);

    try {
      const res = await api.post('/papers/generate', {
        subjectId: selectedSubject,
        examType,
        totalMarks: parseInt(totalMarks),
        duration: parseInt(duration),
        sections,
        numSets
      });
      setGeneratedPaper(res.data);
      setSelectedSetIdx(0);
      // Refresh statistics to reflect the new paper
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error generating question paper');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = (paperId, setIdx, isAnswerKey = false) => {
    const token = localStorage.getItem('token');
    const url = `http://localhost:5000/api/papers/${paperId}/download/${setIdx}${isAnswerKey ? '?key=true' : ''}`;
    
    // Trigger download with auth header using window open or simple link fetch since we pass token
    // For standard downloads we can make a direct window open or fetch with Bearer token.
    // To download easily with authorization, we can fetch it as a blob and save, or use query param for security bypass if required.
    // Let's implement dynamic download via fetch:
    fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((res) => res.blob())
      .then((blob) => {
        const fileURL = window.URL.createObjectURL(blob);
        let alink = document.createElement('a');
        alink.href = fileURL;
        alink.download = `${stats?.recentPapers?.find(p => p._id === paperId)?.subject?.code || 'paper'}_Set_${String.fromCharCode(65 + setIdx)}${isAnswerKey ? '_Key' : ''}.pdf`;
        alink.click();
      });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" flexGrow={1}>
        <CircularProgress size={70} />
      </Box>
    );
  }

  // Prep Recharts data
  const diffData = stats ? [
    { name: 'Easy', value: stats.difficultyDistribution.easy, color: DIFFICULTY_COLORS.easy },
    { name: 'Medium', value: stats.difficultyDistribution.medium, color: DIFFICULTY_COLORS.medium },
    { name: 'Hard', value: stats.difficultyDistribution.hard, color: DIFFICULTY_COLORS.hard }
  ].filter(d => d.value > 0) : [];

  const typeData = stats ? Object.entries(stats.typeDistribution).map(([key, val]) => ({
    name: key.toUpperCase(),
    value: val
  })) : [];

  const bloomData = stats ? [
    { name: 'Remember', count: stats.bloomDistribution.remember },
    { name: 'Understand', count: stats.bloomDistribution.understand },
    { name: 'Apply', count: stats.bloomDistribution.apply },
    { name: 'Analyze', count: stats.bloomDistribution.analyze },
    { name: 'Evaluate', count: stats.bloomDistribution.evaluate },
    { name: 'Create', count: stats.bloomDistribution.create }
  ] : [];

  return (
    <Box className="fade-in">
      {/* Title */}
      <Box mb={3} display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome back, {user?.name}. Here is the overview of the question bank.
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/questions/add"
          variant="contained"
          startIcon={<AddCircleOutline />}
          sx={{ display: ['none', 'flex'] }}
        >
          Add Question
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* 1. Metrics Cards */}
      <Grid container spacing={2.5} mb={3.5}>
        <Grid item xs={12} sm={6} md={2.4}>
          <MetricCard
            title="Total Questions"
            value={stats?.counters?.totalQuestions || 0}
            subtitle="+10% this month"
            icon={<HelpOutline />}
            color="#6366f1"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <MetricCard
            title="Approved Questions"
            value={stats?.counters?.approvedQuestions || 0}
            subtitle={`${stats?.counters?.approvalRate || 0}% Approved`}
            icon={<CheckCircle />}
            color="#10b981"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <MetricCard
            title="Pending Approvals"
            value={stats?.approvalWorkflow?.pendingApprovals || 0}
            subtitle="HOD Moderation"
            icon={<HourglassEmpty />}
            color="#f59e0b"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <MetricCard
            title="Question Papers"
            value={stats?.counters?.totalPapers || 0}
            subtitle="+22% this month"
            icon={<FolderCopy />}
            color="#ec4899"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <MetricCard
            title="Subjects"
            value={stats?.counters?.totalSubjects || 0}
            subtitle="Across all departments"
            icon={<Book />}
            color="#3b82f6"
          />
        </Grid>
      </Grid>

      {/* Main Core Layout Grid */}
      <Grid container spacing={3.5}>
        {/* Left/Center Panel - Charts & Tables */}
        <Grid item xs={12} lg={8.5}>
          <Stack spacing={3.5}>
            {/* Recent Questions */}
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6" fontWeight={700}>
                    Recent Questions
                  </Typography>
                  <Button variant="text" size="small" onClick={() => navigate('/questions')}>
                    View all
                  </Button>
                </Box>
                <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0', borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Question</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Subject</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Marks</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Difficulty</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {stats?.recentQuestions?.map((q) => (
                        <TableRow key={q._id} hover>
                          <TableCell sx={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {q.title}
                          </TableCell>
                          <TableCell>{q.subject?.code || 'N/A'}</TableCell>
                          <TableCell sx={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}>
                            {q.type}
                          </TableCell>
                          <TableCell>{q.marks}</TableCell>
                          <TableCell sx={{ textTransform: 'capitalize', fontWeight: 600, color: DIFFICULTY_COLORS[q.difficulty] }}>
                            {q.difficulty}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={q.status}
                              size="small"
                              color={STATUS_COLORS[q.status]}
                              sx={{ fontWeight: 600, fontSize: '0.7rem', textTransform: 'capitalize', height: 20 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>

            {/* Charts Row */}
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Card sx={{ height: 260 }}>
                  <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      Questions by Difficulty
                    </Typography>
                    {diffData.length > 0 ? (
                      <Box flexGrow={1} height={160}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={diffData}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={65}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {diffData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary" align="center" my={5}>No Data</Typography>
                    )}
                    <Box display="flex" justifyContent="space-around" mt={-1}>
                      {diffData.map((d) => (
                        <Box key={d.name} textAlign="center">
                          <Typography variant="caption" sx={{ color: d.color, fontWeight: 700 }}>
                            ● {d.name}
                          </Typography>
                          <Typography variant="body2" fontWeight={600}>{d.value}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Card sx={{ height: 260 }}>
                  <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      Questions by Type
                    </Typography>
                    {typeData.length > 0 ? (
                      <Box flexGrow={1} height={160}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={typeData}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={65}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {typeData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={BLOOM_COLORS[index % BLOOM_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary" align="center" my={5}>No Data</Typography>
                    )}
                    <Box display="flex" justifyContent="center" flexWrap="wrap" gap={1}>
                      {typeData.slice(0, 3).map((d, index) => (
                        <Typography key={d.name} variant="caption" sx={{ color: BLOOM_COLORS[index % BLOOM_COLORS.length], fontWeight: 600 }}>
                          ● {d.name} ({d.value})
                        </Typography>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Card sx={{ height: 260 }}>
                  <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      Top Subjects
                    </Typography>
                    <Stack spacing={1.5} mt={1} sx={{ overflowY: 'auto', flexGrow: 1 }}>
                      {stats?.topSubjects?.map((sub, idx) => (
                        <Box key={idx}>
                          <Box display="flex" justifyContent="space-between" mb={0.3}>
                            <Typography variant="caption" fontWeight={600} noWrap sx={{ maxWidth: 150 }}>
                              {sub.subjectName}
                            </Typography>
                            <Typography variant="caption" fontWeight={700} color="text.secondary">
                              {sub.count} Questions
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={stats?.counters?.totalQuestions > 0 ? (sub.count / stats.counters.totalQuestions) * 100 : 0}
                            sx={{ height: 6, borderRadius: 3, bgcolor: '#e2e8f0' }}
                          />
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Approval Workflow & Bloom's Taxonomy Charts Row */}
            <Grid container spacing={3}>
              {/* Approval Workflow */}
              <Grid item xs={12} md={6}>
                <Card sx={{ height: 320 }}>
                  <CardContent>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      Approval Workflow
                    </Typography>
                    
                    {/* Visual workflow step dots */}
                    <Box display="flex" justifyContent="space-between" alignItems="center" mt={3.5} mb={4} px={2}>
                      <WorkflowStep label="Faculty Adds" description="Question Drafted" done />
                      <ArrowConnector done />
                      <WorkflowStep label="Pending Review" description="Moderation Queue" active />
                      <ArrowConnector />
                      <WorkflowStep label="HOD Approval" description="Approved & Set" />
                    </Box>

                    <Divider sx={{ mb: 2 }} />

                    {/* Stats counters */}
                    <Grid container spacing={2}>
                      <Grid item xs={4} textAlign="center">
                        <Typography variant="h5" fontWeight={700} color="warning.main">
                          {stats?.approvalWorkflow?.pendingApprovals || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Pending Review</Typography>
                      </Grid>
                      <Grid item xs={4} textAlign="center">
                        <Typography variant="h5" fontWeight={700} color="success.main">
                          {stats?.approvalWorkflow?.approvedToday || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Approved Today</Typography>
                      </Grid>
                      <Grid item xs={4} textAlign="center">
                        <Typography variant="h5" fontWeight={700} color="error.main">
                          {stats?.approvalWorkflow?.rejectedToday || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Rejected Today</Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Bloom's Taxonomy Chart */}
              <Grid item xs={12} md={6}>
                <Card sx={{ height: 320 }}>
                  <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      Bloom's Taxonomy Distribution
                    </Typography>
                    {bloomData.length > 0 ? (
                      <Box flexGrow={1} height={200} mt={1}>
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsBarChart data={bloomData} margin={{ bottom: 20 }}>
                            <XAxis
                              dataKey="name"
                              tick={{ fill: '#64748b', fontSize: 9 }}
                              interval={0}
                              tickLine={false}
                            />
                            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
                            <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                              {bloomData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={BLOOM_COLORS[index % BLOOM_COLORS.length]} />
                              ))}
                            </Bar>
                          </RechartsBarChart>
                        </ResponsiveContainer>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary" align="center" my={5}>No Data</Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Recent Question Papers */}
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  Recent Question Papers
                </Typography>
                <Stack spacing={2}>
                  {stats?.recentPapers?.length > 0 ? (
                    stats.recentPapers.map((paper) => (
                      <Box
                        key={paper._id}
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        p={1.8}
                        border="1px solid #e2e8f0"
                        borderRadius={2.5}
                        className="pulse-hover smooth-transition"
                      >
                        <Box display="flex" alignItems="center" gap={2}>
                          <Box
                            sx={{
                              bgcolor: 'primary.light',
                              color: 'primary.main',
                              p: 1,
                              borderRadius: 2,
                              display: 'flex',
                              alignItems: 'center'
                            }}
                          >
                            <Description />
                          </Box>
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {paper.subject?.name} ({paper.subject?.code})
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {paper.examType} • {paper.duration} Min • {paper.generatedSets?.length} Sets • {new Date(paper.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Stack direction="row" spacing={1}>
                          {paper.generatedSets.map((set, sIdx) => (
                            <Button
                              key={sIdx}
                              variant="outlined"
                              size="small"
                              startIcon={<FileDownload />}
                              onClick={() => handleDownloadPDF(paper._id, sIdx)}
                              sx={{ fontSize: '0.75rem', px: 1, py: 0.5 }}
                            >
                              {set.setName}
                            </Button>
                          ))}
                        </Stack>
                      </Box>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary" align="center">
                      No question papers generated yet.
                    </Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Right Sidebar - Paper Generator and Live Preview */}
        <Grid item xs={12} lg={3.5}>
          <Stack spacing={3.5}>
            {/* Generate Question Paper card */}
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  Generate Question Paper
                </Typography>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      Select Subject
                    </Typography>
                    <Select
                      size="small"
                      fullWidth
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                    >
                      {subjects.map((s) => (
                        <MenuItem key={s._id} value={s._id}>
                          {s.name} ({s.code})
                        </MenuItem>
                      ))}
                    </Select>
                  </Box>

                  <Box>
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      Select Exam Type
                    </Typography>
                    <Select
                      size="small"
                      fullWidth
                      value={examType}
                      onChange={(e) => setExamType(e.target.value)}
                    >
                      <MenuItem value="End Semester Exam">End Semester Exam</MenuItem>
                      <MenuItem value="Mid-Term Exam">Mid-Term Exam</MenuItem>
                      <MenuItem value="Unit Test">Unit Test</MenuItem>
                      <MenuItem value="Mock Test">Mock Test</MenuItem>
                    </Select>
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary">
                        Total Marks
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={totalMarks}
                        onChange={(e) => setTotalMarks(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" fontWeight={700} color="text.secondary">
                        Duration (Min)
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                      />
                    </Grid>
                  </Grid>

                  <Box>
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      Number of Sets
                    </Typography>
                    <Select
                      size="small"
                      fullWidth
                      value={numSets}
                      onChange={(e) => setNumSets(parseInt(e.target.value))}
                    >
                      <MenuItem value={1}>1 Set</MenuItem>
                      <MenuItem value={2}>2 Sets</MenuItem>
                      <MenuItem value={3}>3 Sets</MenuItem>
                      <MenuItem value={4}>4 Sets</MenuItem>
                      <MenuItem value={5}>5 Sets</MenuItem>
                    </Select>
                  </Box>

                  {/* Section structure preview mapping the image */}
                  <Box>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" mb={1} display="block">
                      Question Distribution
                    </Typography>
                    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0', borderRadius: 1.5 }}>
                      <Table size="small">
                        <TableHead sx={{ bgcolor: '#f8fafc' }}>
                          <TableRow>
                            <TableCell sx={{ fontSize: 10, p: 0.5, fontWeight: 700 }}>Sec</TableCell>
                            <TableCell sx={{ fontSize: 10, p: 0.5, fontWeight: 700 }}>Type</TableCell>
                            <TableCell sx={{ fontSize: 10, p: 0.5, fontWeight: 700 }}>Qs</TableCell>
                            <TableCell sx={{ fontSize: 10, p: 0.5, fontWeight: 700 }}>Marks</TableCell>
                            <TableCell sx={{ fontSize: 10, p: 0.5, fontWeight: 700 }}>Mix</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {sections.map((sec, idx) => (
                            <TableRow key={idx}>
                              <TableCell sx={{ fontSize: 10, p: 0.5 }}>{sec.sectionName.split(' ')[1]}</TableCell>
                              <TableCell sx={{ fontSize: 10, p: 0.5, textTransform: 'uppercase' }}>{sec.questionType}</TableCell>
                              <TableCell sx={{ fontSize: 10, p: 0.5 }}>{sec.count}</TableCell>
                              <TableCell sx={{ fontSize: 10, p: 0.5 }}>{sec.marksPerQuestion}</TableCell>
                              <TableCell sx={{ fontSize: 10, p: 0.5 }}>{sec.difficultyMix.split(' ')[0]}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>

                  <Button
                    variant="contained"
                    onClick={handleGeneratePaper}
                    disabled={generating}
                    sx={{ py: 1, borderRadius: 2 }}
                    startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <TrendingUp />}
                  >
                    {generating ? 'Generating Sets...' : 'Generate Paper'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Live Sample Paper Preview Panel */}
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={1}>
                  Sample Generated Paper (Preview)
                </Typography>
                
                {generatedPaper ? (
                  <Box className="scale-in">
                    {/* Set Selection buttons */}
                    <Stack direction="row" spacing={1} mb={2}>
                      {generatedPaper.generatedSets.map((set, idx) => (
                        <Chip
                          key={idx}
                          label={set.setName}
                          color={selectedSetIdx === idx ? 'primary' : 'default'}
                          onClick={() => setSelectedSetIdx(idx)}
                          sx={{ height: 26, fontSize: '0.75rem', fontWeight: 600 }}
                        />
                      ))}
                    </Stack>

                    <Box
                      p={2}
                      border="1px solid #e2e8f0"
                      borderRadius={2}
                      bgcolor="#fafafa"
                      mb={2}
                      sx={{ maxHeight: 300, overflowY: 'auto' }}
                    >
                      <Typography variant="subtitle2" fontWeight={800} align="center" sx={{ textTransform: 'uppercase' }}>
                        {generatedPaper.subject?.name}
                      </Typography>
                      <Typography variant="caption" align="center" display="block" color="text.secondary" mb={1.5}>
                        {generatedPaper.subject?.code} — {generatedPaper.examType.toUpperCase()}
                      </Typography>

                      {/* Displaying selected questions of the chosen Set */}
                      {generatedPaper.generatedSets[selectedSetIdx]?.questions.slice(0, 3).map((q, qIdx) => (
                        <Box key={q._id} mb={1.5} borderBottom="1px dashed #e2e8f0" pb={1}>
                          <Typography variant="body2" fontSize="0.8rem" fontWeight={600}>
                            Q{qIdx + 1}. {q.title} ({q.marks} Marks)
                          </Typography>
                          {q.options && q.options.length > 0 && (
                            <Grid container spacing={0.5} mt={0.5}>
                              {q.options.map((opt, oIdx) => (
                                <Grid item xs={6} key={oIdx}>
                                  <Typography variant="caption" color="text.secondary">
                                    {String.fromCharCode(65 + oIdx)}. {opt}
                                  </Typography>
                                </Grid>
                              ))}
                            </Grid>
                          )}
                        </Box>
                      ))}
                      <Typography variant="caption" color="text.secondary" fontStyle="italic" align="center" display="block">
                        Showing first 3 sample questions...
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={2.5}>
                      <Button
                        variant="contained"
                        color="error"
                        fullWidth
                        startIcon={<FileDownload />}
                        onClick={() => handleDownloadPDF(generatedPaper._id, selectedSetIdx, false)}
                      >
                        Download PDF
                      </Button>
                      <Button
                        variant="outlined"
                        color="success"
                        fullWidth
                        startIcon={<FileDownload />}
                        onClick={() => handleDownloadPDF(generatedPaper._id, selectedSetIdx, true)}
                      >
                        Answer Key
                      </Button>
                    </Stack>
                  </Box>
                ) : (
                  <Box py={5} textAlign="center" border="1px dashed #cbd5e1" borderRadius={2} bgcolor="#fafafa">
                    <Description color="action" sx={{ fontSize: 40, mb: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      No preview active. Complete the generation form above to load paper sets here.
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

// Sub-components for Metrics Card
const MetricCard = ({ title, value, subtitle, icon, color }) => (
  <Card sx={{ borderLeft: `4px solid ${color}`, height: '100%' }} className="pulse-hover smooth-transition">
    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase' }}>
          {title}
        </Typography>
        <Box sx={{ color, opacity: 0.8, display: 'flex', alignItems: 'center' }}>{icon}</Box>
      </Box>
      <Typography variant="h5" fontWeight={800} sx={{ my: 0.5 }}>
        {(value ?? 0).toLocaleString()}
      </Typography>
      <Typography variant="caption" color="text.secondary" fontWeight={500} display="block">
        {subtitle}
      </Typography>
    </CardContent>
  </Card>
);

// Workflow step layout sub-components
const WorkflowStep = ({ label, description, done, active }) => (
  <Box display="flex" flexDirection="column" alignItems="center" textAlign="center">
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        bgcolor: done ? 'success.main' : active ? 'warning.main' : '#e2e8f0',
        color: done || active ? 'white' : 'text.secondary',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        boxShadow: active ? '0 0 10px rgba(245,158,11,0.4)' : 'none'
      }}
    >
      {done ? <Check fontSize="small" /> : '•'}
    </Box>
    <Typography variant="caption" fontWeight={700} mt={1} sx={{ fontSize: '0.7rem' }}>
      {label}
    </Typography>
    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>
      {description}
    </Typography>
  </Box>
);

const ArrowConnector = ({ done }) => (
  <Box
    sx={{
      height: 2,
      flexGrow: 1,
      mx: 1,
      bgcolor: done ? 'success.main' : '#e2e8f0',
      alignSelf: 'center',
      mb: 3
    }}
  />
);

export default Dashboard;
