import React, { useState, useEffect } from 'react';
import { UserPlus, UserCheck } from 'lucide-react';
import { toggleJoinOrg, checkConnectionStatus } from '../../utils/connectionApi';

const JoinOrgButton = ({ orgId, initialMemberState = null, onMembershipChange }) => {
  const [isMember, setIsMember] = useState(initialMemberState);
  const [loading, setLoading] = useState(initialMemberState === null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialMemberState === null && orgId) {
      checkStatus();
    }
  }, [orgId]);

  const checkStatus = async () => {
    try {
      const { isConnected } = await checkConnectionStatus(orgId, 'org');
      setIsMember(isConnected);
    } catch (err) {
      console.error('Failed to check membership status:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMembership = async () => {
    if (loading) return;
    
    setLoading(true);
    setError('');

    try {
      const response = await toggleJoinOrg(orgId);
      setIsMember(response.isMember);
      
      if (onMembershipChange) {
        onMembershipChange(response);
      }
    } catch (err) {
      setError(err.message);
      console.error('Join/Leave error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && initialMemberState === null) {
    return (
      <button className="join-btn loading" disabled>
        Loading...
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={handleToggleMembership}
        disabled={loading}
        className={`join-btn ${isMember ? 'member' : 'not-member'}`}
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
          backgroundColor: isMember ? '#e5e7eb' : '#B6862C',
          color: isMember ? '#081E3F' : '#fff',
        }}
      >
        {isMember ? (
          <>
            <UserCheck size={16} />
            {loading ? 'Updating...' : 'Member'}
          </>
        ) : (
          <>
            <UserPlus size={16} />
            {loading ? 'Updating...' : 'Join'}
          </>
        )}
      </button>
      {error && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{error}</p>}
    </div>
  );
};

export default JoinOrgButton;