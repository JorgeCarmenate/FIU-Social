const API_URL = 'http://localhost:4000/api';

// ===========================================
// TOKEN MANAGEMENT
// ===========================================

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (callback) => {
  refreshSubscribers.push(callback);
};

const onTokenRefreshed = (newToken) => {
  refreshSubscribers.forEach(callback => callback(newToken));
  refreshSubscribers = [];
};

export const getToken = () => {
  return localStorage.getItem('token');
};

export const getRefreshToken = () => {
  return localStorage.getItem('refreshToken');
};

export const setTokens = (accessToken, refreshToken) => {
  localStorage.setItem('token', accessToken);
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  }
};

export const clearTokens = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  localStorage.removeItem('tokenExpiry');
};

export const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();
  
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  try {
    const response = await fetch(`${API_URL}/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    const data = await response.json();

    if (!response.ok) {
      clearTokens();
      throw new Error(data.error || 'Token refresh failed');
    }

    setTokens(data.token, data.refreshToken);
    
    // Store token expiry time
    const expiryTime = Date.now() + (data.expiresIn * 1000);
    localStorage.setItem('tokenExpiry', expiryTime.toString());

    return data.token;
  } catch (error) {
    clearTokens();
    throw error;
  }
};

// Wrapper for fetch that handles token refresh
export const fetchWithAuth = async (url, options = {}) => {
  let token = getToken();
  const tokenExpiry = localStorage.getItem('tokenExpiry');
  
  // Check if token is about to expire (within 1 minute)
  if (tokenExpiry && Date.now() > parseInt(tokenExpiry) - 60000) {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        token = await refreshAccessToken();
        onTokenRefreshed(token);
      } catch (error) {
        isRefreshing = false;
        // Redirect to login
        window.location.href = '/login';
        throw error;
      }
      isRefreshing = false;
    } else {
      // Wait for the refresh to complete
      token = await new Promise(resolve => {
        subscribeTokenRefresh(resolve);
      });
    }
  }

  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`,
  };

  const response = await fetch(url, { ...options, headers });

  // If we get a 401, try to refresh the token
  if (response.status === 401 && !options._retry) {
    try {
      const newToken = await refreshAccessToken();
      headers['Authorization'] = `Bearer ${newToken}`;
      return fetch(url, { ...options, headers, _retry: true });
    } catch (error) {
      window.location.href = '/login';
      throw error;
    }
  }

  return response;
};

// ===========================================
// AUTHENTICATION API FUNCTIONS
// ===========================================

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

    // Store tokens in localStorage (only if not requiring 2FA)
    if (data.token) {
      setTokens(data.token, data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Store token expiry time
      if (data.expiresIn) {
        const expiryTime = Date.now() + (data.expiresIn * 1000);
        localStorage.setItem('tokenExpiry', expiryTime.toString());
      }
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

export const resendVerificationEmail = async (email) => {
  const response = await fetch(`${API_URL}/auth/resend-verification`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to resend verification email');
  }

  return data;
};

export const logout = async () => {
  const token = getToken();
  const refreshToken = getRefreshToken();
  
  if (token) {
    try {
      // Call server logout endpoint with refresh token
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });
    } catch (error) {
      console.error('Server logout error:', error);
      // Continue with local logout even if server call fails
    }
  }
  
  // Clear all tokens from local storage
  clearTokens();
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// ===========================================
// PASSWORD MANAGEMENT
// ===========================================

export const changePassword = async (currentPassword, newPassword) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_URL}/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to change password');
  }

  // Update token if a new one was provided
  if (data.token) {
    localStorage.setItem('token', data.token);
  }

  return data;
};

export const forgotPassword = async (email) => {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to send reset email');
  }

  return data;
};

export const resetPassword = async (token, password) => {
  const response = await fetch(`${API_URL}/auth/reset-password/${token}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to reset password');
  }

  return data;
};

// ===========================================
// TWO-FACTOR AUTHENTICATION
// ===========================================

export const enableTwoFactor = async (password) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_URL}/auth/2fa/enable`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to enable two-factor authentication');
  }

  // Update user in localStorage
  const user = getCurrentUser();
  if (user) {
    user.twoFactorEnabled = true;
    localStorage.setItem('user', JSON.stringify(user));
  }

  return data;
};

export const disableTwoFactor = async (password) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_URL}/auth/2fa/disable`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to disable two-factor authentication');
  }

  // Update user in localStorage
  const user = getCurrentUser();
  if (user) {
    user.twoFactorEnabled = false;
    localStorage.setItem('user', JSON.stringify(user));
  }

  return data;
};

export const verifyTwoFactorBackupCode = async (email, password, backupCode) => {
  const response = await fetch(`${API_URL}/auth/2fa/verify-backup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, backupCode }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to verify backup code');
  }

  // Store token and user
  if (data.token) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
  }

  return data;
};

// ===========================================
// ACCOUNT MANAGEMENT
// ===========================================

export const deactivateAccount = async (password) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_URL}/auth/deactivate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to deactivate account');
  }

  // Clear local storage after deactivation
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  return data;
};

export const deleteAccount = async (password, confirmDelete) => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_URL}/auth/delete-account`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ password, confirmDelete }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to schedule account deletion');
  }

  // Clear local storage after scheduling deletion
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  return data;
};

export const cancelAccountDeletion = async () => {
  const token = getToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_URL}/auth/cancel-deletion`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to cancel account deletion');
  }

  return data;
};

// ===========================================
// USER PROFILE API FUNCTIONS
// ===========================================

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
      return null;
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

// ===========================================
// ORGANIZATION API FUNCTIONS
// ===========================================

// List all organizations
export const fetchOrgs = async () => {
  const res = await fetch(`${API_URL}/orgs`);
  if (!res.ok) throw new Error(`Failed to load orgs: ${res.status}`);
  return res.json();
};

// Get single org by slug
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

// ===========================================
// CHATBOT API FUNCTION
// ===========================================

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

    return data;
  } catch (error) {
    console.error('Chatbot error:', error);
    throw error;
  }
};