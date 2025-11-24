const API_URL = 'http://localhost:4000/api';

export const signup = async (userData) => {
  console.log('Attempting signup with URL:', `${API_URL}/auth/signup`);
  console.log('Data being sent:', userData);
  
  try {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    console.log('Response status:', response.status);
    
    const data = await response.json();
    console.log('Response data:', data);

    if (!response.ok) {
      throw new Error(data.error || 'Signup failed');
    }

    return data;
  } catch (error) {
    console.error('Signup error caught:', error);
    throw error;
  }
};

export const login = async (credentials) => {
  console.log('Attempting login with URL:', `${API_URL}/auth/login`);
  console.log('Credentials:', { email: credentials.email, password: '***' });
  
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    console.log('Response status:', response.status);
    
    const data = await response.json();
    console.log('Response data:', data);

    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    // Store token in localStorage
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }

    return data;
  } catch (error) {
    console.error('Login error caught:', error);
    throw error;
  }
};

export const verifyEmail = async (token) => {
  const response = await fetch(`${API_URL}/auth/verify/${token}`, {
    method: 'GET',
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Verification failed');
  }

  return data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const getToken = () => {
  return localStorage.getItem('token');
};

// Get user by ID
export const getUserById = async (userId) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  try {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`Failed to fetch user ${userId}:`, data.error);
      return null; // Return null instead of throwing to handle gracefully
    }

    return data.user || data;
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
    return null;
  }
};

// Update user profile
export const updateUserProfile = async (userId, profileData) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  console.log('Updating profile for user:', userId);
  console.log('Profile data:', profileData);

  try {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(profileData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Profile update failed');
    }

    // Update stored user data
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
    }

    console.log('Profile updated successfully:', data);
    return data;
  } catch (error) {
    console.error('Profile update error:', error);
    throw error;
  }
};

// Upload avatar/profile picture
export const uploadAvatar = async (userId, file) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  console.log('Uploading avatar for user:', userId);

  const formData = new FormData();
  formData.append('avatar', file);

  try {
    const response = await fetch(`${API_URL}/users/${userId}/avatar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Avatar upload failed');
    }

    // Update stored user data
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
    }

    console.log('Avatar uploaded successfully:', data);
    return data;
  } catch (error) {
    console.error('Avatar upload error:', error);
    throw error;
  }
};

// Upload cover photo
export const uploadCoverPhoto = async (userId, file) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  console.log('Uploading cover photo for user:', userId);

  const formData = new FormData();
  formData.append('cover', file);

  try {
    const response = await fetch(`${API_URL}/users/${userId}/cover`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Cover photo upload failed');
    }

    // Update stored user data
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
    }

    console.log('Cover photo uploaded successfully:', data);
    return data;
  } catch (error) {
    console.error('Cover photo upload error:', error);
    throw error;
  }
};

//ORG STUFF

// list all organizations
export const fetchOrgs = async () => {
  const res = await fetch(`${API_URL}/orgs`);
  if (!res.ok) throw new Error(`Failed to load orgs: ${res.status}`);
  return res.json();
};

// single org by slug
export async function getOrgBySlug(slug) {
  const res = await fetch(`${API_URL}/orgs/${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error("Org not found");
  return res.json();
}

// Get user's organizations
export const getUserOrganizations = async (userId) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  try {
    const response = await fetch(`${API_URL}/users/${userId}/organizations`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch organizations');
    }

    return data;
  } catch (error) {
    console.error('Error fetching user organizations:', error);
    throw error;
  }
};

// Join an organization
export const joinOrganization = async (userId, orgId) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  try {
    const response = await fetch(`${API_URL}/users/${userId}/organizations/${orgId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to join organization');
    }

    return data;
  } catch (error) {
    console.error('Error joining organization:', error);
    throw error;
  }
};

// Leave an organization
export const leaveOrganization = async (userId, orgId) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  try {
    const response = await fetch(`${API_URL}/users/${userId}/organizations/${orgId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to leave organization');
    }

    return data;
  } catch (error) {
    console.error('Error leaving organization:', error);
    throw error;
  }
};

// Get organization members
export const getOrgMembers = async (orgId) => {
  try {
    const response = await fetch(`${API_URL}/orgs/${orgId}/members`);
    
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch members');
    }

    return data;
  } catch (error) {
    console.error('Error fetching organization members:', error);
    throw error;
  }
};
// CHATBOT

export const sendChatMessage = async (message, history = []) => {
  const token = getToken();
  if (!token) {
    throw new Error('No authentication token found');
  }

  try {
    const response = await fetch(`${API_URL}/chatbot`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ message, history }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Chatbot request failed');
    }

    // Expected: { reply: string, citations: [...] }
    return data;
  } catch (error) {
    console.error('Chatbot error:', error);
    throw error;
  }
};