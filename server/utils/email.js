import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

export const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.CLIENT_URL}/verify/${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Verify Your FIU Campus Social Account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #081E3F;">Welcome to FIU Campus Social! 🐾</h2>
        <p>Thanks for joining the Panther community!</p>
        <p>Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background-color: #B6862C; color: white; padding: 12px 30px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">
          Or copy and paste this link into your browser:<br>
          <a href="${verificationUrl}">${verificationUrl}</a>
        </p>
        <p style="color: #666; font-size: 14px;">
          This link will expire in 24 hours.
        </p>
        <p style="color: #999; font-size: 12px;">
          If you didn't create this account, please ignore this email.
        </p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

export const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Reset Your FIU Campus Social Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #081E3F;">Password Reset Request 🔐</h2>
        <p>We received a request to reset your password for your FIU Campus Social account.</p>
        <p>Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background-color: #B6862C; color: white; padding: 12px 30px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">
          Or copy and paste this link into your browser:<br>
          <a href="${resetUrl}">${resetUrl}</a>
        </p>
        <p style="color: #666; font-size: 14px;">
          This link will expire in 1 hour.
        </p>
        <p style="color: #999; font-size: 12px;">
          If you didn't request a password reset, please ignore this email or contact support if you're concerned about your account security.
        </p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

export const sendTwoFactorCodeEmail = async (email, code) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your FIU Campus Social Login Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #081E3F;">Two-Factor Authentication Code 🔒</h2>
        <p>Your login verification code is:</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; 
                       background-color: #f5f5f5; padding: 15px 30px; border-radius: 8px;">
            ${code}
          </span>
        </div>
        <p style="color: #666; font-size: 14px;">
          This code will expire in 10 minutes.
        </p>
        <p style="color: #999; font-size: 12px;">
          If you didn't try to log in, someone may be trying to access your account. 
          Please secure your account by changing your password.
        </p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

export const sendAccountDeactivationEmail = async (email, fullName) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your FIU Campus Social Account Has Been Deactivated',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #081E3F;">Account Deactivated</h2>
        <p>Hi ${fullName},</p>
        <p>Your FIU Campus Social account has been deactivated as requested.</p>
        <p>What this means:</p>
        <ul style="color: #666;">
          <li>Your profile is no longer visible to other users</li>
          <li>You won't receive any notifications</li>
          <li>Your data is still preserved</li>
        </ul>
        <p>You can reactivate your account at any time by logging in.</p>
        <p style="color: #999; font-size: 12px;">
          If you didn't deactivate your account, please contact support immediately.
        </p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

export const sendAccountDeletionEmail = async (email, fullName, deletionDate) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your FIU Campus Social Account Is Scheduled for Deletion',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Account Deletion Scheduled</h2>
        <p>Hi ${fullName},</p>
        <p>Your FIU Campus Social account is scheduled to be permanently deleted on:</p>
        <div style="text-align: center; margin: 20px 0;">
          <strong style="font-size: 18px; color: #dc2626;">${deletionDate}</strong>
        </div>
        <p>After this date, all your data will be permanently removed and cannot be recovered.</p>
        <p style="color: #666;">
          If you change your mind, you can cancel the deletion by logging into your account 
          before the scheduled date.
        </p>
        <p style="color: #999; font-size: 12px;">
          If you didn't request account deletion, please contact support immediately.
        </p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

export const sendPasswordChangedEmail = async (email, fullName) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your FIU Campus Social Password Was Changed',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #081E3F;">Password Changed Successfully 🔐</h2>
        <p>Hi ${fullName},</p>
        <p>Your password has been successfully changed.</p>
        <p style="color: #666; font-size: 14px;">
          If you didn't make this change, please reset your password immediately and contact support.
        </p>
        <p style="color: #999; font-size: 12px; margin-top: 30px;">
          - The FIU Campus Social Team
        </p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};
