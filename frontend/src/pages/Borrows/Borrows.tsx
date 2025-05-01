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
  FormControlLabel,
  Switch,
  TextField,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Borrow } from '../../types';
import { borrowsApi } from '../../services/api';
import LoadingError from '../../components/common/LoadingError';

const BorrowsPage: React.FC = () => {
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeOnly, setActiveOnly] = useState<boolean>(false);
  const [memberId, setMemberId] = useState<number | undefined>(undefined);
  const [memberIdInput, setMemberIdInput] = useState<string>('');
  const [returningId, setReturningId] = useState<number | null>(null);

  const fetchBorrows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await borrowsApi.getAll(page + 1, rowsPerPage, memberId, activeOnly);
      setBorrows(data);
    } catch (err) {
      setError('Failed to load borrows. Please try again later.');
      // eslint-disable-next-line no-console
      console.error('Error fetching borrows:', err);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, memberId, activeOnly]);

  useEffect(() => {
    fetchBorrows();
  }, [fetchBorrows]);

  const handleChangePage = (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleActiveOnlyChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setActiveOnly(event.target.checked);
    setPage(0);
  };

  const handleMemberIdSearch = () => {
    const id = memberIdInput ? parseInt(memberIdInput) : undefined;
    setMemberId(id);
    setPage(0);
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleMemberIdSearch();
    }
  };

  const handleReturnBook = async (borrowId: number) => {
    setReturningId(borrowId);
    try {
      await borrowsApi.returnBook(borrowId);
      fetchBorrows();
    } catch (err) {
      setError('Failed to return book. Please try again later.');
      // eslint-disable-next-line no-console
      console.error('Error returning book:', err);
    } finally {
      setReturningId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (dueDate: string, returnDate: string | null) => {
    if (returnDate) return false;
    const now = new Date();
    const due = new Date(dueDate);
    return now > due;
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1">
          Borrows
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          component={RouterLink}
          to="/borrows/add"
        >
          New Borrow
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            alignItems: 'center',
          }}
        >
          <TextField
            label="Filter by Member ID"
            variant="outlined"
            size="small"
            value={memberIdInput}
            onChange={e => setMemberIdInput(e.target.value)}
            onKeyPress={handleKeyPress}
            sx={{ width: 200 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton edge="end" onClick={handleMemberIdSearch} size="small">
                    <SearchIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <FormControlLabel
            control={
              <Switch checked={activeOnly} onChange={handleActiveOnlyChange} color="primary" />
            }
            label="Active Borrows Only"
          />
        </Box>
      </Paper>

      <LoadingError loading={loading} error={error} onRetry={fetchBorrows} />

      {!loading && !error && (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Borrow ID</TableCell>
                  <TableCell>Book ID</TableCell>
                  <TableCell>Member ID</TableCell>
                  <TableCell>Borrow Date</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Return Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {borrows.map(borrow => (
                  <TableRow key={borrow.id}>
                    <TableCell>{borrow.id}</TableCell>
                    <TableCell>{borrow.book_id}</TableCell>
                    <TableCell>{borrow.member_id}</TableCell>
                    <TableCell>{formatDate(borrow.borrow_date)}</TableCell>
                    <TableCell>{formatDate(borrow.due_date)}</TableCell>
                    <TableCell>
                      {borrow.return_date ? formatDate(borrow.return_date) : 'Not returned'}
                    </TableCell>
                    <TableCell>
                      {borrow.return_date ? (
                        <Chip label="Returned" color="success" variant="outlined" size="small" />
                      ) : isOverdue(borrow.due_date, borrow.return_date) ? (
                        <Chip label="Overdue" color="error" variant="outlined" size="small" />
                      ) : (
                        <Chip label="Borrowed" color="primary" variant="outlined" size="small" />
                      )}
                    </TableCell>
                    <TableCell>
                      {!borrow.return_date && (
                        <Button
                          variant="outlined"
                          size="small"
                          color="primary"
                          startIcon={<CheckCircleIcon />}
                          onClick={() => handleReturnBook(borrow.id)}
                          disabled={returningId === borrow.id}
                        >
                          {returningId === borrow.id ? 'Returning...' : 'Return'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            // Use actual count if we have fewer rows than expected
            count={borrows.length < rowsPerPage ? page * rowsPerPage + borrows.length : -1}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            nextIconButtonProps={{
              // Disable next button if we have fewer rows than requested
              disabled: borrows.length < rowsPerPage,
            }}
          />
        </>
      )}
    </Box>
  );
};

export default BorrowsPage;
