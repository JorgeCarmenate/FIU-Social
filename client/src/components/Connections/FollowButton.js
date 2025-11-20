import React, { useState, useEffect } from 'react';
import { UserPlus, UserCheck } from 'lucide-react';
import { toggleFollowUser, checkConnectionStatus } from '../../utils/connectionApi';
import { useAuth } from '../../hooks/useAuth';

const FollowButton = ({ userId, initialFollowState = null, onFollowChange }) => {
  const { currentUser } = useAuth();
  const [isFollowing, setIsFollowing] = useState(initialFollowState);
  const [loading, setLoading] = useState(initialFollowState === null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialFollowState === null && userId) {
      checkStatus();
    }
  }, [userId]);

  const checkStatus = async () => {
    try {
      const { isConnected } = await checkConnectionStatus(userId, 'user');
      setIsFollowing(isConnected);
    } catch (err) {
      console.error('Failed to check follow status:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFollow = async () => {
    if (loading) return;
    
    setLoading(true);
    setError('');

    try {
      const response = await toggleFollowUser(userId);
      setIsFollowing(response.isFollowing);
      
      if (onFollowChange) {
        onFollowChange(response);
      }
    } catch (err) {
      setError(err.message);
      console.error('Follow error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Don't show button for own profile
  if (currentUser?._id === userId) {
    return null;
  }

  if (loading && initialFollowState === null) {
    return (
      <button className="follow-btn loading" disabled>
        Loading...
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={handleToggleFollow}
        disabled={loading}
        className={`follow-btn ${isFollowing ? 'following' : 'not-following'}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 16px',
          borderRadius: '8px',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontWeight: '600',
          transition: 'all 0.2s',
          backgroundColor: isFollowing ? '#e5e7eb' : '#B6862C',
          color: isFollowing ? '#081E3F' : '#fff',
        }}
      >
        {isFollowing ? (
          <>
            <UserCheck size={16} />
            {loading ? 'Updating...' : 'Following'}
          </>
        ) : (
          <>
            <UserPlus size={16} />
            {loading ? 'Updating...' : 'Follow'}
          </>
        )}
      </button>
      {error && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{error}</p>}
    </div>
  );
};

export default FollowButton;