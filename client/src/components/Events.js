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
import { CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from '../config/axios';
import { useAuth } from '../context/AuthContext';
import Toast from './Toast';

const Events = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();
    const [events, setEvents] = useState([]);
    const [userRegistrations, setUserRegistrations] = useState([]);
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchEvents();
        if (user && user.role === 'student') {
            fetchUserRegistrations();
        }
    }, [user]);

    // Refresh registrations when component becomes visible (user returns from registration)
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (!document.hidden && user && user.role === 'student') {
                fetchUserRegistrations();
            }
        };

        const handleFocus = () => {
            if (user && user.role === 'student') {
                fetchUserRegistrations();
            }
        };

        // Also refresh when the page becomes visible (user returns from registration)
        const handlePageShow = () => {
            if (user && user.role === 'student') {
                fetchUserRegistrations();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('focus', handleFocus);
        window.addEventListener('pageshow', handlePageShow);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('focus', handleFocus);
            window.removeEventListener('pageshow', handlePageShow);
        };
    }, [user]);

    // Refresh registrations when user changes
    useEffect(() => {
        if (user && user.role === 'student') {
            fetchUserRegistrations();
        }
    }, [user]);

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

    const fetchUserRegistrations = async () => {
        try {
            const response = await axios.get('/registrations/student');
            setUserRegistrations(response.data);
        } catch (error) {
            console.error('Error fetching user registrations:', error);
        }
    };

    const refreshRegistrations = () => {
        if (user && user.role === 'student') {
            fetchUserRegistrations();
        }
    };

    const isUserRegistered = (eventId) => {
        const isRegistered = userRegistrations.some(registration =>
            registration.eventId === eventId ||
            (registration.eventId && registration.eventId._id === eventId)
        );

        // Debug logging
        if (user && user.role === 'student') {
            console.log('Checking registration for event:', eventId);
            console.log('User registrations:', userRegistrations);
            console.log('Is registered:', isRegistered);
        }

        return isRegistered;
    };

    const getRegistrationButtonText = (event) => {
        if (!user) {
            return 'Login to Register';
        }
        if (user.role !== 'student') {
            return 'Students Only';
        }
        if (isUserRegistered(event._id)) {
            return 'Already Registered';
        }
        return 'Register';
    };

    const getRegistrationButtonProps = (event) => {
        if (!user) {
            return {
                onClick: () => navigate('/login'),
                color: 'primary',
                variant: 'contained',
                disabled: false
            };
        }
        if (user.role !== 'student') {
            return {
                disabled: true,
                color: 'default',
                variant: 'outlined'
            };
        }
        if (isUserRegistered(event._id)) {
            return {
                disabled: true,
                color: 'success',
                variant: 'outlined',
                onClick: undefined
            };
        }
        return {
            onClick: () => handleRegisterClick(event),
            color: 'primary',
            variant: 'contained',
            disabled: false
        };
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
            // Navigate to student dashboard with event ID
            navigate(`/student/dashboard?eventId=${event._id}`);
            // Refresh registrations after navigation to update button states
            setTimeout(() => {
                if (user && user.role === 'student') {
                    fetchUserRegistrations();
                }
            }, 1000);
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

                {user && user.role === 'student' && (
                    <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            variant="outlined"
                            onClick={fetchUserRegistrations}
                            sx={{ textTransform: 'none' }}
                        >
                            Refresh Registration Status
                        </Button>
                    </Box>
                )}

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

                                        {user && user.role === 'student' && isUserRegistered(event._id) && (
                                            <Box sx={{ mt: 1, mb: 1 }}>
                                                <Chip
                                                    icon={<CheckCircleIcon />}
                                                    label="You are registered for this event"
                                                    color="success"
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            </Box>
                                        )}
                                    </CardContent>
                                    <CardActions sx={{ mt: 'auto', p: 2 }}>
                                        <Button
                                            size="small"
                                            {...getRegistrationButtonProps(event)}
                                            startIcon={isUserRegistered(event._id) ? <CheckCircleIcon /> : null}
                                            sx={{
                                                width: '100%',
                                                borderRadius: 2,
                                                textTransform: 'none',
                                                boxShadow: isUserRegistered(event._id)
                                                    ? 'none'
                                                    : '0 4px 14px 0 rgba(0,118,255,0.39)',
                                                '&:hover': {
                                                    boxShadow: isUserRegistered(event._id)
                                                        ? 'none'
                                                        : '0 6px 20px rgba(0,118,255,0.23)',
                                                },
                                                '&:disabled': {
                                                    backgroundColor: isUserRegistered(event._id)
                                                        ? '#4caf50'
                                                        : '#f5f5f5',
                                                    color: isUserRegistered(event._id)
                                                        ? '#ffffff'
                                                        : '#666666',
                                                }
                                            }}
                                        >
                                            {getRegistrationButtonText(event)}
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