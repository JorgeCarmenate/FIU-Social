// components/Profile/CoverUpload.jsx (Note: Use exact case as your file)
import React, { useRef } from 'react';
import { Camera } from 'lucide-react';

const CoverUpload = ({ currentCover, onCoverChange, isEditing }) => {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onCoverChange(e.target.result, file);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClick = () => {
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="cover-container" onClick={handleClick}>
      <img 
        src={currentCover} 
        alt="Profile cover" 
        className="cover-image"
      />
      {isEditing && (
        <>
          <div className="cover-overlay">
            <Camera size={24} />
            <span>Change Cover Photo</span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </>
      )}
    </div>
  );
};

export default CoverUpload;