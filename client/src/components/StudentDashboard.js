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
    Alert,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material';
import axios from '../config/axios';
import { useLocation } from 'react-router-dom';
import Toast from './Toast';

const StudentDashboard = () => {
    const [events, setEvents] = useState([]);
    const [registeredEvents, setRegisteredEvents] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
    const location = useLocation();
    const [formData, setFormData] = useState({
        teamName: '',
        teamLeaderEmail: '',
        teamMembers: [{ name: '', rollno: '', department: '' }]
    });

    const departments = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];

    useEffect(() => {
        fetchEvents();
        fetchRegisteredEvents();
        // Check if there's an eventId in the URL
        const params = new URLSearchParams(location.search);
        const eventId = params.get('eventId');
        if (eventId) {
            handleRegisterClick({ _id: eventId });
        }
    }, [location]);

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

    const formatEventName = (registration) => {
        // First try to use the stored event details
        if (registration.eventDetails?.eventName) {
            return registration.eventDetails.eventName;
        }
        // If no stored details, try to use the current event name
        if (registration.eventId?.eventName) {
            return registration.eventId.eventName;
        }
        // Fallback to team name only if no event name is available
        return `Event ${registration.teamName}`;
    };

    const fetchRegisteredEvents = async () => {
        try {
            const response = await axios.get('/registrations/student');
            if (response.data && Array.isArray(response.data)) {
                // Transform the data to ensure all required fields are present
                const transformedEvents = response.data.map(registration => {
                    // Get event details from eventId (which will always be available now)
                    const eventData = registration.eventId;

                    return {
                        ...registration,
                        event: {
                            eventName: formatEventName(registration),
                            date: eventData.date,
                            description: eventData.description,
                            status: eventData.status,
                            teamSize: eventData.teamSize,
                            fee: eventData.fee,
                            registrationsCount: eventData.registrationsCount,
                            totalFeesCollected: eventData.totalFeesCollected,
                            isStarted: eventData.isStarted
                        }
                    };
                });
                setRegisteredEvents(transformedEvents);
            } else {
                console.error('Invalid response format:', response.data);
                setError('Invalid response format from server');
            }
        } catch (error) {
            console.error('Error fetching registered events:', error);
            setError(error.response?.data?.message || 'Failed to fetch registered events. Please try again later.');
        }
    };

    const isEventRegistered = (eventId) => {
        return registeredEvents.some(registration => registration.eventId === eventId);
    };

    const handleRegisterClick = (event) => {
        if (isEventRegistered(event._id)) {
            setError('You are already registered for this event');
            return;
        }
        setSelectedEvent(event);
        setFormData({
            teamName: '',
            teamLeaderEmail: '',
            teamMembers: [{ name: '', rollno: '', department: '' }]
        });
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedEvent(null);
        setFormData({
            teamName: '',
            teamLeaderEmail: '',
            teamMembers: [{ name: '', rollno: '', department: '' }]
        });
        setError('');
        setSuccess('');
    };

    const handleTeamMemberChange = (index, field, value) => {
        const newTeamMembers = [...formData.teamMembers];
        newTeamMembers[index] = {
            ...newTeamMembers[index],
            [field]: value
        };
        setFormData({
            ...formData,
            teamMembers: newTeamMembers
        });
    };

    const handleAddTeamMember = () => {
        if (formData.teamMembers.length < selectedEvent.teamSize) {
            setFormData({
                ...formData,
                teamMembers: [...formData.teamMembers, { name: '', rollno: '', department: '' }]
            });
        }
    };

    const handleRemoveTeamMember = (index) => {
        const newTeamMembers = formData.teamMembers.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            teamMembers: newTeamMembers
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate team leader email
        if (!formData.teamLeaderEmail || !formData.teamLeaderEmail.includes('@')) {
            setError('Please enter a valid team leader email');
            return;
        }

        try {
            const response = await axios.post(`/registrations/${selectedEvent._id}`, {
                teamName: formData.teamName,
                teamLeaderEmail: formData.teamLeaderEmail,
                teamMembers: formData.teamMembers
            });

            setSuccess('Registration successful!');
            handleCloseDialog();
            fetchRegisteredEvents();
        } catch (error) {
            console.error('Registration error:', error);
            setError(error.response?.data?.message || 'Registration failed');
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

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Toast
                open={toast.open}
                handleClose={handleCloseToast}
                message={toast.message}
                severity={toast.severity}
            />

            <Typography variant="h4" component="h1" gutterBottom>
                Student Dashboard
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {success}
                </Alert>
            )}

            <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4 }}>
                Available Events
            </Typography>

            <Grid container spacing={3}>
                {events.map((event) => (
                    <Grid item xs={12} sm={6} md={4} key={event._id}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" component="h2">
                                    {event.eventName}
                                </Typography>
                                <Typography color="textSecondary" gutterBottom>
                                    {new Date(event.date).toLocaleDateString()}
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
                                    {isEventRegistered(event._id) && (
                                        <Chip
                                            label="Registered"
                                            size="small"
                                            color="success"
                                            variant="outlined"
                                        />
                                    )}
                                </Box>
                                <Typography variant="body2" color="textSecondary">
                                    Registrations: {event.registrationsCount}
                                </Typography>
                            </CardContent>
                            <CardActions>
                                <Button
                                    size="small"
                                    color="primary"
                                    onClick={() => handleRegisterClick(event)}
                                    disabled={isEventRegistered(event._id) || event.status !== 'upcoming'}
                                >
                                    {isEventRegistered(event._id) ? 'Already Registered' : 'Register'}
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>Register for {selectedEvent?.eventName}</DialogTitle>
                <DialogContent>
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Team Name"
                            name="teamName"
                            value={formData.teamName}
                            onChange={handleInputChange}
                            margin="normal"
                            required
                        />
                        <TextField
                            fullWidth
                            label="Team Leader Email"
                            name="teamLeaderEmail"
                            type="email"
                            value={formData.teamLeaderEmail}
                            onChange={handleInputChange}
                            margin="normal"
                            required
                        />
                        {formData.teamMembers.map((member, index) => (
                            <Box key={index} sx={{ mt: 2, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                                <Typography variant="subtitle1" gutterBottom>
                                    Team Member {index + 1}
                                </Typography>
                                <TextField
                                    fullWidth
                                    label="Name"
                                    value={member.name}
                                    onChange={(e) => handleTeamMemberChange(index, 'name', e.target.value)}
                                    margin="normal"
                                    required
                                />
                                <TextField
                                    fullWidth
                                    label="Roll Number"
                                    value={member.rollno}
                                    onChange={(e) => handleTeamMemberChange(index, 'rollno', e.target.value)}
                                    margin="normal"
                                    required
                                />
                                <FormControl fullWidth margin="normal" required>
                                    <InputLabel>Department</InputLabel>
                                    <Select
                                        value={member.department}
                                        onChange={(e) => handleTeamMemberChange(index, 'department', e.target.value)}
                                        label="Department"
                                    >
                                        {departments.map((dept) => (
                                            <MenuItem key={dept} value={dept}>
                                                {dept}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                                {index > 0 && (
                                    <Button
                                        color="error"
                                        onClick={() => handleRemoveTeamMember(index)}
                                        sx={{ mt: 1 }}
                                    >
                                        Remove Member
                                    </Button>
                                )}
                            </Box>
                        ))}
                        {formData.teamMembers.length < selectedEvent?.teamSize && (
                            <Button
                                variant="outlined"
                                onClick={handleAddTeamMember}
                                sx={{ mt: 2 }}
                            >
                                Add Team Member
                            </Button>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained" color="primary">
                        Register
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default StudentDashboard; 