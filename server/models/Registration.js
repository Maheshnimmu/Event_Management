const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    rollno: {
        type: String,
        required: true,
        trim: true
    },
    department: {
        type: String,
        required: true,
        enum: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL']
    },
    isPresent: {
        type: Boolean,
        default: false
    }
});

const registrationSchema = new mongoose.Schema({
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    teamName: {
        type: String,
        required: true,
        trim: true
    },
    teamLeaderEmail: {
        type: String,
        required: true,
        trim: true
    },
    teamMembers: [teamMemberSchema],
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    },
    eventDetails: {
        eventName: String,
        date: Date,
        description: String,
        fee: Number,
        status: String,
        teamSize: Number,
        registrationsCount: Number,
        totalFeesCollected: Number,
        isStarted: Boolean
    },
    attendance: {
        marked: {
            type: Boolean,
            default: false
        },
        markedAt: Date
    },
    notes: {
        type: String,
        trim: true,
        default: ''
    }
}, {
    timestamps: true
});

// Ensure unique roll numbers per event
registrationSchema.index({ eventId: 1, 'teamMembers.rollno': 1 }, { unique: true });

// Ensure unique roll numbers within a team
registrationSchema.pre('save', function (next) {
    const rollnos = this.teamMembers.map(member => member.rollno);
    const uniqueRollnos = new Set(rollnos);
    if (rollnos.length !== uniqueRollnos.size) {
        next(new Error('Duplicate roll numbers found in team members'));
    }
    next();
});

const Registration = mongoose.model('Registration', registrationSchema);

module.exports = Registration; 