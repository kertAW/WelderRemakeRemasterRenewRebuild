import React from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';

interface CloseButtonProps {
  className?: string;
  style?: React.CSSProperties;
}

const CloseButton: React.FC<CloseButtonProps> = ({ className, style }) => {
  const handleClose = async () => {
    const appWindow = getCurrentWindow();
    await appWindow.close();
  };

  return (
    <button
      onClick={handleClose}
      className={className}
      style={{
        position: 'fixed',
        top: '12px',
        right: '12px',
        width: '32px',
        height: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        color: '#000000',
        fontSize: '18px',
        fontWeight: 'bold',
        transition: 'all 0.2s ease',
        zIndex: 9999,
        ...style
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
      onMouseDown={(e) => {
        e.currentTarget.style.color = '#ff4444';
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.color = '#000000';
      }}
    >
      ✕
    </button>
  );
};

export default CloseButton;