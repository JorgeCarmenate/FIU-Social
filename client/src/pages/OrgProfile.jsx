import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getOrgBySlug } from "../utils/api";
import OrgHeader from "../components/Org/OrgHeader";
import OrgStats from "../components/Org/OrgStats";
import OrgAbout from "../components/Org/OrgAbout";

export default function OrgProfile() {
  const { slug } = useParams();
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await getOrgBySlug(slug);
        setOrg(data);
      } catch (e) {
        setError("Organization not found.");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
  if (error || !org) return <div style={{ padding: 20 }}>{error || "Organization not found."}</div>;

  return (
    <div className="profile-page">
      <OrgHeader org={org} />
      <OrgStats org={org} />
      <OrgAbout org={org} />
    </div>
  );
}