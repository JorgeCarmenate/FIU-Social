// components/Profile/ProfilePosts.jsx
import React from 'react';
import { Plus } from 'lucide-react';

const ProfilePosts = ({ user }) => {
  const userPosts = user.posts || [];

  return (
    <div className="profile-posts">
      <div className="posts-header">
        <h2>Posts</h2>
        <button className="add-post-btn">
          <Plus size={16} />
          New Post
        </button>
      </div>
      
      {userPosts.length > 0 ? (
        <div className="posts-grid">
          {userPosts.map((post, index) => (
            <div key={index} className="post-preview">
              <p>{post.content}</p>
              <span className="post-date">
                {new Date(post.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-posts">
          <Plus size={32} />
          <h3>No posts yet</h3>
          <p>Start sharing your thoughts with the FIU community!</p>
          <button className="create-first-post-btn">Create your first post</button>
        </div>
      )}
    </div>
  );
};

export default ProfilePosts;