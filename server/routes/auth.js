import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { sendVerificationEmail } from '../utils/email.js';

const router = express.Router(); 

// Sign Up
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
      verificationToken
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

// Verify Email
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

// Login
router.post('/login', async (req, res) => {
  try {
    console.log('Login attempt:', req.body);
    
    const { email, password } = req.body;

    // Find user
    console.log('Looking for user with email:', email);
    const user = await User.findOne({ email });

    if (!user) {
      console.log('User not found');
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    console.log('User found:', user.email);

    // Check if verified
    if (!user.verified) {
      console.log('User not verified');
      return res.status(403).json({ 
        error: 'Please verify your email before logging in. Check your FIU email.' 
      });
    }

    console.log('Checking password...');
    
    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.log('Password mismatch');
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    console.log('Password correct, creating token...');

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('Login successful');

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
        organizations: user.organizations || []
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get current user (protected route)
router.get('/me', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password -verificationToken');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;