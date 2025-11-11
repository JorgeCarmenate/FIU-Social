// components/Org/OrgStats.jsx
import React from "react";

export default function OrgStats({ org }) {
  const posts = Array.isArray(org.posts) ? org.posts.length : 0; // if you add posts later
  const followers = Array.isArray(org.followers)
    ? org.followers.length
    : (org.followerCount || 0);
  const following = Array.isArray(org.following) ? org.following.length : 0;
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
  );
}