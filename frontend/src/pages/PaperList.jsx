import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import { Description, FileDownload } from '@mui/icons-material';

const PaperList = () => {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPapers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/papers');
      setPapers(res.data);
    } catch (err) {
      console.error(err);
      setError('Error loading generated papers list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPapers();
  }, []);

  const handleDownload = (paperId, setIdx, isAnswerKey = false) => {
    const token = localStorage.getItem('token');
    const url = `http://localhost:5000/api/papers/${paperId}/download/${setIdx}${isAnswerKey ? '?key=true' : ''}`;
    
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
        const code = papers.find(p => p._id === paperId)?.subject?.code || 'paper';
        alink.download = `${code}_Set_${String.fromCharCode(65 + setIdx)}${isAnswerKey ? '_Key' : ''}.pdf`;
        alink.click();
      });
  };

  const content = loading ? (
    <Box display="flex" justifyContent="center" py={8}>
      <CircularProgress />
    </Box>
  ) : (
    <Stack spacing={2.5}>
      {papers.length > 0 ? (
        papers.map((paper) => (
          <Card key={paper._id} className="pulse-hover smooth-transition">
            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
              <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={2}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Box
                    sx={{
                      bgcolor: 'primary.light',
                      color: 'primary.main',
                      p: 1.5,
                      borderRadius: 3,
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    <Description fontSize="large" />
                  </Box>
                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      {paper.subject?.name} ({paper.subject?.code})
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {paper.examType} • Total Marks: {paper.totalMarks} • Duration: {paper.duration} Min • Created by: {paper.createdBy?.name}
                    </Typography>
                  </Box>
                </Box>

                {/* Set Code Download buttons */}
                <Box>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1} align="right">
                    DOWNLOAD QUESTION PAPERS
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    {paper.generatedSets.map((set, sIdx) => (
                      <Button
                        key={sIdx}
                        variant="contained"
                        size="small"
                        startIcon={<FileDownload />}
                        onClick={() => handleDownload(paper._id, sIdx, false)}
                      >
                        {set.setName}
                      </Button>
                    ))}
                  </Stack>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mt={1.5} mb={1} align="right">
                    DOWNLOAD ANSWER KEYS
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    {paper.generatedSets.map((set, sIdx) => (
                      <Button
                        key={sIdx}
                        variant="outlined"
                        color="success"
                        size="small"
                        startIcon={<FileDownload />}
                        onClick={() => handleDownload(paper._id, sIdx, true)}
                      >
                        Key {set.setName.split(' ')[1]}
                      </Button>
                    ))}
                  </Stack>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))
      ) : (
        <Typography variant="body1" color="text.secondary" align="center" py={6}>
          No question papers generated yet. Go to the dashboard or paper generator to compile one.
        </Typography>
      )}
    </Stack>
  );

  return (
    <Box className="fade-in">
      <Box mb={3.5}>
        <Typography variant="h4" fontWeight={800}>
          Generated Question Papers
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Browse and download previously compiled exam papers and marking keys.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {content}
    </Box>
  );
};

export default PaperList;
