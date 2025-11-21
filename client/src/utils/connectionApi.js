const API_URL = 'http://localhost:4000/api';

// Get auth token
const getToken = () => localStorage.getItem('token');

// Follow/Unfollow User
export const toggleFollowUser = async (userId) => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}/connections/follow/${userId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to follow/unfollow user');
  }
  
  return data;
};

// Get User Followers
export const getUserFollowers = async (userId) => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}/connections/followers/${userId}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to fetch followers');
  }
  
  return data;
};

// Get User Following
export const getUserFollowing = async (userId) => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}/connections/following/${userId}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to fetch following');
  }
  
  return data;
};

// Join/Leave Organization
export const toggleJoinOrg = async (orgId) => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}/connections/join/${orgId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to join/leave organization');
  }
  
  return data;
};

// Get Organization Members
export const getOrgMembers = async (orgId) => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}/connections/org/${orgId}/members`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to fetch members');
  }
  
  return data;
};

// Get User Organizations
export const getUserOrganizations = async (userId) => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}/connections/user/${userId}/organizations`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to fetch organizations');
  }
  
  return data;
};

// Check Connection Status
export const checkConnectionStatus = async (targetId, type) => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}/connections/status/${type}/${targetId}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to check connection status');
  }
  
  return data;
};

// Get Connection Suggestions
export const getConnectionSuggestions = async () => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}/connections/suggestions`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to fetch suggestions');
  }
  
  return data;
};