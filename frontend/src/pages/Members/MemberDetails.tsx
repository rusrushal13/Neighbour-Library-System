import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Card, CardContent, Grid, Button, Divider, Chip } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Member } from '../../types';
import { membersApi } from '../../services/api';
import LoadingError from '../../components/common/LoadingError';

const MemberDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMember = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await membersApi.getById(parseInt(id));
        setMember(data);
      } catch (err) {
        setError('Failed to load member details. Please try again later.');
        // eslint-disable-next-line no-console
        console.error('Error fetching member:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/members')} sx={{ mb: 2 }}>
        Back to Members
      </Button>

      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Member Details
      </Typography>

      <LoadingError loading={loading} error={error} />

      {!loading && !error && member && (
        <Card>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h5" component="h2">
                  {member.name}
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <Chip
                    label={member.active ? 'Active' : 'Inactive'}
                    color={member.active ? 'success' : 'error'}
                    variant="outlined"
                    size="small"
                  />
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Email
                </Typography>
                <Typography variant="body1">{member.email}</Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Phone
                </Typography>
                <Typography variant="body1">{member.phone || 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Address
                </Typography>
                <Typography variant="body1">{member.address || 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Membership Date
                </Typography>
                <Typography variant="body1">{formatDate(member.membership_date)}</Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body1">{formatDate(member.updated_at)}</Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default MemberDetailsPage;
