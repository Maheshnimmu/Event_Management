// API base URL - will use environment variable in production
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';

// API endpoints
export const API_ENDPOINTS = {
    // Auth endpoints
    LOGIN: `${API_BASE_URL}/api/auth/login`,
    STUDENT_REGISTER: `${API_BASE_URL}/api/auth/students/register`,
    CLUB_REGISTER: `${API_BASE_URL}/api/auth/clubs/register`,

    // Event endpoints
    EVENTS: `${API_BASE_URL}/api/events`,
    EVENT_BY_ID: (id) => `${API_BASE_URL}/api/events/${id}`,
    CLUB_EVENTS: `${API_BASE_URL}/api/events/club`,

    // Registration endpoints
    REGISTRATIONS: `${API_BASE_URL}/api/registrations`,
    STUDENT_REGISTRATIONS: `${API_BASE_URL}/api/registrations/student`,
    REGISTRATION_BY_ID: (id) => `${API_BASE_URL}/api/registrations/${id}`,

    // Club endpoints
    CLUB_PROFILE: `${API_BASE_URL}/api/clubs/profile`,

    // Student endpoints
    STUDENT_PROFILE: `${API_BASE_URL}/api/students/profile`,

    // Department endpoints
    DEPARTMENT_PROFILE: `${API_BASE_URL}/api/departments/profile`,
    DEPARTMENT_ATTENDANCE: `${API_BASE_URL}/api/departments/attendance`
}; 