// components/Profile/ProfileStats.jsx
import React from 'react';

const ProfileStats = ({ user }) => {
  const stats = [
    { label: 'Posts', value: user.posts?.length || 0 },
    { label: 'Followers', value: user.followers?.length || 0 },
    { label: 'Following', value: user.following?.length || 0 },
    { label: 'Connections', value: user.connections?.length || 0 }
  ];

  return (
    <div className="profile-stats">
      {stats.map((stat, index) => (
        <div key={index} className="stat-card">
          <h3>{stat.value}</h3>
          <p>{stat.label}</p>
        </div>
      ))}
    </div>
  );
};

export default ProfileStats;
