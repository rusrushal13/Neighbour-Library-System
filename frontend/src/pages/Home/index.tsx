import React from 'react';
import { Typography, Grid, Card, CardContent, CardActions, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
// Remove unused import: LibraryBooksIcon
import PeopleIcon from '@mui/icons-material/People';
import ImportContactsIcon from '@mui/icons-material/ImportContacts';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const HomePage: React.FC = () => {
  return (
    <Box sx={{ flexGrow: 1 }} className="page-transition">
      <Box
        sx={{
          background: 'linear-gradient(145deg, #2e7d32 0%, #60ad5e 100%)',
          borderRadius: 3,
          p: { xs: 3, sm: 5 },
          mb: 5,
          color: 'white',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        }}
      >
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontWeight: 600,
            mb: 2,
            fontSize: { xs: '2rem', md: '2.5rem' },
          }}
        >
          Neighborhood Library System
        </Typography>

        <Typography
          variant="h6"
          sx={{
            mb: 3,
            fontWeight: 400,
            maxWidth: '800px',
            opacity: 0.9,
          }}
        >
          A digital platform that helps you manage books, members, and borrowing operations
          efficiently.
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          <Button
            variant="contained"
            component={RouterLink}
            to="/books"
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              fontWeight: 600,
              px: 3,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.9)',
              },
            }}
          >
            Explore Books
          </Button>
          <Button
            variant="outlined"
            component={RouterLink}
            to="/borrows/add"
            sx={{
              borderColor: 'white',
              color: 'white',
              fontWeight: 600,
              px: 3,
              '&:hover': {
                borderColor: 'white',
                bgcolor: 'rgba(255,255,255,0.1)',
              },
            }}
          >
            New Borrow
          </Button>
        </Box>
      </Box>

      <Typography
        variant="h5"
        component="h2"
        sx={{
          mb: 3,
          fontWeight: 600,
          position: 'relative',
          '&:after': {
            content: '""',
            position: 'absolute',
            bottom: -8,
            left: 0,
            width: 30,
            height: 3,
            bgcolor: 'primary.main',
            borderRadius: 2,
          },
        }}
      >
        Manage Your Library
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4}>
          <Card
            className="hover-card"
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                bgcolor: 'primary.light',
                p: 3,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <MenuBookIcon
                sx={{
                  fontSize: 60,
                  color: 'white',
                }}
              />
            </Box>
            <CardContent sx={{ flexGrow: 1, pt: 3 }}>
              <Typography gutterBottom variant="h5" component="h3" sx={{ fontWeight: 600 }}>
                Books
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage your collection of books. Add new books, edit existing ones, and track their
                availability status.
              </Typography>
            </CardContent>
            <CardActions sx={{ p: 2, pt: 0 }}>
              <Button
                component={RouterLink}
                to="/books"
                variant="contained"
                size="large"
                color="primary"
                fullWidth
              >
                View Books
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card
            className="hover-card"
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                bgcolor: 'secondary.light',
                p: 3,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <PeopleIcon
                sx={{
                  fontSize: 60,
                  color: 'white',
                }}
              />
            </Box>
            <CardContent sx={{ flexGrow: 1, pt: 3 }}>
              <Typography gutterBottom variant="h5" component="h3" sx={{ fontWeight: 600 }}>
                Members
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage library members efficiently. Register new members, update their information,
                and track borrowing history.
              </Typography>
            </CardContent>
            <CardActions sx={{ p: 2, pt: 0 }}>
              <Button
                component={RouterLink}
                to="/members"
                variant="outlined"
                size="large"
                color="secondary"
                fullWidth
              >
                View Members
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card
            className="hover-card"
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                bgcolor: 'info.light',
                p: 3,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <ImportContactsIcon
                sx={{
                  fontSize: 60,
                  color: 'white',
                }}
              />
            </Box>
            <CardContent sx={{ flexGrow: 1, pt: 3 }}>
              <Typography gutterBottom variant="h5" component="h3" sx={{ fontWeight: 600 }}>
                Borrows
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage book borrowing and returns. Keep track of which books are checked out, by
                whom, and when they are due.
              </Typography>
            </CardContent>
            <CardActions sx={{ p: 2, pt: 0 }}>
              <Button
                component={RouterLink}
                to="/borrows"
                variant="outlined"
                size="large"
                color="info"
                fullWidth
              >
                View Borrows
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>

      <Box
        sx={{
          mt: 5,
          p: 4,
          backgroundColor: 'rgba(0,0,0,0.02)',
          borderRadius: 3,
          textAlign: 'center',
        }}
      >
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
          Need assistance with the Neighborhood Library System?
        </Typography>
        <Typography
          variant="body2"
          sx={{ mb: 3, maxWidth: '600px', mx: 'auto', color: 'text.secondary' }}
        >
          Our system is designed to be intuitive and easy to use. If you have any questions or need
          guidance, please feel free to reach out to our support team.
        </Typography>
        <Button variant="contained" color="primary" sx={{ px: 4 }}>
          Contact Support
        </Button>
      </Box>
    </Box>
  );
};

export default HomePage;
