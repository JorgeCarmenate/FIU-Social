// components/Org/OrgHeader.jsx
<<<<<<< HEAD
import React from "react";

export default function OrgHeader({ org }) {
=======
import React, { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { joinOrganization, leaveOrganization } from "../../utils/api";

export default function OrgHeader({ org, onMembershipChange }) {
  const { currentUser } = useAuth();
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if current user is a member
    if (currentUser && currentUser.organizations) {
      setIsMember(currentUser.organizations.includes(org._id));
    }
  }, [currentUser, org._id]);

  const handleJoinLeave = async () => {
    if (!currentUser) {
      alert('Please log in to join organizations');
      return;
    }

    setLoading(true);
    try {
      if (isMember) {
        await leaveOrganization(currentUser._id || currentUser.id, org._id);
        setIsMember(false);
        // Update local storage
        const updatedUser = {
          ...currentUser,
          organizations: (currentUser.organizations || []).filter(id => id !== org._id)
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } else {
        await joinOrganization(currentUser._id || currentUser.id, org._id);
        setIsMember(true);
        // Update local storage
        const updatedUser = {
          ...currentUser,
          organizations: [...(currentUser.organizations || []), org._id]
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      // Notify parent component to refresh data
      if (onMembershipChange) {
        onMembershipChange();
      }
    } catch (error) {
      console.error('Error joining/leaving organization:', error);
      alert(error.message || 'Failed to update membership');
    } finally {
      setLoading(false);
    }
  };

>>>>>>> connections
  const cover =
    org.cover_photo ||
    "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&h=400&fit=crop";

  const avatar =
    org.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      org.displayName || org.name || "Organization"
    )}&background=B6862C&color=fff`;

  return (
    <div className="profile-header-container">
      {/* cover (read-only) */}
      <div className="cover-container" style={{ cursor: "default" }}>
        <img className="cover-image" src={cover} alt={`${org.name} cover`} />
      </div>

      {/* header */}
      <div className="profile-header">
        <div className="profile-avatar-section">
          <div className="avatar-container" style={{ marginTop: -80, cursor: "default" }}>
            <img className="profile-avatar" src={avatar} alt={org.name} />
          </div>

          <div className="profile-info">
            <div className="profile-names">
              <h1>{org.displayName || org.name}</h1>
              <p className="username">@{org.slug}</p>
            </div>

            <div className="profile-meta">
              {org.campus && <div className="meta-item">📍 {org.campus}</div>}
              {Array.isArray(org.categories) && org.categories.length > 0 && (
                <div className="meta-item" title="Categories">
                  {org.categories.slice(0, 3).map((c) => (
                    <span className="org-chip" key={c}>{c}</span>
                  ))}
                  {org.categories.length > 3 && (
                    <span className="org-chip">+{org.categories.length - 3}</span>
                  )}
                </div>
              )}
            </div>
          </div>

<<<<<<< HEAD
          {/* actions (stubbed) */}
          <div className="profile-actions">
            <button className="save-btn" type="button">Follow</button>
=======
          {/* actions */}
          <div className="profile-actions">
            <button 
              className={isMember ? "cancel-btn" : "save-btn"} 
              type="button"
              onClick={handleJoinLeave}
              disabled={loading}
            >
              {loading ? 'Loading...' : (isMember ? 'Leave' : 'Join')}
            </button>
>>>>>>> connections
            <button className="cancel-btn" type="button">Message</button>
          </div>
        </div>
      </div>
    </div>
  );
}