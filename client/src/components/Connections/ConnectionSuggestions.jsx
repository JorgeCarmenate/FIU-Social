import React, { useState, useEffect } from 'react';
import { getConnectionSuggestions } from '../../utils/connectionApi';
import { useNavigate } from 'react-router-dom';
import FollowButton from './FollowButton';

const ConnectionSuggestions = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const { suggestions } = await getConnectionSuggestions();
      setSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading suggestions...</div>;
  }

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '20px',
      marginBottom: '20px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
        Suggested For You
      </h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {suggestions.slice(0, 5).map((user) => (
          <div
            key={user._id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px',
              borderRadius: '8px',
              transition: 'background-color 0.2s'
            }}
          >
            <img
              src={user.profile_pic || 'https://via.placeholder.com/40'}
              alt={user.full_name}
              onClick={() => navigate(`/profile/${user._id}`)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                objectFit: 'cover',
                cursor: 'pointer'
              }}
            />
            
            <div style={{ flex: 1 }} onClick={() => navigate(`/profile/${user._id}`)}>
              <p style={{ fontWeight: '600', fontSize: '14px', cursor: 'pointer' }}>
                {user.full_name}
              </p>
              <p style={{ fontSize: '12px', color: '#6b7280' }}>
                @{user.user_name} · {user.followers?.length || 0} followers
              </p>
            </div>

            <FollowButton
              userId={user._id}
              initialFollowState={false}
              onFollowChange={() => {
                // Optionally refresh suggestions
                fetchSuggestions();
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConnectionSuggestions;