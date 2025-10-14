//pages/Profile.jsx - Full Implementation
import React, { useState } from 'react';
import ProfileHeader from '../components/Profile/ProfileHeader';
import ProfileStats from '../components/Profile/ProfileStats';
import ProfilePosts from '../components/Profile/ProfilePosts';
import { dummyUserData } from '../assets/assets';

const Profile = () => {
  const [user, setUser] = useState(dummyUserData);
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveProfile = (updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }));
    setIsEditing(false);
    // API call
    console.log('Profile updated:', updatedData);
  };

  const handleAvatarChange = (newAvatar, file) => {
    setUser(prev => ({ ...prev, profile_picture: newAvatar }));
    //file upload for avatar
    console.log('Avatar updated:', file);
  };

  const handleCoverChange = (newCover, file) => {
    setUser(prev => ({ ...prev, cover_photo: newCover }));
    // file upload for cover image
    console.log('Cover updated:', file);
  };

  return (
    <div className="profile-page">
      <ProfileHeader
        user={user}
        isEditing={isEditing}
        onEdit={() => setIsEditing(true)}
        onSave={handleSaveProfile}
        onCancel={() => setIsEditing(false)}
        onAvatarChange={handleAvatarChange}
        onCoverChange={handleCoverChange}
      />
      
      <ProfileStats user={user} />
      
      <ProfilePosts user={user} />
    </div>
  );
};

export default Profile;

