// pages/Home.jsx - Main Home Page
import React from 'react';
import FeedContainer from '../components/Home/FeedContainer';
import './Home.css';

const Home = () => {
  return (
    <div className="home-page">
      <header className="page-header">
        <h1>Home Feed</h1>
        <p className="page-subtitle">Stay connected with the FIU Panthers community</p>
      </header>
      <FeedContainer />
    </div>
  );
};

export default Home;