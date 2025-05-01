import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Alert,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { format } from 'date-fns';
import { BorrowFormData, Book, Member } from '../../types';
import { borrowsApi, booksApi, membersApi } from '../../services/api';
import LoadingError from '../../components/common/LoadingError';

const AddBorrowPage: React.FC = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoadingData(true);
      setLoadingError(null);
      try {
        const [booksData, membersData] = await Promise.all([
          booksApi.getAll(1, 100),
          membersApi.getAll(1, 100),
        ]);
        setBooks(booksData.filter(book => book.available_copies > 0));
        setMembers(membersData.filter(member => member.active));
      } catch (err) {
        setLoadingError('Failed to load books and members data. Please try again later.');
        console.error('Error fetching data:', err);
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const validationSchema = Yup.object({
    book_id: Yup.number().required('Book is required').min(1, 'Book is required'),
    member_id: Yup.number().required('Member is required').min(1, 'Member is required'),
    due_date: Yup.date()
      .required('Due date is required')
      .min(new Date(), 'Due date must be in the future'),
  });

  const formik = useFormik<BorrowFormData & { due_date_obj: Date | null }>({
    initialValues: {
      book_id: 0,
      member_id: 0,
      due_date: '',
      due_date_obj: null,
    },
    validationSchema,
    onSubmit: async values => {
      if (!values.due_date_obj) return;

      setSubmitting(true);
      setError(null);

      try {
        const borrowData: BorrowFormData = {
          book_id: values.book_id,
          member_id: values.member_id,
          due_date: values.due_date,
        };
        await borrowsApi.create(borrowData);
        navigate('/borrows');
      } catch (err) {
        setError('Failed to create borrow record. Please try again later.');
        console.error('Error creating borrow:', err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleDateChange = (value: Date | null) => {
    if (value) {
      formik.setFieldValue('due_date_obj', value);
      formik.setFieldValue('due_date', format(value, "yyyy-MM-dd'T'HH:mm:ss"));
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/borrows')} sx={{ mb: 2 }}>
          Back to Borrows
        </Button>

        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          Create New Borrow
        </Typography>

        <LoadingError loading={loadingData} error={loadingError} />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {!loadingData && !loadingError && (
          <Paper sx={{ p: 3 }}>
            <form onSubmit={formik.handleSubmit}>
              <Grid container spacing={3}>
                <Grid item={true} xs={12} component="div">
                  <FormControl
                    fullWidth
                    error={formik.touched.book_id && Boolean(formik.errors.book_id)}
                  >
                    <InputLabel id="book-select-label">Book</InputLabel>
                    <Select
                      labelId="book-select-label"
                      id="book_id"
                      name="book_id"
                      value={formik.values.book_id}
                      label="Book"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      disabled={submitting || books.length === 0}
                    >
                      <MenuItem value={0}>
                        <em>Select a book</em>
                      </MenuItem>
                      {books.map(book => (
                        <MenuItem key={book.id} value={book.id}>
                          {book.title} by {book.author} ({book.available_copies} of{' '}
                          {book.total_copies} available)
                        </MenuItem>
                      ))}
                    </Select>
                    {formik.touched.book_id && formik.errors.book_id && (
                      <FormHelperText>{formik.errors.book_id}</FormHelperText>
                    )}
                  </FormControl>
                </Grid>

                <Grid item={true} xs={12} component="div">
                  <FormControl
                    fullWidth
                    error={formik.touched.member_id && Boolean(formik.errors.member_id)}
                  >
                    <InputLabel id="member-select-label">Member</InputLabel>
                    <Select
                      labelId="member-select-label"
                      id="member_id"
                      name="member_id"
                      value={formik.values.member_id}
                      label="Member"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      disabled={submitting || members.length === 0}
                    >
                      <MenuItem value={0}>
                        <em>Select a member</em>
                      </MenuItem>
                      {members.map(member => (
                        <MenuItem key={member.id} value={member.id}>
                          {member.name} ({member.email})
                        </MenuItem>
                      ))}
                    </Select>
                    {formik.touched.member_id && formik.errors.member_id && (
                      <FormHelperText>{formik.errors.member_id}</FormHelperText>
                    )}
                  </FormControl>
                </Grid>

                <Grid item={true} xs={12} component="div">
                  <DatePicker<Date>
                    label="Due Date"
                    value={formik.values.due_date_obj}
                    onChange={handleDateChange}
                    disablePast
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        disabled: submitting,
                        error: formik.touched.due_date && Boolean(formik.errors.due_date),
                        helperText: formik.touched.due_date && formik.errors.due_date,
                      },
                    }}
                  />
                </Grid>

                <Grid item={true} xs={12} component="div">
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disabled={submitting || books.length === 0 || members.length === 0}
                    >
                      {submitting ? 'Creating...' : 'Create Borrow'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </Paper>
        )}
      </Box>
    </LocalizationProvider>
  );
};

export default AddBorrowPage;
