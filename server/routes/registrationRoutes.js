const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { auth, checkRole } = require('../middleware/auth');

// Register for an event (Student only)
router.post('/:eventId', auth, checkRole(['student']), async (req, res) => {
    try {
        const event = await Event.findById(req.params.eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if event is still open for registration
        if (event.status !== 'upcoming') {
            return res.status(400).json({ message: 'Event registration is closed' });
        }

        // Check team size
        if (req.body.teamMembers.length > event.teamSize) {
            return res.status(400).json({
                message: `Team size cannot exceed ${event.teamSize} members`
            });
        }

        // Check if student is already registered
        const existingRegistration = await Registration.findOne({
            eventId: req.params.eventId,
            studentId: req.user._id
        });
        if (existingRegistration) {
            return res.status(400).json({ message: 'You are already registered for this event' });
        }

        // Store event details for future reference
        const eventDetails = {
            eventName: event.eventName,
            date: event.date,
            description: event.description,
            fee: event.fee,
            status: event.status,
            teamSize: event.teamSize,
            registrationsCount: event.registrationsCount,
            totalFeesCollected: event.totalFeesCollected,
            isStarted: event.isStarted
        };

        const registration = new Registration({
            eventId: req.params.eventId,
            studentId: req.user._id,
            teamName: req.body.teamName,
            teamLeaderEmail: req.body.teamLeaderEmail,
            teamMembers: req.body.teamMembers.map(member => ({
                name: member.name,
                rollno: member.rollno,
                department: member.department
            })),
            eventDetails: eventDetails
        });

        await registration.save();

        // Update event registration count
        event.registrationsCount += 1;
        await event.save();

        // Populate the response with event details
        const populatedRegistration = await Registration.findById(registration._id)
            .populate('eventId', 'eventName date description fee status')
            .populate('studentId', 'name studentId department');

        res.status(201).json(populatedRegistration);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: 'Duplicate roll numbers found in team members'
            });
        }
        res.status(500).json({ message: error.message });
    }
});

// Get student's registrations
router.get('/student', auth, checkRole(['student']), async (req, res) => {
    try {
        const registrations = await Registration.find({ studentId: req.user._id })
            .populate('eventId', 'eventName date description fee status teamSize registrationsCount totalFeesCollected isStarted')
            .populate('studentId', 'name studentId department')
            .sort({ createdAt: -1 });

        if (!registrations || registrations.length === 0) {
            return res.json([]);
        }

        // Process registrations to ensure event details are always available
        const processedRegistrations = registrations.map(registration => {
            const registrationObj = registration.toObject();

            // If both eventId and eventDetails are missing, create a default event object
            if (!registrationObj.eventId && !registrationObj.eventDetails) {
                registrationObj.eventDetails = {
                    eventName: `Event ${registrationObj.teamName}`,
                    date: registrationObj.createdAt,
                    description: 'Event details not available',
                    fee: 0,
                    status: 'completed',
                    teamSize: registrationObj.teamMembers.length,
                    registrationsCount: 0,
                    totalFeesCollected: 0,
                    isStarted: false
                };
            }

            // If eventId exists but eventDetails is missing, store current event details
            if (registrationObj.eventId && !registrationObj.eventDetails) {
                registrationObj.eventDetails = {
                    eventName: registrationObj.eventId.eventName,
                    date: registrationObj.eventId.date,
                    description: registrationObj.eventId.description,
                    fee: registrationObj.eventId.fee,
                    status: registrationObj.eventId.status,
                    teamSize: registrationObj.eventId.teamSize,
                    registrationsCount: registrationObj.eventId.registrationsCount,
                    totalFeesCollected: registrationObj.eventId.totalFeesCollected,
                    isStarted: registrationObj.eventId.isStarted
                };
            }

            // Ensure eventId is always available
            if (!registrationObj.eventId) {
                registrationObj.eventId = registrationObj.eventDetails;
            }

            return registrationObj;
        });

        res.json(processedRegistrations);
    } catch (error) {
        console.error('Error fetching student registrations:', error);
        res.status(500).json({ message: 'Error fetching registrations' });
    }
});

// Update payment status (Club only)
router.patch('/:id/payment', auth, checkRole(['club']), async (req, res) => {
    try {
        const registration = await Registration.findById(req.params.id)
            .populate('eventId');

        if (!registration) {
            return res.status(404).json({ message: 'Registration not found' });
        }

        // Verify the event belongs to the club
        if (registration.eventId.clubId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        registration.paymentStatus = req.body.paymentStatus;
        await registration.save();

        // Update total fees collected if payment is completed
        if (req.body.paymentStatus === 'completed') {
            registration.eventId.totalFeesCollected += registration.eventId.fee;
            await registration.eventId.save();
        }

        res.json(registration);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update notes for a registration (Student only)
router.patch('/:id/notes', auth, checkRole(['student']), async (req, res) => {
    try {
        const registration = await Registration.findById(req.params.id);

        if (!registration) {
            return res.status(404).json({ message: 'Registration not found' });
        }

        // Verify the registration belongs to the student
        if (registration.studentId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Verify the event is completed
        const event = await Event.findById(registration.eventId);
        if (!event || event.status !== 'completed') {
            return res.status(400).json({ message: 'Cannot add notes for an incomplete event' });
        }

        registration.notes = req.body.notes;
        await registration.save();

        res.json(registration);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router; 