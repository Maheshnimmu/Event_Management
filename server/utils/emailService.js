const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

const sendAttendanceNotification = async (to, eventName, status) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to,
            subject: `Attendance Update for ${eventName}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #1976d2;">Event Attendance Update</h2>
                    <p>Hello,</p>
                    <p>This is to inform you that your attendance for the event <strong>${eventName}</strong> has been ${status}.</p>
                    <p>If you have any questions or concerns, please contact the event organizers.</p>
                    <br>
                    <p>Best regards,<br>EventM Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Attendance notification email sent to ${to}`);
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};

module.exports = {
    sendAttendanceNotification
}; 