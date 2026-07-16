import transporter from "./transporter.js";

const sendVerificationEmail = async (
    email,
    fullName,
    verificationUrl
) => {

    await transporter.sendMail({

        from: `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_USER}>`,

        to: email,

        subject: "Verify Your Email",

        html: `
            <div style="font-family:Arial,sans-serif">

                <h2>Welcome ${fullName}</h2>

                <p>
                    Thank you for registering at
                    <b>Aurevia Grand Palace</b>.
                </p>

                <p>
                    Please verify your email by clicking
                    the button below.
                </p>

                <a
                    href="${verificationUrl}"
                    style="
                    display:inline-block;
                    padding:12px 20px;
                    background:#b8860b;
                    color:white;
                    text-decoration:none;
                    border-radius:6px;
                    "
                >
                    Verify Email
                </a>

                <p>
                    This link will expire in
                    24 hours.
                </p>

            </div>
        `
    });

};

export default sendVerificationEmail;