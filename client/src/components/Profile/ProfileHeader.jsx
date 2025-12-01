// components/Profile/ProfileHeader.jsx
import React, { useState, useEffect } from 'react';
import { Camera, Edit3, Save, X, MapPin, Calendar, GraduationCap, Mail } from 'lucide-react';
import AvatarUpload from './avatarUpload';
import CoverUpload from './CoverUpload'; 

const ProfileHeader = ({ 
  user, 
  isEditing, 
  onEdit, 
  onSave, 
  onCancel, 
  onAvatarChange, 
  onCoverChange,
  loading = false
}) => {
  const [editedUser, setEditedUser] = useState(user);

  // Sync editedUser when user prop changes (e.g., after avatar/cover upload)
  useEffect(() => {
    setEditedUser(user);
  }, [user]);

  const handleSave = () => {
    onSave(editedUser);
  };

  const handleCancel = () => {
    setEditedUser(user);
    onCancel();
  };

  const handleFieldChange = (field, value) => {
    setEditedUser(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="profile-header-container">
      {/* Cover Photo Section */}
      <CoverUpload
        currentCover={editedUser.cover_photo}
        onCoverChange={onCoverChange}
        isEditing={isEditing}
        disabled={loading}
      />

      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar-section">
          <AvatarUpload
            currentAvatar={editedUser.profile_pic}
            onAvatarChange={onAvatarChange}
            isEditing={isEditing}
            disabled={loading}
          />
          
          <div className="profile-info">
            {isEditing ? (
              <div className="edit-form-inline">
                <input
                  type="text"
                  value={editedUser.full_name}
                  onChange={(e) => handleFieldChange('full_name', e.target.value)}
                  className="name-input"
                  placeholder="Full Name"
                  disabled={loading}
                />
                <input
                  type="text"
                  value={editedUser.user_name || editedUser.username}
                  onChange={(e) => handleFieldChange('user_name', e.target.value)}
                  className="username-input"
                  placeholder="Username"
                  disabled={loading}
                />
              </div>
            ) : (
              <div className="profile-names">
                <h1>{user.full_name}</h1>
                <p className="username">@{user.user_name || user.username}</p>
              </div>
            )}
            
            <div className="profile-meta">
              <div className="meta-item">
                <MapPin size={16} />
                <span>{user.location || 'FIU Campus'}</span>
              </div>
              <div className="meta-item">
                <GraduationCap size={16} />
                <span>{user.school || 'Florida International University'}</span>
              </div>
              {user.graduation_year && (
                <div className="meta-item">
                  <Calendar size={16} />
                  <span>Class of {user.graduation_year}</span>
                </div>
              )}
              <div className="meta-item">
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-actions">
          {isEditing ? (
            <div className="edit-actions">
              <button 
                onClick={handleSave} 
                className="save-btn"
                disabled={loading}
              >
                <Save size={16} />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button 
                onClick={handleCancel} 
                className="cancel-btn"
                disabled={loading}
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          ) : (
            <button 
              onClick={onEdit} 
              className="edit-btn"
              disabled={loading}
            >
              <Edit3 size={16} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Bio Section */}
      <div className="profile-bio">
        <h2>About</h2>
        {isEditing ? (
          <textarea
            value={editedUser.bio}
            onChange={(e) => handleFieldChange('bio', e.target.value)}
            className="bio-textarea"
            placeholder="Tell us about yourself..."
            rows="4"
            disabled={loading}
          />
        ) : (
          <p>{user.bio}</p>
        )}
      </div>

      {/* Academic Info */}
      {isEditing && (
        <div className="academic-edit">
          <h3>Academic Information</h3>
          <div className="academic-fields">
            <div className="field-group">
              <label>Major</label>
              <input
                type="text"
                value={editedUser.major || ''}
                onChange={(e) => handleFieldChange('major', e.target.value)}
                placeholder="Your major"
                disabled={loading}
              />
            </div>
            <div className="field-group">
              <label>Graduation Year</label>
              <input
                type="number"
                value={editedUser.graduation_year || ''}
                onChange={(e) => handleFieldChange('graduation_year', e.target.value)}
                placeholder="2024"
                min="2020"
                max="2030"
                disabled={loading}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileHeader;