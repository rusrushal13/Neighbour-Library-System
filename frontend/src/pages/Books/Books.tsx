import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  TablePagination,
  Chip,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { Book } from '../../types';
import { booksApi } from '../../services/api';
import LoadingError from '../../components/common/LoadingError';

const BooksPage: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await booksApi.getAll(page + 1, rowsPerPage);
      setBooks(data);
    } catch (err) {
      setError('Failed to load books. Please try again later.');
      // Error already handled with user feedback
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleChangePage = (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box className="page-transition">
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          mb: { xs: 2, sm: 4 },
          gap: 2,
        }}
      >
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
          Books Collection
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" color="primary" onClick={fetchBooks} disabled={loading}>
            Refresh Data
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            component={RouterLink}
            to="/books/add"
            sx={{
              alignSelf: { xs: 'stretch', sm: 'auto' },
              px: 3,
            }}
          >
            Add New Book
          </Button>
        </Box>
      </Box>

      <LoadingError loading={loading} error={error} onRetry={fetchBooks} />

      {!loading && !error && (
        <>
          <Paper
            elevation={0}
            className="table-responsive"
            sx={{
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'divider',
              mb: 3,
            }}
          >
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell width="25%">Title</TableCell>
                    <TableCell width="20%">Author</TableCell>
                    <TableCell width="15%">ISBN</TableCell>
                    <TableCell width="10%">Published</TableCell>
                    <TableCell width="15%">Availability</TableCell>
                    <TableCell width="15%" align="center">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {books.map(book => (
                    <TableRow
                      key={book.id}
                      sx={{
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.02)',
                        },
                      }}
                    >
                      <TableCell sx={{ fontWeight: 500 }}>{book.title}</TableCell>
                      <TableCell>{book.author}</TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            fontFamily: 'monospace',
                            color: 'text.secondary',
                          }}
                        >
                          {book.isbn}
                        </Typography>
                      </TableCell>
                      <TableCell>{book.published_year}</TableCell>
                      <TableCell>
                        <Chip
                          label={`${Math.max(0, book.available_copies)} of ${
                            book.total_copies
                          } available`}
                          // Fixed line length
                          color={book.available_copies > 0 ? 'success' : 'error'}
                          variant="outlined"
                          size="small"
                          className={
                            book.available_copies > 0 ? 'status-available' : 'status-unavailable'
                          }
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          variant="outlined"
                          size="small"
                          component={RouterLink}
                          to={`/books/${book.id}`}
                          sx={{
                            minWidth: '90px',
                            borderRadius: '20px',
                          }}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            // Use actual count if we have fewer rows than expected
            count={books.length < rowsPerPage ? page * rowsPerPage + books.length : -1}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            nextIconButtonProps={{
              // Disable next button if we have fewer rows than requested
              disabled: books.length < rowsPerPage,
            }}
            sx={{
              borderTop: '1px solid',
              borderColor: 'divider',
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                margin: 0,
              },
            }}
          />
        </>
      )}
    </Box>
  );
};

export default BooksPage;
