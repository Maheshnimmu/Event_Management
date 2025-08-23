import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import axios from '../config/axios';
import Toast from './Toast';
// changed one 
// changed twice
const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [role, setRole] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        studentId: '',
        department: '',
    });
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

    const showToast = (message, severity = 'success') => {
        setToast({ open: true, message, severity });
    };

    const handleCloseToast = () => {
        setToast({ ...toast, open: false });
    };

    const handleRoleChange = (event) => {
        setRole(event.target.value);
        setIsRegistering(false);
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            if (isRegistering) {
                const response = await axios.post('/auth/students/register', {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    studentId: formData.studentId,
                    department: formData.department
                });
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                showToast('Registration successful!', 'success');
                navigate('/student/dashboard');
            } else {
                const response = await login(formData.email, formData.password, role);
                // Store department information for department users
                if (role === 'department') {
                    localStorage.setItem('department', response.user.department);
                }
                showToast('Login successful!', 'success');
                // Redirect based on role
                if (role === 'club') {
                    navigate('/club/dashboard');
                } else if (role === 'student') {
                    navigate('/student/dashboard');
                } else if (role === 'department') {
                    navigate('/department/dashboard');
                }
            }
        } catch (err) {
            showToast(err.response?.data?.message || 'An error occurred', 'error');
        }
    };

    return (
        <Container maxWidth="sm">
            <Toast
                open={toast.open}
                handleClose={handleCloseToast}
                message={toast.message}
                severity={toast.severity}
            />

            <Paper elevation={3} sx={{ p: 4, mt: 8 }}>
                <Typography variant="h4" component="h1" gutterBottom align="center">
                    {isRegistering ? 'Register' : 'Login'}
                </Typography>

                <form onSubmit={handleSubmit}>
                    <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>Role</InputLabel>
                        <Select
                            value={role}
                            label="Role"
                            onChange={handleRoleChange}
                            required
                        >
                            <MenuItem value="student">Student</MenuItem>
                            <MenuItem value="club">Club</MenuItem>
                            <MenuItem value="department">Department</MenuItem>
                        </Select>
                    </FormControl>

                    <TextField
                        fullWidth
                        label="Email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        fullWidth
                        label="Password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                        sx={{ mb: 2 }}
                    />

                    {isRegistering && (
                        <>
                            <TextField
                                fullWidth
                                label="Name"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                fullWidth
                                label="Student ID"
                                name="studentId"
                                value={formData.studentId}
                                onChange={handleInputChange}
                                required
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                fullWidth
                                label="Department"
                                name="department"
                                value={formData.department}
                                onChange={handleInputChange}
                                required
                                sx={{ mb: 2 }}
                            />
                        </>
                    )}

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            size="large"
                        >
                            {isRegistering ? 'Register' : 'Login'}
                        </Button>

                        {role === 'student' && !isRegistering && (
                            <Button
                                variant="text"
                                onClick={() => setIsRegistering(true)}
                                fullWidth
                            >
                                Don't have an account? Register
                            </Button>
                        )}

                        {isRegistering && (
                            <Button
                                variant="text"
                                onClick={() => setIsRegistering(false)}
                                fullWidth
                            >
                                Already have an account? Login
                            </Button>
                        )}
                    </Box>
                </form>
            </Paper>
        </Container>
    );
};

export default Login; 