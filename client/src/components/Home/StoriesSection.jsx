// components/Home/StoriesSection.jsx
import React from 'react';
import { Plus } from 'lucide-react';

const StoriesSection = () => {
  const dummyStories = [
    { 
      id: 1, 
      user: 'John Warren', 
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60&h=60&fit=crop&crop=face',
      hasStory: false // This will be the "add story" item
    },
    { 
      id: 2, 
      user: 'Sarah Chen', 
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b88771bd?w=60&h=60&fit=crop&crop=face',
      hasStory: true
    },
    { 
      id: 3, 
      user: 'Marcus R', 
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
      hasStory: true
    },
    { 
      id: 4, 
      user: 'Emily Park', 
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face',
      hasStory: true
    },
    { 
      id: 5, 
      user: 'Alex Kim', 
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
      hasStory: true
    },
  ];

  const handleAddStory = () => {
    console.log('Add story clicked');
    // Handle add story logic
  };

  const handleStoryClick = (story) => {
    console.log('Story clicked:', story.user);
    // Handle story view logic
  };

  return (
    <div className="stories-section">
      <h2>Stories</h2>
      <div className="stories-scroll">
        {/* Add Story Button */}
        <div className="story-item add-story" onClick={handleAddStory}>
          <div className="story-avatar add-avatar">
            <Plus size={16} />
          </div>
          <span>Add Story</span>
        </div>
        
        {/* User Stories */}
        {dummyStories.filter(story => story.hasStory).map(story => (
          <div 
            key={story.id} 
            className="story-item" 
            onClick={() => handleStoryClick(story)}
          >
            <div 
              className="story-avatar"
              style={{ backgroundImage: `url(${story.avatar})` }}
            />
            <span>{story.user}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoriesSection;