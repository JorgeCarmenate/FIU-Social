// components/Profile/AvatarUpload.jsx
import React, { useRef } from 'react';
import { Camera } from 'lucide-react';

const AvatarUpload = ({ currentAvatar, onAvatarChange, isEditing }) => {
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
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="avatar-container" onClick={handleClick}>
      <img 
        src={currentAvatar} 
        alt="Profile avatar" 
        className="profile-avatar"
      />
      {isEditing && (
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
          />
        </>
      )}
    </div>
  );
};

export default AvatarUpload;