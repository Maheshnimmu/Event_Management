import React, { useState } from 'react';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Paper,
    Stepper,
    Step,
    StepLabel,
    Fade,
    Grow,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import axios from '../config/axios';
import { useNavigate } from 'react-router-dom';
import Toast from './Toast';

const Register = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [activeStep, setActiveStep] = useState(0);
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
    const departments = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
    const [formData, setFormData] = useState({
        role: '',
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        // Student specific fields
        studentId: '',
        department: '',
    });

    const showToast = (message, severity = 'success') => {
        setToast({ open: true, message, severity });
    };

    const handleCloseToast = () => {
        setToast({ ...toast, open: false });
    };

    const steps = ['Select Role', 'Account Details', 'Additional Information'];

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleNext = () => {
        if (activeStep === 0 && !formData.role) {
            showToast('Please select a role', 'error');
            return;
        }
        if (activeStep === 1) {
            if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
                showToast('Please fill in all fields', 'error');
                return;
            }
            if (formData.password !== formData.confirmPassword) {
                showToast('Passwords do not match', 'error');
                return;
            }
        }
        setActiveStep((prevStep) => prevStep + 1);
    };

    const handleBack = () => {
        setActiveStep((prevStep) => prevStep - 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('/auth/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
                studentId: formData.studentId,
                department: formData.department
            });
            showToast('Registration successful!', 'success');
            navigate('/login');
        } catch (error) {
            showToast(error.response?.data?.message || 'Registration failed', 'error');
        }
    };

    const renderStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <Grow in={true} timeout={500}>
                        <FormControl fullWidth margin="normal" sx={{ mt: 4 }}>
                            <InputLabel>Role</InputLabel>
                            <Select
                                name="role"
                                value={formData.role}
                                onChange={handleInputChange}
                                label="Role"
                                sx={{
                                    '& .MuiSelect-select': {
                                        padding: '12px 14px',
                                    },
                                }}
                            >
                                <MenuItem value="student">Student</MenuItem>
                            </Select>
                        </FormControl>
                    </Grow>
                );
            case 1:
                return (
                    <Grow in={true} timeout={500}>
                        <Box sx={{ mt: 2 }}>
                            <TextField
                                fullWidth
                                label="Name"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                margin="normal"
                                required
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        '&:hover fieldset': {
                                            borderColor: theme.palette.primary.main,
                                        },
                                    },
                                }}
                            />
                            <TextField
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                margin="normal"
                                required
                            />
                            <TextField
                                fullWidth
                                label="Password"
                                name="password"
                                type="password"
                                value={formData.password}
                                onChange={handleInputChange}
                                margin="normal"
                                required
                            />
                            <TextField
                                fullWidth
                                label="Confirm Password"
                                name="confirmPassword"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={handleInputChange}
                                margin="normal"
                                required
                            />
                        </Box>
                    </Grow>
                );
            case 2:
                return (
                    <Grow in={true} timeout={500}>
                        <Box sx={{ mt: 2 }}>
                            <TextField
                                fullWidth
                                label="Student ID"
                                name="studentId"
                                value={formData.studentId}
                                onChange={handleInputChange}
                                margin="normal"
                                required
                            />
                            <FormControl fullWidth margin="normal" required>
                                <InputLabel>Department</InputLabel>
                                <Select
                                    name="department"
                                    value={formData.department}
                                    onChange={handleInputChange}
                                    label="Department"
                                >
                                    {departments.map((dept) => (
                                        <MenuItem key={dept} value={dept}>
                                            {dept}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>
                    </Grow>
                );
            default:
                return null;
        }
    };

    return (
        <Fade in={true} timeout={800}>
            <Container maxWidth="sm">
                <Toast
                    open={toast.open}
                    handleClose={handleCloseToast}
                    message={toast.message}
                    severity={toast.severity}
                />

                <Paper elevation={3} sx={{ p: 4, mt: 8, mb: 4 }}>
                    <Typography variant="h4" component="h1" gutterBottom align="center">
                        Register
                    </Typography>

                    <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    <form onSubmit={handleSubmit}>
                        {renderStepContent(activeStep)}

                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            mt: 4,
                            gap: 2,
                        }}>
                            <Button
                                onClick={handleBack}
                                disabled={activeStep === 0}
                                variant="outlined"
                                sx={{
                                    flex: 1,
                                    py: 1.5,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontSize: '1rem',
                                }}
                            >
                                Back
                            </Button>
                            {activeStep === steps.length - 1 ? (
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                    sx={{
                                        flex: 1,
                                        py: 1.5,
                                        borderRadius: 2,
                                        textTransform: 'none',
                                        fontSize: '1rem',
                                        boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)',
                                        '&:hover': {
                                            boxShadow: '0 6px 20px rgba(0,118,255,0.23)',
                                        },
                                    }}
                                >
                                    Register
                                </Button>
                            ) : (
                                <Button
                                    onClick={handleNext}
                                    variant="contained"
                                    color="primary"
                                    sx={{
                                        flex: 1,
                                        py: 1.5,
                                        borderRadius: 2,
                                        textTransform: 'none',
                                        fontSize: '1rem',
                                        boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)',
                                        '&:hover': {
                                            boxShadow: '0 6px 20px rgba(0,118,255,0.23)',
                                        },
                                    }}
                                >
                                    Next
                                </Button>
                            )}
                        </Box>
                    </form>
                </Paper>
            </Container>
        </Fade>
    );
};

export default Register; 