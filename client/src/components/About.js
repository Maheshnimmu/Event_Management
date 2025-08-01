import React from 'react';
import {
    Container,
    Typography,
    Box,
    Grid,
    Paper,
    Avatar,
    useTheme,
    Fade,
    Grow,
} from '@mui/material';
import {
    Event as EventIcon,
    School as SchoolIcon,
    Groups as GroupsIcon,
    Security as SecurityIcon,
} from '@mui/icons-material';

const About = () => {
    const theme = useTheme();

    const features = [
        {
            icon: <EventIcon sx={{ fontSize: 40 }} />,
            title: 'Event Management',
            description: 'Efficiently manage and organize college events with our comprehensive platform.',
        },
        {
            icon: <SchoolIcon sx={{ fontSize: 40 }} />,
            title: 'Student-Centric',
            description: 'Designed specifically for students to easily register and participate in events.',
        },
        {
            icon: <GroupsIcon sx={{ fontSize: 40 }} />,
            title: 'Team Collaboration',
            description: 'Support for team registrations and seamless team management.',
        },
        {
            icon: <SecurityIcon sx={{ fontSize: 40 }} />,
            title: 'Secure Platform',
            description: 'Your data is protected with industry-standard security measures.',
        },
    ];

    return (
        <Fade in={true} timeout={800}>
            <Container maxWidth="lg" sx={{ py: 8 }}>
                <Box sx={{ textAlign: 'center', mb: 8 }}>
                    <Typography
                        variant="h2"
                        component="h1"
                        gutterBottom
                        sx={{
                            fontWeight: 'bold',
                            color: theme.palette.primary.main,
                            mb: 2,
                        }}
                    >
                         EventManagement
                    </Typography>
                    <Typography
                        variant="h5"
                        color="text.secondary"
                        sx={{ maxWidth: '800px', mx: 'auto' }}
                    >
                        A comprehensive platform for managing college events, registrations, and team collaborations.
                    </Typography>
                </Box>

                <Grid container spacing={4} sx={{ mb: 8 }}>
                    {features.map((feature, index) => (
                        <Grid item xs={12} sm={6} md={3} key={index}>
                            <Grow in={true} timeout={index * 200}>
                                <Paper
                                    elevation={3}
                                    sx={{
                                        p: 4,
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        textAlign: 'center',
                                        borderRadius: 2,
                                        background: 'linear-gradient(145deg, #ffffff, #f0f0f0)',
                                        transition: 'transform 0.3s ease-in-out',
                                        '&:hover': {
                                            transform: 'translateY(-8px)',
                                        },
                                    }}
                                >
                                    <Avatar
                                        sx={{
                                            width: 80,
                                            height: 80,
                                            mb: 2,
                                            bgcolor: theme.palette.primary.main,
                                        }}
                                    >
                                        {feature.icon}
                                    </Avatar>
                                    <Typography variant="h6" gutterBottom>
                                        {feature.title}
                                    </Typography>
                                    <Typography color="text.secondary">
                                        {feature.description}
                                    </Typography>
                                </Paper>
                            </Grow>
                        </Grid>
                    ))}
                </Grid>

                <Box sx={{ textAlign: 'center', mb: 8 }}>
                    <Typography
                        variant="h4"
                        gutterBottom
                        sx={{
                            fontWeight: 'bold',
                            color: theme.palette.primary.main,
                            mb: 4,
                        }}
                    >
                        Our Mission
                    </Typography>
                    <Paper
                        elevation={3}
                        sx={{
                            p: 4,
                            borderRadius: 2,
                            background: 'linear-gradient(145deg, #ffffff, #f0f0f0)',
                            maxWidth: '800px',
                            mx: 'auto',
                        }}
                    >
                        <Typography variant="body1" paragraph>
                            At EventM, we're dedicated to revolutionizing the way college events are managed and experienced. Our platform brings together students, clubs, and departments in a seamless ecosystem designed to enhance event participation and organization.
                        </Typography>
                        <Typography variant="body1" paragraph>
                            We believe in creating an inclusive environment where every student has the opportunity to participate in events that interest them, while providing organizers with the tools they need to run successful events.
                        </Typography>
                    </Paper>
                </Box>

                <Box sx={{ textAlign: 'center' }}>
                    <Typography
                        variant="h4"
                        gutterBottom
                        sx={{
                            fontWeight: 'bold',
                            color: theme.palette.primary.main,
                            mb: 4,
                        }}
                    >
                        Contact Us
                    </Typography>
                    <Paper
                        elevation={3}
                        sx={{
                            p: 4,
                            borderRadius: 2,
                            background: 'linear-gradient(145deg, #ffffff, #f0f0f0)',
                            maxWidth: '600px',
                            mx: 'auto',
                        }}
                    >
                        <Typography variant="body1" paragraph>
                            Have questions or suggestions? We'd love to hear from you!
                        </Typography>
                        <Typography variant="body1" color="primary">
                            Email: support@eventm.com
                        </Typography>
                    </Paper>
                </Box>
            </Container>
        </Fade>
    );
};

export default About; 