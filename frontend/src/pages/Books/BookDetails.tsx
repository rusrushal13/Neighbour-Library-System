import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Card, CardContent, Grid, Button, Divider, Chip } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Book } from '../../types';
import { booksApi } from '../../services/api';
import LoadingError from '../../components/common/LoadingError';

const BookDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Function to fetch book details
  const fetchBook = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await booksApi.getById(parseInt(id));
      setBook(data);
    } catch (err) {
      setError('Failed to load book details. Please try again later.');
      // eslint-disable-next-line no-console
      console.error('Error fetching book:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Initial load and on ID change
  useEffect(() => {
    fetchBook();
  }, [id, fetchBook]);

  // Set up a refresh interval to keep data current
  useEffect(() => {
    // Refresh every 30 seconds
    const intervalId = setInterval(fetchBook, 30000);

    // Clean up interval on unmount
    return () => clearInterval(intervalId);
  }, [id, fetchBook]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/books')}>
          Back to Books
        </Button>
        <Button variant="outlined" onClick={fetchBook} disabled={loading}>
          Refresh Data
        </Button>
      </Box>

      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Book Details
      </Typography>

      <LoadingError loading={loading} error={error} />

      {!loading && !error && book && (
        <Card>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h5" component="h2">
                  {book.title}
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  by {book.author}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  ISBN
                </Typography>
                <Typography variant="body1">{book.isbn}</Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Published Year
                </Typography>
                <Typography variant="body1">{book.published_year}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Availability
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <Chip
                    label={`${Math.max(0, book.available_copies)} of ${
                      book.total_copies
                    } available`}
                    color={book.available_copies > 0 ? 'success' : 'error'}
                    variant="outlined"
                  />
                  {book.available_copies !== book.total_copies && (
                    <Typography
                      variant="caption"
                      display="block"
                      sx={{ mt: 1, color: 'text.secondary' }}
                    >
                      {book.total_copies - book.available_copies}{' '}
                      {book.total_copies - book.available_copies === 1 ? 'copy' : 'copies'}{' '}
                      currently borrowed
                    </Typography>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body1">
                  {new Date(book.updated_at).toLocaleDateString()}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default BookDetailsPage;
