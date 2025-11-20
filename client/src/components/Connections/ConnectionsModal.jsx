import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { getUserFollowers, getUserFollowing, getUserOrganizations } from '../../utils/connectionApi';
import { useNavigate } from 'react-router-dom';

const ConnectionsModal = ({ userId, type, onClose }) => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchConnections();
  }, [userId, type]);

  const fetchConnections = async () => {
    try {
      setLoading(true);
      
      if (type === 'followers') {
        const { followers } = await getUserFollowers(userId);
        setConnections(followers);
      } else if (type === 'following') {
        const { following } = await getUserFollowing(userId);
        setConnections(following);
      } else if (type === 'organizations') {
        const { organizations } = await getUserOrganizations(userId);
        setConnections(organizations);
      }
    } catch (error) {
      console.error('Failed to fetch connections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (id) => {
    if (type === 'organizations') {
      // Navigate to organization profile
      const org = connections.find(o => o._id === id);
      if (org && org.slug) {
        navigate(`/orgs/${org.slug}`);
      }
    } else {
      // Navigate to user profile
      navigate(`/profile/${id}`);
    }
    onClose();
  };

  const getTitle = () => {
    switch(type) {
      case 'followers':
        return 'Followers';
      case 'following':
        return 'Following';
      case 'organizations':
        return 'Organizations';
      default:
        return 'Connections';
    }
  };

  const renderItem = (item) => {
    if (type === 'organizations') {
      // Render organization
      return (
        <div
          key={item._id}
          onClick={() => handleItemClick(item._id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <img
            src={item.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.displayName || item.name)}&background=B6862C&color=fff`}
            alt={item.displayName || item.name}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '8px',
              objectFit: 'cover'
            }}
          />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: '600', marginBottom: '2px' }}>
              {item.displayName || item.name}
            </p>
            <p style={{ fontSize: '14px', color: '#6b7280' }}>@{item.slug}</p>
            {item.description && (
              <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                {item.description.substring(0, 60)}{item.description.length > 60 ? '...' : ''}
              </p>
            )}
            {item.followerCount !== undefined && (
              <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                {item.followerCount} {item.followerCount === 1 ? 'member' : 'members'}
              </p>
            )}
          </div>
        </div>
      );
    } else {
      // Render user
      return (
        <div
          key={item._id}
          onClick={() => handleItemClick(item._id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <img
            src={item.profile_pic || 'https://via.placeholder.com/48'}
            alt={item.full_name}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              objectFit: 'cover'
            }}
          />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: '600', marginBottom: '2px' }}>{item.full_name}</p>
            <p style={{ fontSize: '14px', color: '#6b7280' }}>@{item.user_name}</p>
            {item.bio && (
              <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                {item.bio.substring(0, 60)}{item.bio.length > 60 ? '...' : ''}
              </p>
            )}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '80vh',
        overflow: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600' }}>
            {getTitle()}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
        ) : connections.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
            {type === 'organizations' ? 'No organizations joined yet' : `No ${type} yet`}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {connections.map((item) => renderItem(item))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionsModal;