import React from 'react';
import { Box, CircularProgress, Typography, Button } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface LoadingErrorProps {
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

const LoadingError: React.FC<LoadingErrorProps> = ({ loading, error, onRetry }) => {
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 4,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', p: 4 }}>
        <ErrorOutlineIcon color="error" sx={{ fontSize: 60 }} />
        <Typography variant="h6" color="error" gutterBottom>
          Error
        </Typography>
        <Typography variant="body1" paragraph>
          {error}
        </Typography>
        {onRetry && (
          <Button variant="contained" color="primary" onClick={onRetry}>
            Retry
          </Button>
        )}
      </Box>
    );
  }

  return null;
};

export default LoadingError;
