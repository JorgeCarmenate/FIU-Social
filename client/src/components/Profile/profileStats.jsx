import React, { useState } from 'react';
import ConnectionsModal from '../Connections/ConnectionsModal';

const ProfileStats = ({ user }) => {
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null);

  const handleStatClick = (type) => {
    if (type === 'followers' || type === 'following' || type === 'organizations') {
      setModalType(type);
      setShowModal(true);
    }
  };

  const stats = [
    { 
      label: 'Posts', 
      value: user.posts?.length || 0, 
      clickable: false 
    },
    { 
      label: 'Followers', 
      value: user.followers?.length || 0, 
      clickable: true, 
      type: 'followers' 
    },
    { 
      label: 'Following', 
      value: user.following?.length || 0, 
      clickable: true, 
      type: 'following' 
    },
    { 
      label: 'Organizations', 
      value: user.connections?.length || 0, 
      clickable: true, 
      type: 'organizations' 
    }
  ];

  return (
    <>
      <div className="profile-stats">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className="stat-card"
            onClick={() => stat.clickable && handleStatClick(stat.type)}
            style={{ 
              cursor: stat.clickable ? 'pointer' : 'default',
              transition: 'transform 0.2s, box-shadow 0.2s',
              position: 'relative'
            }}
            onMouseEnter={(e) => {
              if (stat.clickable) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }
            }}
            onMouseLeave={(e) => {
              if (stat.clickable) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '';
              }
            }}
          >
            <h3>{stat.value}</h3>
            <p>{stat.label}</p>
            {stat.clickable && (
              <span style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                fontSize: '10px',
                color: '#B6862C',
                fontWeight: '600'
              }}>
                View
              </span>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <ConnectionsModal
          userId={user._id}
          type={modalType}
          onClose={() => {
            setShowModal(false);
            setModalType(null);
          }}
        />
      )}
    </>
  );
};

export default ProfileStats;