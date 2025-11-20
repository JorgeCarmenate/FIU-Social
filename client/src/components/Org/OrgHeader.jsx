import React from "react";
import JoinOrgButton from "../Connections/JoinOrgButton";

export default function OrgHeader({ org, onMembershipChange }) {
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
      <div className="cover-container" style={{ cursor: "default" }}>
        <img className="cover-image" src={cover} alt={`${org.name} cover`} />
      </div>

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

          <div className="profile-actions" style={{ display: 'flex', gap: '12px' }}>
            <JoinOrgButton 
              orgId={org._id}
              initialMemberState={null}
              onMembershipChange={onMembershipChange}
            />
            <button className="cancel-btn" type="button">Message</button>
          </div>
        </div>
      </div>
    </div>
  );
}