// components/Profile/ProfileStats.jsx
<<<<<<< HEAD
import React from 'react';

const ProfileStats = ({ user }) => {
  const stats = [
    { label: 'Posts', value: user.posts?.length || 0 },
    { label: 'Followers', value: user.followers?.length || 0 },
    { label: 'Following', value: user.following?.length || 0 },
    { label: 'Connections', value: user.connections?.length || 0 }
  ];

  return (
    <div className="profile-stats">
      {stats.map((stat, index) => (
        <div key={index} className="stat-card">
          <h3>{stat.value}</h3>
          <p>{stat.label}</p>
        </div>
      ))}
    </div>
  );
};

export default ProfileStats;
=======
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProfileOrganizations from './ProfileOrganizations';
import { getUserOrganizations, getUserById } from '../../utils/api';

const ProfileStats = ({ user }) => {
  const [showOrganizations, setShowOrganizations] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [organizationsCount, setOrganizationsCount] = useState(0);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loadingFollowers, setLoadingFollowers] = useState(false);
  const [loadingFollowing, setLoadingFollowing] = useState(false);

  // Fetch actual organization count
  useEffect(() => {
    const fetchOrgCount = async () => {
      if (user && (user._id || user.id)) {
        try {
          const orgs = await getUserOrganizations(user._id || user.id);
          setOrganizationsCount(Array.isArray(orgs) ? orgs.length : 0);
        } catch (error) {
          console.error('Error fetching organizations count:', error);
          setOrganizationsCount(0);
        }
      }
    };

    fetchOrgCount();
  }, [user]);

  // Fetch followers data
  const fetchFollowers = async () => {
    if (followers.length > 0) {
      setShowFollowers(!showFollowers);
      return;
    }

    if (!user.followers || user.followers.length === 0) {
      setShowFollowers(true);
      return;
    }

    setLoadingFollowers(true);
    try {
      const followerPromises = user.followers.map(followerId => getUserById(followerId));
      const followerData = await Promise.all(followerPromises);
      setFollowers(followerData.filter(f => f !== null));
      setShowFollowers(true);
    } catch (error) {
      console.error('Error fetching followers:', error);
      alert('Failed to load followers');
    } finally {
      setLoadingFollowers(false);
    }
  };

  // Fetch following data
  const fetchFollowing = async () => {
    if (following.length > 0) {
      setShowFollowing(!showFollowing);
      return;
    }

    if (!user.following || user.following.length === 0) {
      setShowFollowing(true);
      return;
    }

    setLoadingFollowing(true);
    try {
      const followingPromises = user.following.map(followingId => getUserById(followingId));
      const followingData = await Promise.all(followingPromises);
      setFollowing(followingData.filter(f => f !== null));
      setShowFollowing(true);
    } catch (error) {
      console.error('Error fetching following:', error);
      alert('Failed to load following');
    } finally {
      setLoadingFollowing(false);
    }
  };

  const stats = [
    { label: 'Posts', value: user.posts?.length || 0, clickable: false },
    { 
      label: 'Followers', 
      value: user.followers?.length || 0, 
      clickable: true,
      onClick: fetchFollowers
    },
    { 
      label: 'Following', 
      value: user.following?.length || 0, 
      clickable: true,
      onClick: fetchFollowing
    },
    { 
      label: 'Organizations', 
      value: organizationsCount,
      clickable: true,
      onClick: () => setShowOrganizations(!showOrganizations)
    }
  ];

  return (
    <>
      <div className="profile-stats">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className={`stat-card ${stat.clickable ? 'stat-card-clickable' : ''}`}
            onClick={stat.onClick}
            style={{ cursor: stat.clickable ? 'pointer' : 'default' }}
          >
            <h3>{stat.value}</h3>
            <p>{stat.label}</p>
            {stat.clickable && stat.value > 0 && (
              <button className="view-btn">
                {(stat.label === 'Followers' && loadingFollowers) ||
                 (stat.label === 'Following' && loadingFollowing)
                  ? 'Loading...'
                  : (stat.label === 'Organizations' && showOrganizations) ||
                    (stat.label === 'Followers' && showFollowers) ||
                    (stat.label === 'Following' && showFollowing)
                  ? 'Hide' : 'View'}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Organizations Modal */}
      {showOrganizations && (
        <div className="modal-overlay" onClick={() => setShowOrganizations(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Organizations</h3>
              <button 
                className="modal-close"
                onClick={() => setShowOrganizations(false)}
              >
                ✕
              </button>
            </div>
            <ProfileOrganizations userId={user._id || user.id} />
          </div>
        </div>
      )}

      {/* Followers Modal */}
      {showFollowers && (
        <div className="modal-overlay" onClick={() => setShowFollowers(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Followers ({user.followers?.length || 0})</h3>
              <button 
                className="modal-close"
                onClick={() => setShowFollowers(false)}
              >
                ✕
              </button>
            </div>
            <div className="users-list">
              {loadingFollowers ? (
                <p className="empty-message">Loading followers...</p>
              ) : followers && followers.length > 0 ? (
                <div className="users-grid">
                  {followers.map((follower) => (
                    <Link
                      key={follower._id || follower.id}
                      to={`/profile/${follower._id || follower.id}`}
                      className="user-card-mini"
                      onClick={() => setShowFollowers(false)}
                    >
                      <img 
                        src={follower.profile_pic || `https://ui-avatars.com/api/?name=${encodeURIComponent(follower.full_name)}&background=B6862C&color=fff`}
                        alt={follower.full_name}
                        className="user-avatar-mini"
                      />
                      <div className="user-info-mini">
                        <h4>{follower.full_name}</h4>
                        <p>@{follower.user_name}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="empty-message">No followers yet</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Following Modal */}
      {showFollowing && (
        <div className="modal-overlay" onClick={() => setShowFollowing(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Following ({user.following?.length || 0})</h3>
              <button 
                className="modal-close"
                onClick={() => setShowFollowing(false)}
              >
                ✕
              </button>
            </div>
            <div className="users-list">
              {loadingFollowing ? (
                <p className="empty-message">Loading following...</p>
              ) : following && following.length > 0 ? (
                <div className="users-grid">
                  {following.map((followedUser) => (
                    <Link
                      key={followedUser._id || followedUser.id}
                      to={`/profile/${followedUser._id || followedUser.id}`}
                      className="user-card-mini"
                      onClick={() => setShowFollowing(false)}
                    >
                      <img 
                        src={followedUser.profile_pic || `https://ui-avatars.com/api/?name=${encodeURIComponent(followedUser.full_name)}&background=B6862C&color=fff`}
                        alt={followedUser.full_name}
                        className="user-avatar-mini"
                      />
                      <div className="user-info-mini">
                        <h4>{followedUser.full_name}</h4>
                        <p>@{followedUser.user_name}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="empty-message">Not following anyone yet</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfileStats;
>>>>>>> connections
