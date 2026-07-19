import React from 'react';

function TitleBar() {
  const isElectron = window.electronAPI !== undefined;

  const handleMinimize = () => window.electronAPI?.minimizeWindow();
  const handleMaximize = () => window.electronAPI?.maximizeWindow();
  const handleClose = () => window.electronAPI?.closeWindow();

  return (
    <div className="title-bar">
      <div className="title-bar-drag">
        <div className="title-bar-logo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
          <span className="title-bar-text">DocForge</span>
        </div>
      </div>
      {isElectron && (
        <div className="title-bar-controls">
          <button className="title-btn" onClick={handleMinimize} aria-label="Minimize">
            <svg width="12" height="12" viewBox="0 0 12 12">
              <rect y="5" width="12" height="1.5" fill="currentColor" />
            </svg>
          </button>
          <button className="title-btn" onClick={handleMaximize} aria-label="Maximize">
            <svg width="12" height="12" viewBox="0 0 12 12">
              <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <button className="title-btn title-btn-close" onClick={handleClose} aria-label="Close">
            <svg width="12" height="12" viewBox="0 0 12 12">
              <line x1="1" y1="1" x2="11" y2="11" stroke="currentColor" strokeWidth="1.5" />
              <line x1="11" y1="1" x2="1" y2="11" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

export default TitleBar;
