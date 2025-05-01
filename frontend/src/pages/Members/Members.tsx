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
import { Member } from '../../types';
import { membersApi } from '../../services/api';
import LoadingError from '../../components/common/LoadingError';

const MembersPage: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [hasNextPage, setHasNextPage] = useState<boolean>(true);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await membersApi.getAll(page + 1, rowsPerPage);
      setMembers(data);
      // If we receive fewer items than the page size, there are no more pages
      setHasNextPage(data.length === rowsPerPage);
    } catch (err) {
      setError('Failed to load members. Please try again later.');
      // eslint-disable-next-line no-console
      console.error('Error fetching members:', err);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleChangePage = (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Custom function to handle pagination disabling
  const getNextButtonProps = () => {
    return {
      disabled: !hasNextPage,
    };
  };

  // Custom function to handle when we can go to previous pages
  const getBackButtonProps = () => {
    return {
      disabled: page === 0,
    };
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' }, // Stack vertically on small screens
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' }, // Align items differently on small screens
          mb: 3,
          gap: 2, // Add gap between title and button when stacked
        }}
      >
        <Typography variant="h4" component="h1">
          Members
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          component={RouterLink}
          to="/members/add"
          sx={{ width: { xs: '100%', sm: 'auto' } }} // Full width on small screens, auto otherwise
        >
          Add New Member
        </Button>
      </Box>

      <LoadingError loading={loading} error={error} onRetry={fetchMembers} />

      {!loading && !error && (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Membership Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {members.map(member => (
                  <TableRow key={member.id}>
                    <TableCell>{member.name}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>{member.phone || 'N/A'}</TableCell>
                    <TableCell>{formatDate(member.membership_date)}</TableCell>
                    <TableCell>
                      <Chip
                        label={member.active ? 'Active' : 'Inactive'}
                        color={member.active ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outlined"
                        size="small"
                        component={RouterLink}
                        to={`/members/${member.id}`}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={-1} // We don't know the total count from the API
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            nextIconButtonProps={getNextButtonProps()}
            backIconButtonProps={getBackButtonProps()}
          />
        </>
      )}
    </Box>
  );
};

export default MembersPage;
