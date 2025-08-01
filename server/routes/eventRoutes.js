const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const DepartmentAttendance = require('../models/DepartmentAttendance');
const { auth, checkRole } = require('../middleware/auth');
const Department = require('../models/Department');

// Create new event (Club only)
router.post('/', auth, checkRole(['club']), async (req, res) => {
    try {
        const event = new Event({
            ...req.body,
            clubId: req.user._id
        });
        await event.save();
        res.status(201).json(event);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get all events for a club
router.get('/club', auth, checkRole(['club']), async (req, res) => {
    try {
        const events = await Event.find({ clubId: req.user._id })
            .sort({ date: 1 });

        // Get registration and attendance statistics for each event
        const eventsWithStats = await Promise.all(events.map(async (event) => {
            const registrations = await Registration.find({ eventId: event._id });
            const totalRegistrations = registrations.length;

            // Calculate total team members (including team leader)
            const totalParticipants = registrations.reduce((total, reg) => {
                return total + (reg.teamMembers?.length || 0) + 1; // +1 for team leader
            }, 0);

            // Calculate present participants if attendance is marked
            let presentParticipants = 0;
            if (event.attendance) {
                presentParticipants = event.attendance.reduce((total, team) => {
                    return total + team.members.filter(member => member.isPresent).length;
                }, 0);
            }

            const eventObj = event.toObject();
            return {
                ...eventObj,
                totalRegistrations,
                totalParticipants,
                presentParticipants,
                attendancePercentage: totalParticipants > 0
                    ? Math.round((presentParticipants / totalParticipants) * 100)
                    : 0
            };
        }));

        res.json(eventsWithStats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all events (public route)
router.get('/', async (req, res) => {
    try {
        const events = await Event.find()
            .populate('clubId', 'name')
            .sort({ date: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get event details
router.get('/:id', auth, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id)
            .populate('clubId', 'name description category')
            .lean();

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Add any additional event details needed
        const eventDetails = {
            ...event,
            registrationsCount: event.registrationsCount || 0,
            totalFeesCollected: event.totalFeesCollected || 0,
            isStarted: event.isStarted || false,
            status: event.status || 'upcoming'
        };

        res.json(eventDetails);
    } catch (error) {
        console.error('Error fetching event details:', error);
        res.status(500).json({ message: 'Error fetching event details' });
    }
});

// Update event
router.put('/:id', auth, checkRole(['club']), async (req, res) => {
    try {
        const event = await Event.findOne({
            _id: req.params.id,
            clubId: req.user._id
        });
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        Object.assign(event, req.body);
        await event.save();
        res.json(event);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete event
router.delete('/:id', auth, checkRole(['club']), async (req, res) => {
    try {
        const event = await Event.findOneAndDelete({
            _id: req.params.id,
            clubId: req.user._id
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Delete associated department attendance records
        await DepartmentAttendance.deleteMany({ eventId: event._id });

        // Update all registrations for this event
        await Registration.updateMany(
            { eventId: event._id },
            {
                $set: {
                    'eventDetails.status': 'deleted',
                    'eventDetails.eventName': `${event.eventName} (Deleted)`
                }
            }
        );

        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get registrations for an event (Club only)
router.get('/:id/registrations', auth, checkRole(['club']), async (req, res) => {
    try {
        console.log('Fetching registrations for event:', req.params.id);
        console.log('User ID:', req.user._id);

        const event = await Event.findOne({
            _id: req.params.id,
            clubId: req.user._id
        });

        if (!event) {
            console.log('Event not found or not owned by this club');
            return res.status(404).json({ message: 'Event not found' });
        }

        console.log('Event found:', event._id);

        const registrations = await Registration.find({ eventId: req.params.id })
            .populate('studentId', 'name studentId department')
            .populate('eventId', 'eventName date description fee status')
            .sort({ createdAt: -1 });

        console.log('Found registrations:', registrations.length);

        if (!registrations || registrations.length === 0) {
            return res.json([]);
        }

        // Process registrations to ensure all required data is available
        const processedRegistrations = registrations.map(registration => {
            const registrationObj = registration.toObject();

            // Ensure teamMembers is properly formatted
            if (!registrationObj.teamMembers || !Array.isArray(registrationObj.teamMembers)) {
                registrationObj.teamMembers = [];
            }

            return registrationObj;
        });

        res.json(processedRegistrations);
    } catch (error) {
        console.error('Error fetching registrations:', error);
        res.status(500).json({ message: 'Failed to fetch registrations: ' + error.message });
    }
});

// Start event (Club only)
router.post('/:id/start', auth, checkRole(['club']), async (req, res) => {
    try {
        const event = await Event.findOne({
            _id: req.params.id,
            clubId: req.user._id
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if event is within 24 hours
        const now = new Date();
        const eventDate = new Date(event.date);
        const hoursDiff = (eventDate - now) / (1000 * 60 * 60);

        if (hoursDiff > 24) {
            return res.status(400).json({ message: 'Event can only be started within 24 hours of the event date' });
        }

        event.isStarted = true;
        event.status = 'ongoing';
        await event.save();

        res.json(event);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Mark attendance (Club only)
router.post('/:id/attendance', auth, checkRole(['club']), async (req, res) => {
    try {
        const event = await Event.findOne({
            _id: req.params.id,
            clubId: req.user._id
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (!event.isStarted) {
            return res.status(400).json({ message: 'Event must be started before marking attendance' });
        }

        const { attendance } = req.body;

        if (!attendance || !Array.isArray(attendance)) {
            return res.status(400).json({ message: 'Invalid attendance data format' });
        }

        // Validate attendance data
        for (const team of attendance) {
            if (!team.teamName || !Array.isArray(team.members)) {
                return res.status(400).json({ message: 'Invalid team data format' });
            }

            for (const member of team.members) {
                if (!member.name || !member.rollno || !member.department) {
                    return res.status(400).json({ message: 'Invalid member data format' });
                }
            }
        }

        event.attendance = attendance;
        event.status = 'completed';
        await event.save();

        // Create department-specific attendance records
        const departmentAttendanceMap = new Map();

        // Group students by department
        attendance.forEach(team => {
            team.members.forEach(member => {
                if (!departmentAttendanceMap.has(member.department)) {
                    departmentAttendanceMap.set(member.department, {
                        department: member.department,
                        eventId: event._id,
                        eventName: event.eventName,
                        date: event.date,
                        students: []
                    });
                }
                departmentAttendanceMap.get(member.department).students.push({
                    name: member.name,
                    rollno: member.rollno,
                    teamName: team.teamName,
                    isPresent: member.isPresent
                });
            });
        });

        // Save department attendance records
        await Promise.all(
            Array.from(departmentAttendanceMap.values()).map(record =>
                DepartmentAttendance.findOneAndUpdate(
                    { department: record.department, eventId: record.eventId },
                    record,
                    { upsert: true, new: true }
                )
            )
        );

        res.json({ message: 'Attendance marked successfully', event });
    } catch (error) {
        console.error('Error marking attendance:', error);
        res.status(500).json({ message: 'Failed to mark attendance. Please try again.' });
    }
});

// Get department attendance (Department only)
router.get('/department/:department/attendance', auth, checkRole(['department']), async (req, res) => {
    try {
        const departmentCode = req.params.department;

        // Get the department user's code
        const departmentUser = await Department.findById(req.user._id);
        if (!departmentUser) {
            return res.status(404).json({ message: 'Department user not found' });
        }

        // Verify that the requesting department matches the requested department code
        if (departmentUser.code !== departmentCode) {
            return res.status(403).json({ message: 'Not authorized to view this department\'s attendance' });
        }

        // Get all events that have attendance marked
        const events = await Event.find({
            status: 'completed',
            'attendance.members.department': departmentCode
        }).sort({ date: -1 });

        // Format the attendance data for the department
        const departmentAttendance = events.map(event => {
            const departmentStudents = event.attendance
                .flatMap(team => team.members)
                .filter(member => member.department === departmentCode)
                .sort((a, b) => a.rollno.localeCompare(b.rollno, undefined, { numeric: true }));

            return {
                eventId: event._id,
                eventName: event.eventName,
                date: event.date,
                students: departmentStudents.map(student => ({
                    name: student.name,
                    rollno: student.rollno,
                    teamName: event.attendance.find(team =>
                        team.members.some(m => m.rollno === student.rollno)
                    )?.teamName,
                    isPresent: student.isPresent
                }))
            };
        });

        res.json(departmentAttendance);
    } catch (error) {
        console.error('Error fetching department attendance:', error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router; 