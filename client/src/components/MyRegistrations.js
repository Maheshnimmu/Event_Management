import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Box,
    Chip,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
} from '@mui/material';
import { Edit as EditIcon, CheckCircle as CheckCircleIcon, Cancel as CancelIcon } from '@mui/icons-material';
import axios from '../config/axios';
import Toast from './Toast';

const MyRegistrations = () => {
    const [registeredEvents, setRegisteredEvents] = useState([]);
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
    const [openNotesDialog, setOpenNotesDialog] = useState(false);
    const [selectedRegistration, setSelectedRegistration] = useState(null);
    const [notes, setNotes] = useState('');

    useEffect(() => {
        fetchRegisteredEvents();
    }, []);

    const showToast = (message, severity = 'success') => {
        setToast({ open: true, message, severity });
    };

    const handleCloseToast = () => {
        setToast({ ...toast, open: false });
    };

    const formatEventName = (registration) => {
        if (registration.eventDetails?.eventName) {
            return registration.eventDetails.eventName;
        }
        if (registration.eventId?.eventName) {
            return registration.eventId.eventName;
        }
        return `Event ${registration.teamName}`;
    };

    const fetchRegisteredEvents = async () => {
        try {
            const response = await axios.get('/registrations/student');
            if (response.data && Array.isArray(response.data)) {
                const transformedEvents = response.data.map(registration => {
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
            }
        } catch (error) {
            console.error('Error fetching registered events:', error);
            showToast('Failed to fetch registered events', 'error');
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

    const handleOpenNotesDialog = (registration) => {
        setSelectedRegistration(registration);
        setNotes(registration.notes || '');
        setOpenNotesDialog(true);
    };

    const handleCloseNotesDialog = () => {
        setOpenNotesDialog(false);
        setSelectedRegistration(null);
        setNotes('');
    };

    const handleSaveNotes = async () => {
        try {
            await axios.patch(`/registrations/${selectedRegistration._id}/notes`, { notes });
            showToast('Notes saved successfully', 'success');
            fetchRegisteredEvents();
            handleCloseNotesDialog();
        } catch (error) {
            console.error('Error saving notes:', error);
            showToast('Failed to save notes', 'error');
        }
    };

    const getAttendanceStatus = (registration) => {
        if (!registration.attendance?.marked) {
            return { label: 'Not Marked', color: 'default' };
        }
        const allPresent = registration.teamMembers.every(member => member.isPresent);
        return {
            label: allPresent ? 'All Present' : 'Some Absent',
            color: allPresent ? 'success' : 'warning'
        };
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
                My Registrations
            </Typography>

            <Grid container spacing={3}>
                {registeredEvents.map((registration) => (
                    <Grid item xs={12} sm={6} md={4} key={registration._id}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" component="h2">
                                    {registration.event?.eventName || 'Event Name Not Available'}
                                </Typography>
                                <Typography color="textSecondary" gutterBottom>
                                    {new Date(registration.event?.date || Date.now()).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" paragraph>
                                    {registration.event?.description || 'No description available'}
                                </Typography>
                                <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                                    <Chip
                                        label={`Team: ${registration.teamName}`}
                                        size="small"
                                        variant="outlined"
                                    />
                                    <Chip
                                        label={registration.event?.status || 'unknown'}
                                        size="small"
                                        color={getStatusColor(registration.event?.status)}
                                    />
                                    {registration.event?.status === 'completed' && (
                                        <Chip
                                            label={getAttendanceStatus(registration).label}
                                            size="small"
                                            color={getAttendanceStatus(registration).color}
                                            icon={getAttendanceStatus(registration).color === 'success' ? <CheckCircleIcon /> : <CancelIcon />}
                                        />
                                    )}
                                </Box>
                                <Typography variant="body2" color="textSecondary">
                                    Team Members:
                                </Typography>
                                {registration.teamMembers.map((member, index) => (
                                    <Box key={index} display="flex" alignItems="center" gap={1}>
                                        <Typography variant="body2" color="textSecondary">
                                            {member.name} ({member.rollno})
                                        </Typography>
                                        {registration.event?.status === 'completed' && registration.attendance?.marked && (
                                            <Chip
                                                size="small"
                                                label={member.isPresent ? 'Present' : 'Absent'}
                                                color={member.isPresent ? 'success' : 'error'}
                                            />
                                        )}
                                    </Box>
                                ))}
                                {registration.event?.status === 'completed' && (
                                    <Box mt={2}>
                                        <Button
                                            startIcon={<EditIcon />}
                                            onClick={() => handleOpenNotesDialog(registration)}
                                            size="small"
                                        >
                                            {registration.notes ? 'Edit Notes' : 'Add Notes'}
                                        </Button>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Dialog open={openNotesDialog} onClose={handleCloseNotesDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {selectedRegistration?.event?.eventName} - Notes
                </DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Notes"
                        fullWidth
                        multiline
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add your notes about the event..."
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseNotesDialog}>Cancel</Button>
                    <Button onClick={handleSaveNotes} variant="contained" color="primary">
                        Save Notes
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default MyRegistrations; 