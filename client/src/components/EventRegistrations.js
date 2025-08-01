import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Chip,
    Alert,
} from '@mui/material';
import axios from '../config/axios';

const EventRegistrations = ({ eventId }) => {
    const [registrations, setRegistrations] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedRegistration, setSelectedRegistration] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchRegistrations();
    }, [eventId]);

    const fetchRegistrations = async () => {
        try {
            console.log('Fetching registrations for event:', eventId);
            const response = await axios.get(`/events/${eventId}/registrations`);
            console.log('Registrations response:', response.data);
            setRegistrations(response.data);
        } catch (error) {
            console.error('Error fetching registrations:', error);
            console.error('Error details:', {
                message: error.message,
                response: error.response,
                status: error.response?.status,
                data: error.response?.data
            });
            setError('Failed to fetch registrations');
        }
    };

    const handleOpenDialog = (registration) => {
        setSelectedRegistration(registration);
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedRegistration(null);
        setError('');
        setSuccess('');
    };

    const handleUpdatePaymentStatus = async (status) => {
        try {
            await axios.patch(`/api/registrations/${selectedRegistration._id}/payment`, {
                paymentStatus: status
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setSuccess('Payment status updated successfully');
            handleCloseDialog();
            fetchRegistrations();
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to update payment status');
        }
    };

    const getPaymentStatusColor = (status) => {
        switch (status) {
            case 'completed':
                return 'success';
            case 'pending':
                return 'warning';
            default:
                return 'default';
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Event Registrations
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

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Team Name</TableCell>
                            <TableCell>Team Members</TableCell>
                            <TableCell>Payment Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {registrations.map((registration) => (
                            <TableRow key={registration._id}>
                                <TableCell>{registration.teamName}</TableCell>
                                <TableCell>
                                    {registration.teamMembers.map((member, index) => (
                                        <Box key={index} mb={1}>
                                            {member.name} ({member.rollno})
                                        </Box>
                                    ))}
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={registration.paymentStatus}
                                        color={getPaymentStatusColor(registration.paymentStatus)}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Button
                                        size="small"
                                        color="primary"
                                        onClick={() => handleOpenDialog(registration)}
                                        disabled={registration.paymentStatus === 'completed'}
                                    >
                                        Update Payment
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={openDialog} onClose={handleCloseDialog}>
                <DialogTitle>Update Payment Status</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="body1" gutterBottom>
                            Team: {selectedRegistration?.teamName}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                            Current Status: {selectedRegistration?.paymentStatus}
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button
                        onClick={() => handleUpdatePaymentStatus('completed')}
                        variant="contained"
                        color="primary"
                    >
                        Mark as Paid
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default EventRegistrations; 