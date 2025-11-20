// components/Profile/ProfileOrganizations.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUserOrganizations } from '../../utils/api';

const ProfileOrganizations = ({ userId }) => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        setLoading(true);
        const orgs = await getUserOrganizations(userId);
        setOrganizations(orgs);
      } catch (err) {
        console.error('Failed to load organizations:', err);
        setError('Failed to load organizations');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchOrganizations();
    }
  }, [userId]);

  if (loading) {
    return (
      <div className="profile-organizations">
        <h2>Organizations</h2>
        <p>Loading organizations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-organizations">
        <h2>Organizations</h2>
        <p style={{ color: 'red' }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="profile-organizations">
      <h2>Organizations</h2>
      
      {organizations.length === 0 ? (
        <div className="no-organizations">
          <p>Not a member of any organizations yet.</p>
          <Link to="/organizations" className="browse-orgs-btn">
            Browse Organizations
          </Link>
        </div>
      ) : (
        <div className="organizations-grid">
          {organizations.map((org) => (
            <Link 
              key={org._id} 
              to={`/orgs/${org.slug}`}
              className="org-card-mini"
            >
              <img 
                src={org.avatar || 'https://via.placeholder.com/60'} 
                alt={org.displayName || org.name}
                className="org-avatar-mini"
              />
              <div className="org-info-mini">
                <h3>{org.displayName || org.name}</h3>
                {org.categories && org.categories.length > 0 && (
                  <p className="org-category">{org.categories[0]}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfileOrganizations;