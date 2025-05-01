import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  Grid,
  InputAdornment,
  CircularProgress,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PersonIcon from '@mui/icons-material/Person';
import QrCodeIcon from '@mui/icons-material/QrCode';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import SaveIcon from '@mui/icons-material/Save';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { BookFormData } from '../../types';
import { booksApi } from '../../services/api';

const AddBookPage: React.FC = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const validationSchema = Yup.object({
    title: Yup.string()
      .required('Title is required')
      .max(100, 'Title must be at most 100 characters'),
    author: Yup.string()
      .required('Author is required')
      .max(100, 'Author must be at most 100 characters'),
    isbn: Yup.string().required('ISBN is required').max(20, 'ISBN must be at most 20 characters'),
    published_year: Yup.number()
      .required('Published year is required')
      .integer('Published year must be an integer')
      .min(1000, 'Published year must be at least 1000')
      .max(new Date().getFullYear(), `Published year must be at most ${new Date().getFullYear()}`),
    total_copies: Yup.number()
      .required('Total copies is required')
      .integer('Total copies must be an integer')
      .min(1, 'Total copies must be at least 1'),
  });

  const formik = useFormik<BookFormData>({
    initialValues: {
      title: '',
      author: '',
      isbn: '',
      published_year: new Date().getFullYear(),
      total_copies: 1,
    },
    validationSchema,
    onSubmit: async values => {
      setSubmitting(true);
      setError(null);
      try {
        await booksApi.create(values);
        navigate('/books');
      } catch (err) {
        setError('Failed to add book. Please try again later.');
        // eslint-disable-next-line no-console
        console.error('Error adding book:', err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box className="page-transition">
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: 4,
        }}
      >
        <Box>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/books')}
            variant="text"
            sx={{
              mb: 2,
              color: 'text.secondary',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            Back to Books
          </Button>

          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              position: 'relative',
              '&:after': {
                content: '""',
                position: 'absolute',
                bottom: -8,
                left: 0,
                width: 40,
                height: 4,
                bgcolor: 'primary.main',
                borderRadius: 2,
              },
            }}
          >
            Add New Book
          </Typography>
        </Box>

        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <MenuBookIcon
            color="primary"
            sx={{
              fontSize: 64,
              opacity: 0.8,
            }}
          />
        </Box>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
            borderRadius: 2,
          }}
        >
          {error}
        </Alert>
      )}

      <Paper
        sx={{
          p: { xs: 3, md: 4 },
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          mb: 4,
        }}
      >
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sx={{ mb: 2 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  mb: 1,
                  color: 'text.secondary',
                }}
              >
                Book Details
              </Typography>
              <Divider />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="title"
                name="title"
                label="Book Title"
                placeholder="Enter the book's title"
                value={formik.values.title}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.title && Boolean(formik.errors.title)}
                helperText={formik.touched.title && formik.errors.title}
                disabled={submitting}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MenuBookIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="author"
                name="author"
                label="Author Name"
                placeholder="Enter the author's name"
                value={formik.values.author}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.author && Boolean(formik.errors.author)}
                helperText={formik.touched.author && formik.errors.author}
                disabled={submitting}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="isbn"
                name="isbn"
                label="ISBN"
                placeholder="Enter the ISBN"
                value={formik.values.isbn}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.isbn && Boolean(formik.errors.isbn)}
                helperText={formik.touched.isbn && formik.errors.isbn}
                disabled={submitting}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <QrCodeIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="published_year"
                name="published_year"
                label="Published Year"
                type="number"
                placeholder="Enter publication year"
                value={formik.values.published_year}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.published_year && Boolean(formik.errors.published_year)}
                helperText={formik.touched.published_year && formik.errors.published_year}
                disabled={submitting}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarTodayIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="total_copies"
                name="total_copies"
                label="Total Copies"
                type="number"
                placeholder="Number of copies available"
                value={formik.values.total_copies}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.total_copies && Boolean(formik.errors.total_copies)}
                helperText={formik.touched.total_copies && formik.errors.total_copies}
                disabled={submitting}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LibraryBooksIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Grid>

            <Grid item xs={12} sx={{ mt: 2 }}>
              <Divider sx={{ mb: 2 }} />
              <Box display="flex" justifyContent="flex-end">
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={() => navigate('/books')}
                  sx={{ mr: 2 }}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={submitting}
                  startIcon={
                    submitting ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />
                  }
                  sx={{
                    px: 4,
                    py: 1.5,
                    borderRadius: 2,
                  }}
                >
                  {submitting ? 'Adding...' : 'Add Book'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default AddBookPage;
