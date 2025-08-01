import React from 'react';
import { Snackbar, Alert } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledSnackbar = styled(Snackbar)(({ theme }) => ({
    '& .MuiAlert-root': {
        width: '100%',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        '&.MuiAlert-standardSuccess': {
            backgroundColor: '#4caf50',
            color: 'white',
        },
        '&.MuiAlert-standardError': {
            backgroundColor: '#f44336',
            color: 'white',
        },
        '&.MuiAlert-standardWarning': {
            backgroundColor: '#ff9800',
            color: 'white',
        },
        '&.MuiAlert-standardInfo': {
            backgroundColor: '#2196f3',
            color: 'white',
        },
    },
}));

const Toast = ({ open, handleClose, message, severity = 'success' }) => {
    return (
        <StyledSnackbar
            open={open}
            autoHideDuration={3000}
            onClose={handleClose}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
            <Alert
                onClose={handleClose}
                severity={severity}
                variant="filled"
                sx={{ width: '100%' }}
            >
                {message}
            </Alert>
        </StyledSnackbar>
    );
};

export default Toast; 