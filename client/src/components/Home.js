import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';

const Home = () => {
    return (
        <Container maxWidth="lg">
            <Box sx={{ mt: 8, mb: 4 }}>
                <Paper elevation={3} sx={{ p: 4 }}>
                    <Typography variant="h3" component="h1" gutterBottom align="center">
                        Welcome to Event Management System
                    </Typography>
                    <Typography variant="h5" component="h2" gutterBottom align="center" color="text.secondary">
                        Streamline Your Event Management Process
                    </Typography>

                    <Box sx={{ mt: 4 }}>
                        <Typography variant="body1" paragraph>
                            Our Event Management System provides a comprehensive platform for:
                        </Typography>
                        <ul>
                            <li>Easy event registration and management</li>
                            <li>Efficient attendance tracking</li>
                            <li>Department-wise event organization</li>
                            <li>Seamless communication between stakeholders</li>
                        </ul>
                    </Box>

                    <Box sx={{ mt: 4 }}>
                        <Typography variant="h6" gutterBottom>
                            Key Features:
                        </Typography>
                        <Typography variant="body1" paragraph>
                            • Student Registration: Students can easily register for events and manage their participation
                        </Typography>
                        <Typography variant="body1" paragraph>
                            • Department Management: Departments can track attendance and manage events efficiently
                        </Typography>
                        <Typography variant="body1" paragraph>
                            • Real-time Updates: Stay informed with instant notifications and updates
                        </Typography>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
};

export default Home; 