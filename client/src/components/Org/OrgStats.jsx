// components/Org/OrgStats.jsx
<<<<<<< HEAD
import React from "react";

export default function OrgStats({ org }) {
  const posts = Array.isArray(org.posts) ? org.posts.length : 0; // if you add posts later
=======
import React, { useState, useEffect } from "react";
import { getOrgMembers } from "../../utils/api";
import { Link } from "react-router-dom";

export default function OrgStats({ org }) {
  const [showMembers, setShowMembers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  const posts = Array.isArray(org.posts) ? org.posts.length : 0;
>>>>>>> connections
  const followers = Array.isArray(org.followers)
    ? org.followers.length
    : (org.followerCount || 0);
  const following = Array.isArray(org.following) ? org.following.length : 0;
<<<<<<< HEAD
  const connections = Array.isArray(org.connections) ? org.connections.length : 0;

  const stats = [
    { label: "Posts", value: posts },
    { label: "Followers", value: followers },
    { label: "Following", value: following },
    { label: "Connections", value: connections },
  ];

  return (
    <div className="profile-stats">
      {stats.map((s) => (
        <div key={s.label} className="stat-card">
          <h3>{s.value}</h3>
          <p>{s.label}</p>
        </div>
      ))}
    </div>
=======

  const fetchMembers = async () => {
    if (members.length > 0) {
      // Already loaded, just toggle
      setShowMembers(!showMembers);
      return;
    }

    setLoading(true);
    try {
      const memberData = await getOrgMembers(org._id);
      setMembers(memberData);
      setShowMembers(true);
    } catch (error) {
      console.error('Error fetching members:', error);
      alert('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: "Posts", value: posts, clickable: false },
    { label: "Followers", value: followers, clickable: true, onClick: fetchMembers },
    { 
      label: "Following", 
      value: following, 
      clickable: true, 
      onClick: () => setShowFollowing(!showFollowing) 
    }
  ];

  return (
    <>
      <div className="profile-stats">
        {stats.map((s) => (
          <div 
            key={s.label} 
            className={`stat-card ${s.clickable ? 'stat-card-clickable' : ''}`}
            onClick={s.onClick}
            style={{ cursor: s.clickable ? 'pointer' : 'default' }}
          >
            <h3>{s.value}</h3>
            <p>{s.label}</p>
            {s.clickable && s.value > 0 && (
              <button className="view-btn">
                {loading ? 'Loading...' : 
                 ((s.label === 'Followers' && showMembers) || 
                  (s.label === 'Following' && showFollowing)) ? 'Hide' : 'View'}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Members Modal */}
      {showMembers && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Members ({members.length})</h3>
              <button 
                className="modal-close"
                onClick={() => setShowMembers(false)}
              >
                ✕
              </button>
            </div>
            
            {members.length === 0 ? (
              <p className="empty-message">No members yet.</p>
            ) : (
              <div className="users-list">
                <div className="users-grid">
                  {members.map((member) => (
                    <Link
                      key={member._id}
                      to={`/profile/${member._id}`}
                      className="user-card-mini"
                    >
                      <img 
                        src={member.profile_pic || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.full_name)}&background=B6862C&color=fff`}
                        alt={member.full_name}
                        className="user-avatar-mini"
                      />
                      <div className="user-info-mini">
                        <h4>{member.full_name}</h4>
                        <p>@{member.user_name}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Following Modal */}
      {showFollowing && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Following ({following})</h3>
              <button 
                className="modal-close"
                onClick={() => setShowFollowing(false)}
              >
                ✕
              </button>
            </div>
            <div className="users-list">
              {org.following && org.following.length > 0 ? (
                <div className="users-grid">
                  {org.following.map((followingId, idx) => (
                    <div key={idx} className="user-card-mini">
                      <img 
                        src={`https://ui-avatars.com/api/?name=User${idx}&background=B6862C&color=fff`}
                        alt="User"
                        className="user-avatar-mini"
                      />
                      <div className="user-info-mini">
                        <h4>User {idx + 1}</h4>
                        <p>@user{idx + 1}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-message">Not following anyone yet</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
>>>>>>> connections
  );
}