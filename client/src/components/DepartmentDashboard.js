import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Box,
    CircularProgress,
    Alert
} from '@mui/material';
import axios from '../config/axios';

const DepartmentDashboard = () => {
    const [attendanceData, setAttendanceData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAttendanceData();
    }, []);

    const fetchAttendanceData = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user || !user.department) {
                setError('Please log in again to access department information');
                setLoading(false);
                return;
            }

            const response = await axios.get(`/events/department/${user.department}/attendance`);
            setAttendanceData(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching attendance:', error);
            setError(error.response?.data?.message || 'Failed to fetch attendance data. Please try again later.');
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
                Department Attendance Records
            </Typography>
            <Grid container spacing={3}>
                {attendanceData.length === 0 ? (
                    <Grid item xs={12}>
                        <Alert severity="info">
                            No attendance records found for your department.
                        </Alert>
                    </Grid>
                ) : (
                    attendanceData.map((record) => (
                        <Grid item xs={12} key={record._id}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>
                                        {record.eventName}
                                    </Typography>
                                    <Typography color="textSecondary" gutterBottom>
                                        Date: {new Date(record.date).toLocaleDateString()}
                                    </Typography>
                                    <TableContainer component={Paper}>
                                        <Table>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>Student Name</TableCell>
                                                    <TableCell>Roll Number</TableCell>
                                                    <TableCell>Team Name</TableCell>
                                                    <TableCell>Status</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {record.students.map((student, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell>{student.name}</TableCell>
                                                        <TableCell>{student.rollno}</TableCell>
                                                        <TableCell>{student.teamName}</TableCell>
                                                        <TableCell>
                                                            <Chip
                                                                label={student.isPresent ? 'Present' : 'Absent'}
                                                                color={student.isPresent ? 'success' : 'error'}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))
                )}
            </Grid>
        </Container>
    );
};

export default DepartmentDashboard; 