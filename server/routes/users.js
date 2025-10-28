import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Create unique filename: userId-timestamp-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const userId = req.user.userId;
    cb(null, userId + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter to only accept images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// GET user profile by ID
router.get('/:userId', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password -verificationToken');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error fetching user' });
  }
});

// PUT update user profile
router.put('/:userId', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Get userId from decoded token (your verifyToken sets req.user)
    const tokenUserId = req.user.userId;

    // Verify user is updating their own profile
    if (tokenUserId !== userId) {
      return res.status(403).json({ error: 'Unauthorized: You can only update your own profile' });
    }

    console.log('Updating profile for user:', userId);
    console.log('Update data:', req.body);

    // Fields that can be updated
    const allowedUpdates = [
      'full_name',
      'user_name',
      'bio',
      'profile_pic',
      'cover_photo',
      ''
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key) && req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    });

    // Check if username is being changed and if it's already taken
    if (updates.user_name) {
      const existingUser = await User.findOne({ 
        user_name: updates.user_name,
        _id: { $ne: userId } 
      });

      if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password -verificationToken');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('Profile updated successfully');
    res.json({ 
      success: true, 
      message: 'Profile updated successfully',
      user: user.toObject()
    });

  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Server error updating profile' });
  }
});

// POST upload avatar/profile picture
router.post('/:userId/avatar', verifyToken, upload.single('avatar'), async (req, res) => {
  try {
    const { userId } = req.params;

    // Get userId from decoded token
    const tokenUserId = req.user.userId;

    // Verify user is updating their own profile
    if (tokenUserId !== userId) {
      return res.status(403).json({ error: 'Unauthorized: You can only update your own profile' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log('Uploading avatar for user:', userId);
    console.log('File:', req.file);

    
    // For now, we'll use local storage and create a URL
    const baseUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 4000}`;
    const avatarUrl = `${baseUrl}/uploads/${req.file.filename}`;

    // Delete old profile file if it exists (optional)
    
    const user = await User.findById(userId);
    if (user && user.profile_pic) {  
      const oldFileName = user.profile_pic.includes('/uploads/')  
      ? user.profile_pic.split('/uploads/')[1]  
      : null;
      
      if (oldFileName) {
        const oldFilePath = path.join(uploadsDir, oldFileName);
        if (fs.existsSync(oldFilePath)) {
          try {
            fs.unlinkSync(oldFilePath);
            console.log('Deleted old file:', oldFileName);
          } catch (err) {
            console.error('Error deleting old file:', err);
          }
        }
      }
    }

    // Update user with new avatar URL
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profile_pic: avatarUrl },
      { new: true }
    ).select('-password -verificationToken');

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('Avatar uploaded successfully');
    res.json({ 
      success: true, 
      message: 'Avatar uploaded successfully',
      user: updatedUser.toObject()
    });

  } catch (error) {
    console.error('Avatar upload error:', error);
    
    // Delete uploaded file if there was an error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ error: 'Server error uploading avatar' });
  }
});

// POST upload cover photo
router.post('/:userId/cover', verifyToken, upload.single('cover'), async (req, res) => {
  try {
    const { userId } = req.params;

    // Get userId from decoded token
    const tokenUserId = req.user.userId;

    // Verify user is updating their own profile
    if (tokenUserId !== userId) {
      return res.status(403).json({ error: 'Unauthorized: You can only update your own profile' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log('Uploading cover photo for user:', userId);
    console.log('File:', req.file);

    // In production, you would upload to cloud storage (S3, Cloudinary, etc.)
    // For now, we'll use local storage and create a URL
    const baseUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 4000}`;
    const coverUrl = `${baseUrl}/uploads/${req.file.filename}`;  

    // Delete old cover file if it exists (optional)
    const user = await User.findById(userId);
    if (user && user.cover_photo) {  
      // Extract filename from URL (handles both /uploads/file.jpg and http://localhost:4000/uploads/file.jpg)
      const oldFileName = user.cover_photo.includes('/uploads/')  
        ? user.cover_photo.split('/uploads/')[1] 
        : null;

      if (oldFileName) {
        const oldFilePath = path.join(uploadsDir, oldFileName);
        if (fs.existsSync(oldFilePath)) {
          try {
            fs.unlinkSync(oldFilePath);
            console.log('Deleted old file:', oldFileName);
          } catch (err) {
            console.error('Error deleting old file:', err);
          }
        }
      }
    }

    // Update user with new cover URL
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { cover_photo: coverUrl },
      { new: true }
    ).select('-password -verificationToken');

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('Cover photo uploaded successfully');
    res.json({ 
      success: true, 
      message: 'Cover photo uploaded successfully',
      user: updatedUser.toObject()
    });

  } catch (error) {
    console.error('Cover photo upload error:', error);
    
    // Delete uploaded file if there was an error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ error: 'Server error uploading cover photo' });
  }
});

export default router;