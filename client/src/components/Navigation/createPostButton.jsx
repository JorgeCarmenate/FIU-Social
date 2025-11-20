// components/Navigation/CreatePostButton.jsx
import React, { useState } from 'react';
import { Plus } from 'lucide-react';

const CreatePostButton = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreatePost = () => {
    setIsModalOpen(true);
    // For now, just log - you can add modal later
    console.log('Create post clicked');
  };

  return (
    <button
      className="create-post-button"
      onClick={handleCreatePost}
      aria-label="Create new post"
    >
      <Plus size={20} aria-hidden="true" />
      <span className="button-text">Post</span>
    </button>
  );
};

export default CreatePostButton;