import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper, TextField, Button, Grid, Alert } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { MemberFormData } from '../../types';
import { membersApi } from '../../services/api';

const AddMemberPage: React.FC = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const validationSchema = Yup.object({
    name: Yup.string().required('Name is required').max(100, 'Name must be at most 100 characters'),
    email: Yup.string()
      .email('Invalid email format')
      .required('Email is required')
      .max(100, 'Email must be at most 100 characters'),
    phone: Yup.string().nullable().max(20, 'Phone must be at most 20 characters'),
    address: Yup.string().nullable().max(200, 'Address must be at most 200 characters'),
  });

  const formik = useFormik<MemberFormData>({
    initialValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
    },
    validationSchema,
    onSubmit: async values => {
      setSubmitting(true);
      setError(null);
      try {
        await membersApi.create(values);
        navigate('/members');
      } catch (err) {
        setError('Failed to add member. Please try again later.');
        // eslint-disable-next-line no-console
        console.error('Error adding member:', err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/members')} sx={{ mb: 2 }}>
        Back to Members
      </Button>

      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Add New Member
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
                disabled={submitting}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email"
                type="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                disabled={submitting}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Phone (Optional)"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
                disabled={submitting}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="address"
                name="address"
                label="Address (Optional)"
                multiline
                rows={3}
                value={formik.values.address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.address && Boolean(formik.errors.address)}
                helperText={formik.touched.address && formik.errors.address}
                disabled={submitting}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" variant="contained" color="primary" disabled={submitting}>
                  {submitting ? 'Adding...' : 'Add Member'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default AddMemberPage;
