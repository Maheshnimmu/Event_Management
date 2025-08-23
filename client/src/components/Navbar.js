import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    IconButton,
    Menu,
    MenuItem,
    Box,
    useTheme,
    useMediaQuery,
    Drawer,
    List,
    ListItem,
    ListItemText,
    Avatar,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';
import Toast from './Toast';
// Remove toggle feature
const Navbar = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

    const showToast = (message, severity = 'success') => {
        setToast({ open: true, message, severity });
    };

    const handleCloseToast = () => {
        setToast({ ...toast, open: false });
    };

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        logout();
        handleClose();
        showToast('Logged out successfully', 'success');
        navigate('/home');
    };

    const getInitials = (name) => {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    };

    const publicMenuItems = [
        { text: 'Home', path: '/home' },
        { text: 'Events', path: '/events' },
        { text: 'About', path: '/about' },
    ];

    const drawer = (
        <List>
            {publicMenuItems.map((item) => (
                <ListItem
                    button
                    key={item.text}
                    component={RouterLink}
                    to={item.path}
                    onClick={handleDrawerToggle}
                >
                    <ListItemText primary={item.text} />
                </ListItem>
            ))}
        </List>
    );

    return (
        <AppBar position="static" sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
            <Toast
                open={toast.open}
                handleClose={handleCloseToast}
                message={toast.message}
                severity={toast.severity}
            />

            <Toolbar>
                <IconButton
                    color="inherit"
                    edge="start"
                    onClick={handleDrawerToggle}
                    sx={{ mr: 2, display: { sm: 'none' } }}
                >
                    <MenuIcon />
                </IconButton>

                <Typography
                    variant="h6"
                    component={RouterLink}
                    to="/home"
                    sx={{
                        flexGrow: 1,
                        textDecoration: 'none',
                        color: 'inherit',
                    }}
                >
                    Event Management System
                </Typography>

                {isMobile ? (
                    <Drawer
                        variant="temporary"
                        anchor="left"
                        open={mobileOpen}
                        onClose={handleDrawerToggle}
                        ModalProps={{
                            keepMounted: true,
                        }}
                    >
                        {drawer}
                    </Drawer>
                ) : (
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {publicMenuItems.map((item) => (
                            <Button
                                key={item.text}
                                color="inherit"
                                component={RouterLink}
                                to={item.path}
                            >
                                {item.text}
                            </Button>
                        ))}
                    </Box>
                )}

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {children}
                    {user ? (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="body1" sx={{ mr: 2 }}>
                                {user.name || 'User'}
                            </Typography>
                            <IconButton
                                onClick={handleMenu}
                                color="inherit"
                            >
                                <Avatar sx={{ bgcolor: 'secondary.main' }}>
                                    {getInitials(user.name)}
                                </Avatar>
                            </IconButton>
                            <Menu
                                anchorEl={anchorEl}
                                open={Boolean(anchorEl)}
                                onClose={handleClose}
                            >
                                {user.role === 'student' && (
                                    <>
                                        <MenuItem onClick={() => {
                                            handleClose();
                                            navigate('/student/dashboard');
                                        }}>
                                            Dashboard
                                        </MenuItem>
                                        <MenuItem onClick={() => {
                                            handleClose();
                                            navigate('/my-registrations');
                                        }}>
                                            My Registrations
                                        </MenuItem>
                                    </>
                                )}
                                {user.role === 'club' && (
                                    <MenuItem onClick={() => {
                                        handleClose();
                                        navigate('/club/dashboard');
                                    }}>
                                        Dashboard
                                    </MenuItem>
                                )}
                                {user.role === 'department' && (
                                    <MenuItem onClick={() => {
                                        handleClose();
                                        navigate('/department/dashboard');
                                    }}>
                                        Dashboard
                                    </MenuItem>
                                )}
                                <MenuItem onClick={handleLogout}>Logout</MenuItem>
                            </Menu>
                        </Box>
                    ) : (
                        <>
                            <Button color="inherit" component={RouterLink} to="/login">
                                Login
                            </Button>
                            <Button color="inherit" component={RouterLink} to="/register">
                                Register
                            </Button>
                        </>
                    )}
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar; 