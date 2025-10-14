// components/Navigation/NavigationContainer.jsx
import React from 'react';
import { useLocation } from 'react-router-dom';
import useResponsive from '../../hooks/useResponsive';
import BottomNavigation from './BottomNavigation';
import DesktopNavigation from './DesktopNavigation';
import CreatePostButton from './CreatePostButton';

const NavigationContainer = ({ children }) => {
  const { isMobile } = useResponsive();
  const location = useLocation();

  return (
    <div className="app-container">
      {/* Desktop Navigation - Story 7 */}
      {!isMobile && <DesktopNavigation currentPath={location.pathname} />}
      
      {/* Main Content Area */}
      <main className={`main-content ${!isMobile ? 'desktop' : 'mobile'}`}>
        {/* Universal Create Post Button - Story 2 */}
        <CreatePostButton />
        
        {/* Page Content */}
        {children}
      </main>
      
      {/* Mobile Bottom Navigation - Story 1 */}
      {isMobile && <BottomNavigation currentPath={location.pathname} />}
    </div>
  );
};

export default NavigationContainer;