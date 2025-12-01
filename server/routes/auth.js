import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';
import { 
  sendVerificationEmail, 
  sendPasswordResetEmail,
  sendTwoFactorCodeEmail,
  sendAccountDeactivationEmail,
  sendAccountDeletionEmail,
  sendPasswordChangedEmail
} from '../utils/email.js';

const router = express.Router(); 

// Temporary storage for 2FA codes (in production, use Redis)
const twoFactorCodes = new Map();

// Token expiration times
const ACCESS_TOKEN_EXPIRY = '15m';  // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d';   // 7 days

// Helper function to generate 6-digit code
const generateTwoFactorCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Helper function to generate tokens
const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId, type: 'access' },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );
  
  const refreshToken = jwt.sign(
    { userId, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );
  
  return { accessToken, refreshToken };
};

// ===========================================
// SIGNUP ENDPOINT
// ===========================================
router.post('/signup', async (req, res) => {
  try {
    console.log('Signup request received:', req.body);
    
    const { email, password, full_name, user_name, panther_ID } = req.body;

    // Validate FIU email
    if (!email.endsWith('@fiu.edu')) {
      return res.status(400).json({ 
        error: 'Must use a valid FIU email address (@fiu.edu)' 
      });
    }

    // Validate Panther ID (7 digits)
    const pantherIdStr = panther_ID.toString();
    if (!/^\d{7}$/.test(pantherIdStr)) {
      return res.status(400).json({ 
        error: 'Panther ID must be 7 digits' 
      });
    }

    // Validate password strength
    if (password.length < 8) {
      return res.status(400).json({ 
        error: 'Password must be at least 8 characters long' 
      });
    }

    console.log('Checking for existing user...');
    
    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { panther_ID }, { user_name }] 
    });

    if (existingUser) {
      console.log('User already exists:', existingUser);
      if (existingUser.email === email) {
        return res.status(400).json({ error: 'Email already registered' });
      }
      if (existingUser.panther_ID === panther_ID) {
        return res.status(400).json({ error: 'Panther ID already registered' });
      }
      if (existingUser.user_name === user_name) {
        return res.status(400).json({ error: 'Username already taken' });
      }
    }

    console.log('Hashing password...');
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    console.log('Creating user...');
    
    // Create user
    const user = new User({
      _id: crypto.randomBytes(16).toString('hex'),
      email,
      password: hashedPassword,
      full_name,
      user_name,
      panther_ID: Number(panther_ID),
      verified: false,
      verificationToken,
      accountStatus: 'active'
    });

    await user.save();
    console.log('User created successfully:', user._id);

    console.log('Sending verification email...');
    
    // Send verification email
    await sendVerificationEmail(email, verificationToken);
    
    console.log('Verification email sent');

    res.status(201).json({ 
      message: 'Account created! Please check your FIU email to verify your account.',
      userId: user._id 
    });

  } catch (error) {
    console.error('Signup error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Server error during signup' });
  }
});

// ===========================================
// VERIFY EMAIL ENDPOINT
// ===========================================
router.get('/verify/:token', async (req, res) => {
  try {
    console.log('Verification attempt for token:', req.params.token);
    
    const user = await User.findOne({ verificationToken: req.params.token });

    if (!user) {
      console.log('No user found with this token');
      return res.status(400).json({ error: 'Invalid or expired verification token' });
    }

    console.log('User found:', user.email);

    user.verified = true;
    user.verificationToken = undefined;
    await user.save();

    console.log('User verified successfully');

    res.json({ message: 'Email verified successfully! You can now log in.' });

  } catch (error) {
    console.error('Verification error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Server error during verification' });
  }
});

// ===========================================
// RESEND VERIFICATION EMAIL
// ===========================================
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: 'No account found with this email' });
    }

    if (user.verified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.verificationToken = verificationToken;
    await user.save();

    // Send verification email
    await sendVerificationEmail(email, verificationToken);

    res.json({ message: 'Verification email sent! Please check your FIU email.' });

  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Server error sending verification email' });
  }
});

// ===========================================
// LOGIN ENDPOINT (with 2FA support)
// ===========================================
router.post('/login', async (req, res) => {
  try {
    console.log('Login attempt:', req.body);
    
    const { email, password, twoFactorCode } = req.body;

    // Find user
    console.log('Looking for user with email:', email);
    const user = await User.findOne({ email });

    if (!user) {
      console.log('User not found');
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Check account status
    if (user.accountStatus === 'deleted') {
      return res.status(403).json({ error: 'This account has been deleted' });
    }

    // If account is deactivated, reactivate it on login
    if (user.accountStatus === 'deactivated') {
      user.accountStatus = 'active';
      user.deactivatedAt = undefined;
      user.deletionScheduledAt = undefined;
      await user.save();
      console.log('Account reactivated');
    }

    console.log('User found:', user.email);

    // Check if verified
    if (!user.verified) {
      console.log('User not verified');
      return res.status(403).json({ 
        error: 'Please verify your email before logging in. Check your FIU email.',
        needsVerification: true
      });
    }

    console.log('Checking password...');
    
    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.log('Password mismatch');
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      // If no 2FA code provided, send one
      if (!twoFactorCode) {
        const code = generateTwoFactorCode();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
        
        twoFactorCodes.set(user._id.toString(), { code, expiresAt });
        
        // Send 2FA code via email
        await sendTwoFactorCodeEmail(user.email, code);
        
        return res.json({ 
          requiresTwoFactor: true,
          message: 'Two-factor authentication code sent to your email'
        });
      }

      // Verify 2FA code
      const storedCode = twoFactorCodes.get(user._id.toString());
      
      if (!storedCode || storedCode.code !== twoFactorCode) {
        return res.status(400).json({ error: 'Invalid two-factor code' });
      }

      if (Date.now() > storedCode.expiresAt) {
        twoFactorCodes.delete(user._id.toString());
        return res.status(400).json({ error: 'Two-factor code expired. Please try again.' });
      }

      // Clear the code after successful verification
      twoFactorCodes.delete(user._id.toString());
    }

    console.log('Password correct, creating tokens...');

    // Create access and refresh tokens
    const { accessToken, refreshToken } = generateTokens(user._id.toString());
    
    // Store refresh token in database
    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    user.refreshTokens = user.refreshTokens || [];
    user.refreshTokens.push({
      token: refreshToken,
      createdAt: new Date(),
      expiresAt: refreshTokenExpiry
    });
    
    // Keep only the last 5 refresh tokens (cleanup old sessions)
    if (user.refreshTokens.length > 5) {
      user.refreshTokens = user.refreshTokens.slice(-5);
    }
    await user.save();

    console.log('Login successful');

    res.json({
      token: accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutes in seconds
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        full_name: user.full_name,
        user_name: user.user_name,
        panther_ID: user.panther_ID,
        bio: user.bio,
        profile_pic: user.profile_pic,
        cover_photo: user.cover_photo,
        followers: user.followers,
        following: user.following,
        organizations: user.organizations || [],
        twoFactorEnabled: user.twoFactorEnabled
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// ===========================================
// LOGOUT ENDPOINT
// ===========================================
router.post('/logout', verifyToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { refreshToken } = req.body;

    // Remove the refresh token from user's stored tokens
    if (refreshToken) {
      const user = await User.findById(userId);
      if (user) {
        user.refreshTokens = user.refreshTokens.filter(
          rt => rt.token !== refreshToken
        );
        await user.save();
      }
    }
    
    console.log('User logged out:', userId);

    res.json({ 
      success: true,
      message: 'Logged out successfully' 
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Server error during logout' });
  }
});

// ===========================================
// REFRESH TOKEN ENDPOINT
// ===========================================
router.post('/refresh-token', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    // Verify the refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    // Check if it's a refresh token type
    if (decoded.type !== 'refresh') {
      return res.status(401).json({ error: 'Invalid token type' });
    }

    // Find user and check if refresh token exists in their stored tokens
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const storedToken = user.refreshTokens.find(rt => rt.token === refreshToken);

    if (!storedToken) {
      return res.status(401).json({ error: 'Refresh token not found. Please log in again.' });
    }

    // Check if refresh token is expired
    if (new Date() > new Date(storedToken.expiresAt)) {
      // Remove expired token
      user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== refreshToken);
      await user.save();
      return res.status(401).json({ error: 'Refresh token expired. Please log in again.' });
    }

    // Generate new tokens
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = generateTokens(user._id.toString());

    // Remove old refresh token and add new one
    user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== refreshToken);
    user.refreshTokens.push({
      token: newRefreshToken,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    // Keep only the last 5 refresh tokens
    if (user.refreshTokens.length > 5) {
      user.refreshTokens = user.refreshTokens.slice(-5);
    }
    await user.save();

    console.log('Tokens refreshed for user:', user._id);

    res.json({
      token: newAccessToken,
      refreshToken: newRefreshToken,
      expiresIn: 900 // 15 minutes in seconds
    });

  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ error: 'Server error refreshing token' });
  }
});

// ===========================================
// GET CURRENT USER (protected route)
// ===========================================
router.get('/me', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password -verificationToken -twoFactorSecret -twoFactorBackupCodes -passwordResetToken');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if password was changed after token was issued
    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({ error: 'Password recently changed. Please log in again.' });
    }

    res.json({ user });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

// ===========================================
// CHANGE PASSWORD (authenticated users)
// ===========================================
router.post('/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;

    // Validate new password
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ 
        error: 'New password must be at least 8 characters long' 
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Check if new password is same as current
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({ error: 'New password must be different from current password' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password and timestamp
    user.password = hashedPassword;
    user.passwordChangedAt = new Date();
    await user.save();

    // Send confirmation email
    await sendPasswordChangedEmail(user.email, user.full_name);

    // Generate new token since password changed
    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ 
      success: true,
      message: 'Password changed successfully',
      token // New token to replace the old one
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Server error changing password' });
  }
});

// ===========================================
// FORGOT PASSWORD (request reset link)
// ===========================================
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    // Validate FIU email
    if (!email.endsWith('@fiu.edu')) {
      return res.status(400).json({ 
        error: 'Please enter a valid FIU email address' 
      });
    }

    const user = await User.findOne({ email });

    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({ 
        message: 'If an account exists with this email, you will receive a password reset link.' 
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Save hashed token and expiry
    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    // Send reset email with unhashed token
    await sendPasswordResetEmail(email, resetToken);

    res.json({ 
      message: 'If an account exists with this email, you will receive a password reset link.' 
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Server error processing request' });
  }
});

// ===========================================
// RESET PASSWORD (with token from email)
// ===========================================
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // Validate new password
    if (!password || password.length < 8) {
      return res.status(400).json({ 
        error: 'Password must be at least 8 characters long' 
      });
    }

    // Hash the token to compare with stored hash
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ 
        error: 'Invalid or expired reset token. Please request a new password reset.' 
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update password and clear reset fields
    user.password = hashedPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.passwordChangedAt = new Date();
    await user.save();

    // Send confirmation email
    await sendPasswordChangedEmail(user.email, user.full_name);

    res.json({ 
      success: true,
      message: 'Password reset successfully. You can now log in with your new password.' 
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Server error resetting password' });
  }
});

// ===========================================
// ENABLE TWO-FACTOR AUTHENTICATION
// ===========================================
router.post('/2fa/enable', verifyToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { password } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify password before enabling 2FA
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Password is incorrect' });
    }

    if (user.twoFactorEnabled) {
      return res.status(400).json({ error: 'Two-factor authentication is already enabled' });
    }

    // Generate backup codes
    const backupCodes = [];
    for (let i = 0; i < 8; i++) {
      backupCodes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }

    // Hash backup codes before storing
    const hashedBackupCodes = await Promise.all(
      backupCodes.map(code => bcrypt.hash(code, 10))
    );

    user.twoFactorEnabled = true;
    user.twoFactorBackupCodes = hashedBackupCodes;
    await user.save();

    res.json({ 
      success: true,
      message: 'Two-factor authentication enabled',
      backupCodes // Only show these once!
    });

  } catch (error) {
    console.error('Enable 2FA error:', error);
    res.status(500).json({ error: 'Server error enabling two-factor authentication' });
  }
});

// ===========================================
// DISABLE TWO-FACTOR AUTHENTICATION
// ===========================================
router.post('/2fa/disable', verifyToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { password } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Password is incorrect' });
    }

    if (!user.twoFactorEnabled) {
      return res.status(400).json({ error: 'Two-factor authentication is not enabled' });
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    user.twoFactorBackupCodes = [];
    await user.save();

    res.json({ 
      success: true,
      message: 'Two-factor authentication disabled' 
    });

  } catch (error) {
    console.error('Disable 2FA error:', error);
    res.status(500).json({ error: 'Server error disabling two-factor authentication' });
  }
});

// ===========================================
// VERIFY 2FA WITH BACKUP CODE
// ===========================================
router.post('/2fa/verify-backup', async (req, res) => {
  try {
    const { email, password, backupCode } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check backup codes
    let codeValid = false;
    let usedCodeIndex = -1;

    for (let i = 0; i < user.twoFactorBackupCodes.length; i++) {
      const match = await bcrypt.compare(backupCode.toUpperCase(), user.twoFactorBackupCodes[i]);
      if (match) {
        codeValid = true;
        usedCodeIndex = i;
        break;
      }
    }

    if (!codeValid) {
      return res.status(400).json({ error: 'Invalid backup code' });
    }

    // Remove used backup code
    user.twoFactorBackupCodes.splice(usedCodeIndex, 1);
    await user.save();

    // Create token
    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        full_name: user.full_name,
        user_name: user.user_name,
        panther_ID: user.panther_ID,
        bio: user.bio,
        profile_pic: user.profile_pic,
        cover_photo: user.cover_photo,
        followers: user.followers,
        following: user.following,
        organizations: user.organizations || [],
        twoFactorEnabled: user.twoFactorEnabled
      },
      remainingBackupCodes: user.twoFactorBackupCodes.length
    });

  } catch (error) {
    console.error('Verify backup code error:', error);
    res.status(500).json({ error: 'Server error verifying backup code' });
  }
});

// ===========================================
// DEACTIVATE ACCOUNT
// ===========================================
router.post('/deactivate', verifyToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { password } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Password is incorrect' });
    }

    user.accountStatus = 'deactivated';
    user.deactivatedAt = new Date();
    await user.save();

    // Send confirmation email
    await sendAccountDeactivationEmail(user.email, user.full_name);

    res.json({ 
      success: true,
      message: 'Account deactivated successfully. You can reactivate by logging in again.' 
    });

  } catch (error) {
    console.error('Deactivate account error:', error);
    res.status(500).json({ error: 'Server error deactivating account' });
  }
});

// ===========================================
// DELETE ACCOUNT (Schedule for deletion)
// ===========================================
router.post('/delete-account', verifyToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { password, confirmDelete } = req.body;

    if (confirmDelete !== 'DELETE') {
      return res.status(400).json({ 
        error: 'Please type DELETE to confirm account deletion' 
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Password is incorrect' });
    }

    // Schedule deletion for 30 days from now
    const deletionDate = new Date();
    deletionDate.setDate(deletionDate.getDate() + 30);

    user.accountStatus = 'deactivated';
    user.deletionScheduledAt = deletionDate;
    await user.save();

    // Send confirmation email
    await sendAccountDeletionEmail(
      user.email, 
      user.full_name, 
      deletionDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    );

    res.json({ 
      success: true,
      message: 'Account scheduled for deletion',
      deletionDate: deletionDate.toISOString()
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Server error scheduling account deletion' });
  }
});

// ===========================================
// CANCEL ACCOUNT DELETION
// ===========================================
router.post('/cancel-deletion', verifyToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.deletionScheduledAt) {
      return res.status(400).json({ error: 'No deletion scheduled for this account' });
    }

    user.accountStatus = 'active';
    user.deletionScheduledAt = undefined;
    user.deactivatedAt = undefined;
    await user.save();

    res.json({ 
      success: true,
      message: 'Account deletion cancelled. Your account is now active.' 
    });

  } catch (error) {
    console.error('Cancel deletion error:', error);
    res.status(500).json({ error: 'Server error cancelling deletion' });
  }
});

export default router;