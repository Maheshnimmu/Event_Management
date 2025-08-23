import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    CardActions,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    Menu,
    MenuItem,
    Chip,
    Checkbox,
} from '@mui/material';
import { Add as AddIcon, MoreVert as MoreVertIcon, PlayArrow as PlayArrowIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import axios from '../config/axios';
import EventRegistrations from './EventRegistrations';
import Toast from './Toast';

const ClubDashboard = () => {
    const [events, setEvents] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [showRegistrations, setShowRegistrations] = useState(false);
    const [openRegistrationsDialog, setOpenRegistrationsDialog] = useState(false);
    const [registrations, setRegistrations] = useState([]);
    const [formData, setFormData] = useState({
        eventName: '',
        description: '',
        date: '',
        teamSize: '',
        fee: '',
        status: 'upcoming'
    });
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
    const [openAttendanceDialog, setOpenAttendanceDialog] = useState(false);
    const [attendanceData, setAttendanceData] = useState([]);

    const showToast = (message, severity = 'success') => {
        setToast({ open: true, message, severity });
    };

    const handleCloseToast = () => {
        setToast({ ...toast, open: false });
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const response = await axios.get('/events/club');
            setEvents(response.data);
        } catch (error) {
            console.error('Error fetching events:', error);
            showToast('Failed to fetch events', 'error');
        }
    };

    const handleOpenDialog = () => {
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setFormData({
            eventName: '',
            description: '',
            date: '',
            teamSize: '',
            fee: '',
            status: 'upcoming'
        });
    };

    const handleMenuClick = (event, eventData) => {
        setAnchorEl(event.currentTarget);
        setSelectedEvent(eventData);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedEvent(null);
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/events', formData);
            showToast('Event created successfully!', 'success');
            handleCloseDialog();
            fetchEvents();
        } catch (error) {
            showToast(error.response?.data?.message || 'Failed to create event', 'error');
        }
    };

    const handleDeleteEvent = async (event) => {
        if (window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
            try {
                await axios.delete(`/events/${event._id}`);
                showToast('Event deleted successfully', 'success');
                fetchEvents(); // Refresh the events list
            } catch (error) {
                console.error('Error deleting event:', error);
                showToast('Failed to delete event', 'error');
            }
        }
    };

    const handleViewRegistrations = async (event) => {
        try {
            console.log('Fetching registrations for event:', event._id);

            const response = await axios.get(`/events/${event._id}/registrations`);
            console.log('Registrations response:', response);

            if (!response.data) {
                throw new Error('No data received from server');
            }

            setRegistrations(response.data);
            setSelectedEvent(event);
            setOpenRegistrationsDialog(true);
        } catch (error) {
            console.error('Error fetching registrations:', error);
            console.error('Error details:', {
                message: error.message,
                response: error.response,
                status: error.response?.status,
                data: error.response?.data
            });
            showToast(error.response?.data?.message || 'Failed to fetch registrations', 'error');
        }
    };

    const handleCloseRegistrationsDialog = () => {
        setOpenRegistrationsDialog(false);
        setSelectedEvent(null);
        setRegistrations([]);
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

    const handleStartEvent = async (event) => {
        try {
            await axios.post(`/events/${event._id}/start`);
            showToast('Event started successfully', 'success');
            fetchEvents();
        } catch (error) {
            console.error('Error starting event:', error);
            showToast(error.response?.data?.message || 'Failed to start event', 'error');
        }
    };

    const handleMarkAttendance = async (event) => {
        try {
            const response = await axios.get(`/events/${event._id}/registrations`);
            if (!response.data || !Array.isArray(response.data)) {
                throw new Error('Invalid response format');
            }

            const attendanceData = response.data.map(registration => ({
                registrationId: registration._id,
                teamName: registration.teamName,
                members: registration.teamMembers.map(member => ({
                    name: member.name,
                    rollno: member.rollno,
                    department: member.department,
                    isPresent: false
                }))
            }));

            if (attendanceData.length === 0) {
                showToast('No registrations found for this event', 'error');
                return;
            }

            setAttendanceData(attendanceData);
            setSelectedEvent(event);
            setOpenAttendanceDialog(true);
        } catch (error) {
            console.error('Error fetching registrations:', error);
            showToast(error.response?.data?.message || 'Failed to fetch registrations', 'error');
        }
    };
// handle attendance change
    const handleAttendanceChange = (teamIndex, memberIndex) => {
        const newAttendanceData = [...attendanceData];
        newAttendanceData[teamIndex].members[memberIndex].isPresent =
            !newAttendanceData[teamIndex].members[memberIndex].isPresent;
        setAttendanceData(newAttendanceData);
    };

    const handleSubmitAttendance = async () => {
        try {
            if (!selectedEvent) {
                showToast('No event selected', 'error');
                return;
            }

            if (!attendanceData || attendanceData.length === 0) {
                showToast('No attendance data to submit', 'error');
                return;
            }

            const response = await axios.post(`/events/${selectedEvent._id}/attendance`, {
                attendance: attendanceData
            });

            if (response.data && response.data.message) {
                showToast(response.data.message, 'success');
            } else {
                showToast('Attendance marked successfully', 'success');
            }

            setOpenAttendanceDialog(false);
            fetchEvents();
        } catch (error) {
            console.error('Error marking attendance:', error);
            showToast(error.response?.data?.message || 'Failed to mark attendance', 'error');
        }
    };

    if (showRegistrations) {
        return <EventRegistrations eventId={selectedEvent._id} />;
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Toast
                open={toast.open}
                handleClose={handleCloseToast}
                message={toast.message}
                severity={toast.severity}
            />

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4" component="h1">
                    Club Dashboard
                </Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleOpenDialog}
                >
                    Create Event
                </Button>
            </Box>

            {/* Event Statistics Summary */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h5" gutterBottom>
                    My Events Overview
                </Typography>
                <Grid container spacing={3}>
                    {events.map((event) => (
                        <Grid item xs={12} sm={6} md={4} key={event._id}>
                            <Card sx={{ height: '100%' }}>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>
                                        {event.eventName}
                                    </Typography>
                                    <Typography color="textSecondary" gutterBottom>
                                        {new Date(event.date).toLocaleDateString()}
                                    </Typography>
                                    <Box sx={{ mt: 2 }}>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <Typography variant="subtitle2" color="textSecondary">
                                                    Total Teams
                                                </Typography>
                                                <Typography variant="h6">
                                                    {event.totalRegistrations}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="subtitle2" color="textSecondary">
                                                    Total Participants
                                                </Typography>
                                                <Typography variant="h6">
                                                    {event.totalParticipants}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="subtitle2" color="textSecondary">
                                                    Present
                                                </Typography>
                                                <Typography variant="h6">
                                                    {event.presentParticipants}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="subtitle2" color="textSecondary">
                                                    Attendance
                                                </Typography>
                                                <Typography variant="h6" color={event.attendancePercentage >= 70 ? 'success.main' : 'warning.main'}>
                                                    {event.attendancePercentage}%
                                                </Typography>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                    <Box sx={{ mt: 2 }}>
                                        <Chip
                                            label={event.status}
                                            size="small"
                                            color={getStatusColor(event.status)}
                                            sx={{ mr: 1 }}
                                        />
                                        <Chip
                                            label={`Fee: ₹${event.fee}`}
                                            size="small"
                                            variant="outlined"
                                        />
                                    </Box>
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        color="primary"
                                        onClick={() => handleViewRegistrations(event)}
                                    >
                                        View Details
                                    </Button>
                                    {!event.isStarted && event.status === 'upcoming' && (
                                        <Button
                                            size="small"
                                            color="success"
                                            startIcon={<PlayArrowIcon />}
                                            onClick={() => handleStartEvent(event)}
                                        >
                                            Start Event
                                        </Button>
                                    )}
                                    {event.isStarted && event.status === 'ongoing' && (
                                        <Button
                                            size="small"
                                            color="warning"
                                            startIcon={<CheckCircleIcon />}
                                            onClick={() => handleMarkAttendance(event)}
                                        >
                                            Mark Attendance
                                        </Button>
                                    )}
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>

            <Grid container spacing={3}>
                {events.map((event) => (
                    <Grid item xs={12} sm={6} md={4} key={event._id}>
                        <Card>
                            <CardContent>
                                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                    <Typography variant="h6" component="h2">
                                        {event.eventName}
                                    </Typography>
                                    <IconButton onClick={(e) => handleMenuClick(e, event)}>
                                        <MoreVertIcon />
                                    </IconButton>
                                </Box>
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
                                    <Chip
                                        label={`Registrations: ${event.registrationsCount}`}
                                        size="small"
                                        variant="outlined"
                                    />
                                </Box>
                            </CardContent>
                            <CardActions>
                                <Button
                                    size="small"
                                    color="primary"
                                    onClick={() => handleViewRegistrations(event)}
                                >
                                    View Registrations
                                </Button>
                                {!event.isStarted && event.status === 'upcoming' && (
                                    <Button
                                        size="small"
                                        color="success"
                                        startIcon={<PlayArrowIcon />}
                                        onClick={() => handleStartEvent(event)}
                                    >
                                        Start Event
                                    </Button>
                                )}
                                {event.isStarted && event.status === 'ongoing' && (
                                    <Button
                                        size="small"
                                        color="warning"
                                        startIcon={<CheckCircleIcon />}
                                        onClick={() => handleMarkAttendance(event)}
                                    >
                                        Mark Attendance
                                    </Button>
                                )}
                                <Button
                                    size="small"
                                    color="error"
                                    onClick={() => handleDeleteEvent(event)}
                                >
                                    Delete
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Dialog open={openDialog} onClose={handleCloseDialog}>
                <DialogTitle>Create New Event</DialogTitle>
                <DialogContent>
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Event Name"
                            name="eventName"
                            value={formData.eventName}
                            onChange={handleInputChange}
                            margin="normal"
                            required
                        />
                        <TextField
                            fullWidth
                            label="Description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            margin="normal"
                            multiline
                            rows={4}
                            required
                        />
                        <TextField
                            fullWidth
                            label="Date"
                            name="date"
                            type="datetime-local"
                            value={formData.date}
                            onChange={handleInputChange}
                            margin="normal"
                            required
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            fullWidth
                            label="Team Size"
                            name="teamSize"
                            type="number"
                            value={formData.teamSize}
                            onChange={handleInputChange}
                            margin="normal"
                            required
                        />
                        <TextField
                            fullWidth
                            label="Registration Fee"
                            name="fee"
                            type="number"
                            value={formData.fee}
                            onChange={handleInputChange}
                            margin="normal"
                            required
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained" color="primary">
                        Create
                    </Button>
                </DialogActions>
            </Dialog>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
            >
                <MenuItem onClick={() => {
                    setSelectedEvent(selectedEvent);
                    setShowRegistrations(true);
                }}>View Registrations</MenuItem>
                <MenuItem onClick={handleMenuClose}>Edit Event</MenuItem>
                <MenuItem onClick={() => handleDeleteEvent(selectedEvent)}>Delete Event</MenuItem>
            </Menu>

            <Dialog
                open={openRegistrationsDialog}
                onClose={handleCloseRegistrationsDialog}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>
                    Registrations for {selectedEvent?.eventName}
                </DialogTitle>
                <DialogContent>
                    {registrations.length === 0 ? (
                        <Typography variant="body1" sx={{ py: 2 }}>
                            No registrations found for this event.
                        </Typography>
                    ) : (
                        <Box sx={{ mt: 2 }}>
                            {registrations.map((registration, index) => (
                                <Card key={registration._id || index} sx={{ mb: 2 }}>
                                    <CardContent>
                                        <Typography variant="h6">
                                            Team: {registration.teamName}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            Team Leader Email: {registration.teamLeaderEmail}
                                        </Typography>
                                        <Typography variant="subtitle1" sx={{ mt: 1 }}>
                                            Team Members:
                                        </Typography>
                                        <Box sx={{ pl: 2 }}>
                                            {registration.teamMembers && registration.teamMembers.map((member, memberIndex) => (
                                                <Typography key={memberIndex} variant="body2">
                                                    • {member.name} ({member.rollno}) - {member.department}
                                                </Typography>
                                            ))}
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseRegistrationsDialog}>Close</Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={openAttendanceDialog}
                onClose={() => setOpenAttendanceDialog(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>
                    Mark Attendance for {selectedEvent?.eventName}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        {attendanceData.map((team, teamIndex) => (
                            <Card key={team.registrationId} sx={{ mb: 2 }}>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>
                                        Team: {team.teamName}
                                    </Typography>
                                    {team.members.map((member, memberIndex) => (
                                        <Box key={memberIndex} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <Checkbox
                                                checked={member.isPresent}
                                                onChange={() => handleAttendanceChange(teamIndex, memberIndex)}
                                            />
                                            <Typography variant="body2">
                                                {member.name} ({member.rollno}) - {member.department}
                                            </Typography>
                                        </Box>
                                    ))}
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenAttendanceDialog(false)}>Cancel</Button>
                    <Button onClick={handleSubmitAttendance} variant="contained" color="primary">
                        Submit Attendance
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ClubDashboard; 