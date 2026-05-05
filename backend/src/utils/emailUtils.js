const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Check if email credentials are provided and not placeholders
    const isPlaceholder =
        !process.env.EMAIL_USER ||
        !process.env.EMAIL_PASS ||
        process.env.EMAIL_USER.includes('your-email') ||
        process.env.EMAIL_PASS.includes('your-app-password');

    if (isPlaceholder) {
        console.log('--------------------------------------------------');
        console.log('MOCK EMAIL SENT (Email credentials are missing or placeholders)');
        console.log(`To: ${options.email}`);
        console.log(`Subject: ${options.subject}`);
        console.log(`Message: ${options.message}`);
        console.log('--------------------------------------------------');
        return; // Success simulation
    }

    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
        port: process.env.EMAIL_PORT || 2525,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: `RideSmart Bus <${process.env.EMAIL_FROM || 'noreply@ridesmart.com'}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html
    };

    await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
