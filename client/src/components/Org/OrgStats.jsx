import React, { useState } from "react";
import OrgMembersModal from "./OrgMembersModal";

export default function OrgStats({ org }) {
  const [showMembersModal, setShowMembersModal] = useState(false);

  const posts = Array.isArray(org.posts) ? org.posts.length : 0;
  const followers = Array.isArray(org.followers)
    ? org.followers.length
    : (org.followerCount || 0);
  const following = Array.isArray(org.following) ? org.following.length : 0;
  const connections = Array.isArray(org.connections) ? org.connections.length : 0;

  const stats = [
    { label: "Posts", value: posts, clickable: false },
    { label: "Members", value: followers, clickable: true, type: "members" },
    { label: "Following", value: following, clickable: false },
    { label: "Connections", value: connections, clickable: false },
  ];

  const handleStatClick = (type) => {
    if (type === "members") {
      setShowMembersModal(true);
    }
  };

  return (
    <>
      <div className="profile-stats">
        {stats.map((s) => (
          <div 
            key={s.label} 
            className="stat-card"
            onClick={() => s.clickable && handleStatClick(s.type)}
            style={{
              cursor: s.clickable ? 'pointer' : 'default',
              transition: 'transform 0.2s, box-shadow 0.2s',
              position: 'relative'
            }}
            onMouseEnter={(e) => {
              if (s.clickable) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }
            }}
            onMouseLeave={(e) => {
              if (s.clickable) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '';
              }
            }}
          >
            <h3>{s.value}</h3>
            <p>{s.label}</p>
            {s.clickable && (
              <span style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                fontSize: '10px',
                color: '#B6862C',
                fontWeight: '600'
              }}>
                View
              </span>
            )}
          </div>
        ))}
      </div>

      {showMembersModal && (
        <OrgMembersModal
          orgId={org._id}
          onClose={() => setShowMembersModal(false)}
        />
      )}
    </>
  );
}