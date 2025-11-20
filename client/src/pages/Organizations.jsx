// client/src/pages/Organizations.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchOrgs } from "../utils/api";

function toSlug(str = "") {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const Organizations = () => {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadOrgs = async () => {
      try {
        const data = await fetchOrgs();
        setOrgs(data);
      } catch (err) {
        console.error("Failed to load orgs", err);
      } finally {
        setLoading(false);
      }
    };
    loadOrgs();
  }, []);

  if (loading) return <p className="text-center mt-8">Loading...</p>;

  return (
    <div className="orgs-container">
      <h1 className="page-title">Organizations Directory</h1>
      {orgs.map((org) => {
        const slug =
          org.slug ||
          org.username || // if you imported usernames
          toSlug(org.displayName || org.name); // fallback

        const go = () => navigate(`/orgs/${encodeURIComponent(slug)}`);

        return (
          <div
            key={org._id}
            className="org-card hover:shadow-md transition-transform transform hover:scale-[1.01]"
            onClick={go}
            onKeyDown={(e) => e.key === "Enter" && go()}
            role="button"
            tabIndex={0}
            style={{ cursor: "pointer" }}
          >
            <div className="org-logo">
              <img
                src={org.avatar || "https://via.placeholder.com/80"}
                alt={org.displayName || org.name}
              />
            </div>
            <div className="org-info">
              <h2 className="org-name">{org.displayName || org.name}</h2>
              <p className="org-description">
                {org.description || "This organization hasn’t added a description yet."}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Organizations;
