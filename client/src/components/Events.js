import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActions,
    Button,
    Box,
    Chip,
    useTheme,
    Fade,
    Grow,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from '../config/axios';
import { useAuth } from '../context/AuthContext';
import Toast from './Toast';

const Events = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();
    const [events, setEvents] = useState([]);
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchEvents();
    }, []);

    const showToast = (message, severity = 'success') => {
        setToast({ open: true, message, severity });
    };

    const handleCloseToast = () => {
        setToast({ ...toast, open: false });
    };

    const fetchEvents = async () => {
        try {
            const response = await axios.get('/events');
            setEvents(response.data);
        } catch (error) {
            console.error('Error fetching events:', error);
            showToast('Failed to fetch events', 'error');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'upcoming':
                return 'success';
            case 'ongoing':
                return 'warning';
            case 'completed':
                return 'error';
            default:
                return 'default';
        }
    };
// changing after the registered succefully
    const handleRegisterClick = (event) => {
        if (!user) {
            showToast('Please login to register for events', 'info');
            navigate('/login');
            return;
        }
        if (user.role === 'student') {
            navigate(`/student/dashboard?eventId=${event._id}`);
        }
    };

    return (
        <Fade in={true} timeout={800}>
            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                <Toast
                    open={toast.open}
                    handleClose={handleCloseToast}
                    message={toast.message}
                    severity={toast.severity}
                />

                <Typography
                    variant="h4"
                    component="h1"
                    gutterBottom
                    sx={{
                        fontWeight: 'bold',
                        color: theme.palette.primary.main,
                        mb: 4,
                    }}
                >
                    Available Events
                </Typography>

                <Grid container spacing={3}>
                    {events.map((event, index) => (
                        <Grid item xs={12} sm={6} md={4} key={event._id}>
                            <Grow in={true} timeout={index * 200}>
                                <Card
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        transition: 'transform 0.3s ease-in-out',
                                        '&:hover': {
                                            transform: 'translateY(-8px)',
                                        },
                                    }}
                                >
                                    <CardContent>
                                        <Typography variant="h6" component="h2" gutterBottom>
                                            {event.eventName}
                                        </Typography>
                                        <Typography color="textSecondary" gutterBottom>
                                            {new Date(event.date).toLocaleDateString()}
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary" gutterBottom>
                                            Organized by: {event.clubId?.name || 'Club Name Not Available'}
                                        </Typography>
                                        <Typography variant="body2" paragraph>
                                            {event.description}
                                        </Typography>
                                        <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                                            <Chip
                                                label={`Team Size: ${event.teamSize}`}
                                                size="small"
                                                variant="outlined"
                                            />
                                            <Chip
                                                label={`Fee: ₹${event.fee}`}
                                                size="small"
                                                variant="outlined"
                                            />
                                            <Chip
                                                label={event.status}
                                                size="small"
                                                color={getStatusColor(event.status)}
                                            />
                                        </Box>
                                        <Typography variant="body2" color="textSecondary">
                                            Registrations: {event.registrationsCount}
                                        </Typography>
                                    </CardContent>
                                    <CardActions sx={{ mt: 'auto', p: 2 }}>
                                        <Button
                                            size="small"
                                            color="primary"
                                            variant="contained"
                                            onClick={() => handleRegisterClick(event)}
                                            sx={{
                                                width: '100%',
                                                borderRadius: 2,
                                                textTransform: 'none',
                                                boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)',
                                                '&:hover': {
                                                    boxShadow: '0 6px 20px rgba(0,118,255,0.23)',
                                                },
                                            }}
                                        >
                                            {user ? 'Register' : 'Login to Register'}
                                        </Button>
                                    </CardActions>
                                </Card>
                            </Grow>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Fade>
    );
};

export default Events; 