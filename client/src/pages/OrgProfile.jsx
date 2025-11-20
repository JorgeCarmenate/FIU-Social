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
    fetchOrg();
  }, [slug]);

  const fetchOrg = async () => {
    try {
      setLoading(true);
      const data = await getOrgBySlug(slug);
      setOrg(data);
    } catch (e) {
      setError("Organization not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleMembershipChange = (response) => {
    console.log('Membership changed:', response);
    // Update the org state with new member count
    if (org) {
      setOrg({
        ...org,
        followerCount: response.memberCount,
        followers: org.followers || []
      });
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
  if (error || !org) return <div style={{ padding: 20 }}>{error || "Organization not found."}</div>;

  return (
    <div className="profile-page">
      <OrgHeader org={org} onMembershipChange={handleMembershipChange} />
      <OrgStats org={org} />
      <OrgAbout org={org} />
    </div>
  );
}