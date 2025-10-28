// components/Profile/AvatarUpload.jsx
import React, { useRef } from 'react';
import { Camera } from 'lucide-react';

const AvatarUpload = ({ currentAvatar, onAvatarChange, isEditing, disabled = false }) => {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onAvatarChange(e.target.result, file);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClick = () => {
    if (isEditing && !disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div 
      className="avatar-container" 
      onClick={handleClick}
      style={{ cursor: isEditing && !disabled ? 'pointer' : 'default', opacity: disabled ? 0.6 : 1 }}
    >
      <img 
        src={currentAvatar} 
        alt="Profile avatar" 
        className="profile-avatar"
      />
      {isEditing && !disabled && (
        <>
          <div className="avatar-overlay">
            <Camera size={20} />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            disabled={disabled}
          />
        </>
      )}
    </div>
  );
};

export default AvatarUpload;