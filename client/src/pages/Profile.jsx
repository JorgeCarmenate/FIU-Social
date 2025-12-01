//pages/Profile.jsx - Fixed User ID Issue
import React, { useState, useEffect } from 'react';
import ProfileHeader from '../components/Profile/ProfileHeader';
import ProfileStats from '../components/Profile/profileStats';
import ProfilePosts from '../components/Profile/ProfilePosts';
import { updateUserProfile, uploadAvatar, uploadCoverPhoto, getCurrentUser } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const Profile = () => {
  const { updateUser } = useAuth();
  const currentUser = getCurrentUser();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      console.log('🔵 Current user from localStorage:', currentUser);
      
      if (!currentUser) {
        setError('User not logged in');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // IMPORTANT: Try both 'id' and '_id' fields
        const userId = currentUser.id || currentUser._id;
        console.log('🔑 Extracted user ID:', userId);
        
        if (!userId) {
          console.error('❌ No user ID found in currentUser:', currentUser);
          throw new Error('User ID not found in localStorage. Please log in again.');
        }
        
        // Use the user data from localStorage as initial data
        const userData = {
          _id: userId,  // Use the extracted ID
          full_name: currentUser.full_name,
          username: currentUser.user_name,
          email: currentUser.email,
          bio: currentUser.bio || 'Hey there fellow Panthers! 🐾',
          profile_pic: currentUser.profile_pic || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(currentUser.full_name) + '&background=B6862C&color=fff',
          cover_photo: currentUser.cover_photo || 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&h=400&fit=crop',
          panther_ID: currentUser.panther_ID,
          location: 'Miami, FL',
          school: 'Florida International University',
          graduation_year: currentUser.graduation_year || 2025,
          major: currentUser.major || 'Computer Science',
          posts: [],
          followers: currentUser.followers || [],
          following: currentUser.following || [],
          connections: currentUser.connections || []
        };
        
        console.log('✅ User data set:', userData);
        setUser(userData);
        setLoading(false);
      } catch (err) {
        console.error('❌ Failed to load user data:', err);
        setError(err.message || 'Failed to load profile data');
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleSaveProfile = async (updatedData) => {
    console.log('🟢 handleSaveProfile CALLED!');
    console.log('📦 Received updatedData:', updatedData);
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // FIXED: Try multiple sources for user ID
      const userId = user?._id || currentUser?.id || currentUser?._id;
      
      console.log('🔍 Checking user IDs:');
      console.log('  - user._id:', user?._id);
      console.log('  - currentUser.id:', currentUser?.id);
      console.log('  - currentUser._id:', currentUser?._id);
      console.log('🔑 Final userId:', userId);
      
      if (!userId) {
        console.error('❌ All user ID sources failed:', {
          user,
          currentUser
        });
        throw new Error('User ID not found. Please refresh the page and try again.');
      }

      const payload = {
        full_name: updatedData.full_name,
        user_name: updatedData.username, // Note: API uses user_name
        bio: updatedData.bio,
        major: updatedData.major,
        graduation_year: updatedData.graduation_year
      };

      console.log('📤 Sending to API with userId:', userId);
      console.log('📤 Payload:', payload);

      // Call API to update profile
      const response = await updateUserProfile(userId, payload);
      
      console.log('✅ Profile update response:', response);
      
      // Update local state with the response
      const updatedUser = {
        ...user,
        full_name: response.user.full_name,
        username: response.user.user_name,
        bio: response.user.bio,
        major: response.user.major || user.major,
        graduation_year: response.user.graduation_year || user.graduation_year
      };
      
      console.log('🔄 Updating user state with:', updatedUser);
      setUser(updatedUser);
      
      setIsEditing(false);
      setSuccess('Profile updated successfully!');
      console.log('🎉 Success! Profile updated');
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      console.error('❌ Failed to update profile:', err);
      setError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (newAvatar, file) => {
    console.log('🖼️ handleAvatarChange called');
    
    // Optimistically update the UI
    setUser(prev => ({ ...prev, profile_pic: newAvatar }));
    
    setLoading(true);
    setError('');

    try {
      const userId = user?._id || currentUser?.id || currentUser?._id;
      
      if (!userId) {
        throw new Error('User ID not found');
      }

      console.log('📤 Uploading avatar for userId:', userId);

      // Upload avatar to server
      const response = await uploadAvatar(userId, file);
      
      console.log('✅ Avatar upload response:', response);
      
      // Update with the actual URL from server
      if (response.user && response.user.profile_pic) {
        setUser(prev => ({ 
          ...prev, 
          profile_pic: response.user.profile_pic 
        }));
        // Update auth context so other components reflect the change
        updateUser({ ...currentUser, profile_pic: response.user.profile_pic });
      }
      
      setSuccess('Avatar updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('❌ Failed to upload avatar:', err);
      setError(err.message || 'Failed to upload avatar. Please try again.');
      // Revert to previous avatar on error
      const fallbackAvatar = currentUser?.profile_pic || 
                            'https://ui-avatars.com/api/?name=' + 
                            encodeURIComponent(currentUser?.full_name || 'User') + 
                            '&background=B6862C&color=fff';
      setUser(prev => ({ 
        ...prev, 
        profile_pic: fallbackAvatar
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleCoverChange = async (newCover, file) => {
    console.log('🎨 handleCoverChange called');
    
    // Optimistically update the UI
    setUser(prev => ({ ...prev, cover_photo: newCover }));
    
    setLoading(true);
    setError('');

    try {
      const userId = user?._id || currentUser?.id || currentUser?._id;
      
      if (!userId) {
        throw new Error('User ID not found');
      }

      console.log('📤 Uploading cover photo for userId:', userId);

      // Upload cover photo to server
      const response = await uploadCoverPhoto(userId, file);
      
      console.log('✅ Cover upload response:', response);
      
      // Update with the actual URL from server
      if (response.user && response.user.cover_photo) {
        setUser(prev => ({ 
          ...prev, 
          cover_photo: response.user.cover_photo 
        }));
        // Update auth context so other components reflect the change
        updateUser({ ...currentUser, cover_photo: response.user.cover_photo });
      }
      
      setSuccess('Cover photo updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('❌ Failed to upload cover photo:', err);
      setError(err.message || 'Failed to upload cover photo. Please try again.');
      // Revert to previous cover on error
      const fallbackCover = 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&h=400&fit=crop';
      setUser(prev => ({ 
        ...prev, 
        cover_photo: fallbackCover
      }));
    } finally {
      setLoading(false);
    }
  };

  if (loading && !user) {
    return (
      <div className="profile-page" style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '400px' 
      }}>
        <div>Loading profile...</div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="profile-page">
        <div className="alert alert-error" style={{
          background: '#fee2e2',
          border: '1px solid #ef4444',
          color: '#dc2626',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '16px'
        }}>
          {error}
          <div style={{ marginTop: '8px', fontSize: '14px' }}>
            <button 
              onClick={() => window.location.href = '/login'}
              style={{
                background: '#dc2626',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="profile-page">
      {/* Error Message */}
      {error && (
        <div className="alert alert-error" style={{
          background: '#fee2e2',
          border: '1px solid #ef4444',
          color: '#dc2626',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '16px'
        }}>
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="alert alert-success" style={{
          background: '#d1fae5',
          border: '1px solid #10b981',
          color: '#047857',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '16px'
        }}>
          {success}
        </div>
      )}

      <ProfileHeader
        user={user}
        isEditing={isEditing}
        onEdit={() => {
          console.log('✏️ Edit button clicked');
          setIsEditing(true);
        }}
        onSave={handleSaveProfile}
        onCancel={() => {
          console.log('❌ Cancel button clicked');
          setIsEditing(false);
          setError('');
        }}
        onAvatarChange={handleAvatarChange}
        onCoverChange={handleCoverChange}
        loading={loading}
      />
      
      <ProfileStats user={user} />
      
      <ProfilePosts user={user} />
    </div>
  );
};

export default Profile;