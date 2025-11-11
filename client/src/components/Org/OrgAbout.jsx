import React from "react";

export default function OrgAbout({ org }) {
  return (
    <div className="profile-header-container">
      <div className="profile-bio">
        <h2>About</h2>
        <p style={{ whiteSpace: "pre-wrap" }}>
          {org.description || org.bio || "This organization hasn’t added a description yet."}
        </p>
      </div>
    </div>
  );
}