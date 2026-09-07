import nodemailer from "nodemailer";

const createTransporter = () => {
    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
        },
    });
};

const sendEmail = async ({ to, subject, html }) => {
    try {
        const transporter = createTransporter();

        const info = await transporter.sendMail({
            from: `"ComplyGeM" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });

        console.log("Email sent:", info.messageId);

        return info;
    } catch (error) {
        console.error("Email sending failed:", error);
        throw error;
    }
};

const sendVerificationEmail = async ({
    email,
    name,
    verificationUrl,
}) => {
    return sendEmail({
        to: email,
        subject: "Verify your ComplyGeM account",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #111827;">

                <h2 style="margin-bottom: 16px;">
                    Welcome to ComplyGeM, ${name}!
                </h2>

                <p>
                    Thank you for registering with ComplyGeM.
                </p>

                <p>
                    Please verify your email address to activate your account.
                </p>

                <a
                    href="${verificationUrl}"
                    style="
                        display: inline-block;
                        margin: 16px 0;
                        padding: 12px 20px;
                        background: #2563eb;
                        color: #ffffff;
                        text-decoration: none;
                        border-radius: 6px;
                    "
                >
                    Verify Email
                </a>

                <p>
                    This verification link will expire soon.
                </p>

                <p style="margin-top: 24px;">
                    If you did not create this account, you can safely ignore this email.
                </p>

                <p style="margin-top: 24px;">
                    Regards,<br />
                    <strong>ComplyGeM Team</strong>
                </p>

            </div>
        `,
    });
};

const sendPasswordResetEmail = async ({
    email,
    name,
    resetUrl,
}) => {
    return sendEmail({
        to: email,
        subject: "Reset your ComplyGeM password",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #111827;">

                <h2 style="margin-bottom: 16px;">
                    Password Reset Request
                </h2>

                <p>
                    Hello ${name || "User"},
                </p>

                <p>
                    We received a request to reset your ComplyGeM account password.
                </p>

                <p>
                    Click the button below to create a new password.
                </p>

                <a
                    href="${resetUrl}"
                    style="
                        display: inline-block;
                        margin: 16px 0;
                        padding: 12px 20px;
                        background: #2563eb;
                        color: #ffffff;
                        text-decoration: none;
                        border-radius: 6px;
                    "
                >
                    Reset Password
                </a>

                <p>
                    This password reset link will expire in 15 minutes.
                </p>

                <p>
                    If you did not request a password reset, you can safely ignore this email.
                </p>

                <p style="margin-top: 24px;">
                    Regards,<br />
                    <strong>ComplyGeM Team</strong>
                </p>

            </div>
        `,
    });
};

export {
    sendEmail,
    sendVerificationEmail,
    sendPasswordResetEmail,
};