import dotenv from "dotenv";

dotenv.config({
    path: "./.env",
});

const { sendEmail } = await import("./services/email.service.js");

console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log(
    "EMAIL_PASSWORD loaded:",
    Boolean(process.env.EMAIL_PASSWORD)
);

const testEmail = async () => {
    try {
        await sendEmail({
            to: "YOUR_PERSONAL_EMAIL@gmail.com",
            subject: "ComplyGeM Email Service Test",
            html: `
                <h2>ComplyGeM Email Service</h2>
                <p>This is a test email from the ComplyGeM backend.</p>
                <p>Email service is working successfully.</p>
            `,
        });

        console.log("Test email sent successfully");
    } catch (error) {
        console.error("Test email failed:", error);
    }
};

testEmail();