// components/Home/FeedContainer.jsx
import React from 'react';
import Posts from './Posts';
import StoriesSection from './StoriesSection';
import { dummyPostsData } from '../../assets/assets';

const FeedContainer = () => {
  return (
    <div className="feed-container">
      <StoriesSection />
      
      <div className="posts-feed">
        {dummyPostsData.map(post => (
          <Posts key={post._id} post={post} />
        ))}
      </div>
    </div>
  );
};

export default FeedContainer;