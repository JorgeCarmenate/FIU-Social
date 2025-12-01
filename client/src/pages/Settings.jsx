import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  changePassword,
  enableTwoFactor,
  disableTwoFactor,
  deactivateAccount,
  deleteAccount
} from '../utils/api';

const Settings = () => {
  const navigate = useNavigate();
  const { currentUser, logout, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // 2FA state
  const [twoFactorPassword, setTwoFactorPassword] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);

  // Account management state
  const [deactivatePassword, setDeactivatePassword] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  // ===========================================
  // CHANGE PASSWORD
  // ===========================================
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    clearMessages();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setError('New password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setSuccess('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===========================================
  // TWO-FACTOR AUTHENTICATION
  // ===========================================
  const handleEnableTwoFactor = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!twoFactorPassword) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);

    try {
      const response = await enableTwoFactor(twoFactorPassword);
      setBackupCodes(response.backupCodes);
      setShowBackupCodes(true);
      setSuccess('Two-factor authentication enabled! Save your backup codes.');
      setTwoFactorPassword('');
      
      // Update the user state immediately
      updateUser({ ...currentUser, twoFactorEnabled: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDisableTwoFactor = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!twoFactorPassword) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);

    try {
      await disableTwoFactor(twoFactorPassword);
      setSuccess('Two-factor authentication disabled');
      setTwoFactorPassword('');
      setBackupCodes([]);
      setShowBackupCodes(false);
      
      // Update the user state immediately
      updateUser({ ...currentUser, twoFactorEnabled: false });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===========================================
  // ACCOUNT DEACTIVATION
  // ===========================================
  const handleDeactivate = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!deactivatePassword) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);

    try {
      await deactivateAccount(deactivatePassword);
      setSuccess('Account deactivated. Redirecting...');
      setTimeout(() => {
        logout();
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===========================================
  // ACCOUNT DELETION
  // ===========================================
  const handleDelete = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!deletePassword) {
      setError('Please enter your password');
      return;
    }

    if (deleteConfirmation !== 'DELETE') {
      setError('Please type DELETE to confirm');
      return;
    }

    setLoading(true);

    try {
      const response = await deleteAccount(deletePassword, deleteConfirmation);
      setSuccess(`Account scheduled for deletion on ${new Date(response.deletionDate).toLocaleDateString()}`);
      setTimeout(() => {
        logout();
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'password', label: 'Password', icon: '🔐' },
    { id: 'security', label: 'Security', icon: '🛡️' },
    { id: 'account', label: 'Account', icon: '⚙️' }
  ];

  return (
    <div className="settings-page" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ marginBottom: '24px', color: '#081E3F' }}>Account Settings</h1>

      {/* Tab Navigation */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '2px solid #e5e7eb', 
        marginBottom: '24px' 
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); clearMessages(); }}
            style={{
              padding: '12px 24px',
              border: 'none',
              background: activeTab === tab.id ? '#B6862C' : 'transparent',
              color: activeTab === tab.id ? 'white' : '#666',
              cursor: 'pointer',
              fontSize: '16px',
              borderRadius: '8px 8px 0 0',
              marginRight: '8px',
              transition: 'all 0.2s'
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      {error && (
        <div style={{
          background: '#fee2e2',
          border: '1px solid #ef4444',
          color: '#dc2626',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '16px'
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          background: '#d1fae5',
          border: '1px solid #10b981',
          color: '#047857',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '16px'
        }}>
          {success}
        </div>
      )}

      {/* PASSWORD TAB */}
      {activeTab === 'password' && (
        <div className="settings-section">
          <h2 style={{ marginBottom: '16px', color: '#081E3F' }}>Change Password</h2>
          <p style={{ color: '#666', marginBottom: '24px' }}>
            Update your password to keep your account secure.
          </p>

          <form onSubmit={handlePasswordChange}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                Current Password
              </label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                New Password
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                required
                minLength={8}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
              <small style={{ color: '#666' }}>Minimum 8 characters</small>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                Confirm New Password
              </label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                background: '#B6862C',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}

      {/* SECURITY TAB (2FA) */}
      {activeTab === 'security' && (
        <div className="settings-section">
          <h2 style={{ marginBottom: '16px', color: '#081E3F' }}>Two-Factor Authentication</h2>
          <p style={{ color: '#666', marginBottom: '24px' }}>
            Add an extra layer of security to your account. When enabled, you'll need to enter 
            a code sent to your email when logging in.
          </p>

          <div style={{
            background: currentUser?.twoFactorEnabled ? '#d1fae5' : '#fef3c7',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '24px'
          }}>
            <strong>Status: </strong>
            {currentUser?.twoFactorEnabled ? (
              <span style={{ color: '#047857' }}>✅ Enabled</span>
            ) : (
              <span style={{ color: '#92400e' }}>⚠️ Not enabled</span>
            )}
          </div>

          {/* Backup Codes Display */}
          {showBackupCodes && backupCodes.length > 0 && (
            <div style={{
              background: '#fef3c7',
              border: '2px solid #f59e0b',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '24px'
            }}>
              <h3 style={{ color: '#92400e', marginBottom: '12px' }}>
                ⚠️ Save Your Backup Codes
              </h3>
              <p style={{ color: '#92400e', marginBottom: '16px', fontSize: '14px' }}>
                Keep these codes in a safe place. You can use them to access your account 
                if you can't receive the verification email.
              </p>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '8px',
                background: 'white',
                padding: '16px',
                borderRadius: '8px',
                fontFamily: 'monospace'
              }}>
                {backupCodes.map((code, index) => (
                  <div key={index} style={{ padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                    {code}
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(backupCodes.join('\n'));
                  alert('Backup codes copied to clipboard!');
                }}
                style={{
                  marginTop: '16px',
                  padding: '8px 16px',
                  background: '#081E3F',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                📋 Copy All Codes
              </button>
            </div>
          )}

          <form onSubmit={currentUser?.twoFactorEnabled ? handleDisableTwoFactor : handleEnableTwoFactor}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                Enter your password to {currentUser?.twoFactorEnabled ? 'disable' : 'enable'} 2FA
              </label>
              <input
                type="password"
                value={twoFactorPassword}
                onChange={(e) => setTwoFactorPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                background: currentUser?.twoFactorEnabled ? '#dc2626' : '#10b981',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading 
                ? 'Processing...' 
                : currentUser?.twoFactorEnabled 
                  ? 'Disable Two-Factor Auth' 
                  : 'Enable Two-Factor Auth'
              }
            </button>
          </form>
        </div>
      )}

      {/* ACCOUNT TAB */}
      {activeTab === 'account' && (
        <div className="settings-section">
          {/* Deactivate Account */}
          <div style={{ marginBottom: '48px' }}>
            <h2 style={{ marginBottom: '16px', color: '#081E3F' }}>Deactivate Account</h2>
            <p style={{ color: '#666', marginBottom: '16px' }}>
              Temporarily deactivate your account. Your profile will be hidden, but you can 
              reactivate anytime by logging in.
            </p>

            <form onSubmit={handleDeactivate}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Enter your password to deactivate
                </label>
                <input
                  type="password"
                  value={deactivatePassword}
                  onChange={(e) => setDeactivatePassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  background: '#f59e0b',
                  color: 'white',
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? 'Processing...' : 'Deactivate Account'}
              </button>
            </form>
          </div>

          {/* Delete Account */}
          <div style={{
            background: '#fef2f2',
            border: '2px solid #ef4444',
            padding: '24px',
            borderRadius: '12px'
          }}>
            <h2 style={{ marginBottom: '16px', color: '#dc2626' }}>⚠️ Delete Account</h2>
            <p style={{ color: '#7f1d1d', marginBottom: '16px' }}>
              <strong>Warning:</strong> This action is permanent. Your account will be 
              scheduled for deletion and all your data will be permanently removed after 30 days.
            </p>

            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                style={{
                  background: '#dc2626',
                  color: 'white',
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  cursor: 'pointer'
                }}
              >
                I want to delete my account
              </button>
            ) : (
              <form onSubmit={handleDelete}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#7f1d1d' }}>
                    Enter your password
                  </label>
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #ef4444',
                      borderRadius: '8px',
                      fontSize: '16px'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#7f1d1d' }}>
                    Type DELETE to confirm
                  </label>
                  <input
                    type="text"
                    value={deleteConfirmation}
                    onChange={(e) => setDeleteConfirmation(e.target.value)}
                    placeholder="DELETE"
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #ef4444',
                      borderRadius: '8px',
                      fontSize: '16px'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeletePassword('');
                      setDeleteConfirmation('');
                    }}
                    style={{
                      background: '#6b7280',
                      color: 'white',
                      padding: '12px 24px',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '16px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || deleteConfirmation !== 'DELETE'}
                    style={{
                      background: '#dc2626',
                      color: 'white',
                      padding: '12px 24px',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '16px',
                      cursor: loading || deleteConfirmation !== 'DELETE' ? 'not-allowed' : 'pointer',
                      opacity: loading || deleteConfirmation !== 'DELETE' ? 0.7 : 1
                    }}
                  >
                    {loading ? 'Processing...' : 'Permanently Delete Account'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;