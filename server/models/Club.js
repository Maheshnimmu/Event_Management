const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const clubSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    facultyAdvisor: {
        name: String,
        email: String
    },
    members: [{
        studentId: String,
        role: {
            type: String,
            enum: ['member', 'officer', 'admin'],
            default: 'member'
        }
    }],
    role: {
        type: String,
        default: 'club'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    collection: 'clubs' // Explicitly specify the collection name
});

// Hash password before saving
clubSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
clubSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

const Club = mongoose.model('Club', clubSchema);

module.exports = Club; 