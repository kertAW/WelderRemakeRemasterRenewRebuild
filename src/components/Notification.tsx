import { useState, useEffect } from 'react';


const COLORS = {
  success: '#28a745',
  danger: '#dc3545',
  white: '#ffffff',
  textGray: '#333',
} as const;

export function Notification({ message, type = 'success', duration = 4000 }: 
  {message: string; type?: 'success' | 'error'; duration?: number}
) 
{
  const [visible, setVisible] = useState(!!message);

  useEffect(() => {
    if (message) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), duration);
      return () => clearTimeout(timer);
    }
  }, [message]);

  if (!visible) return null;

  const borderColor = type === 'success' ? COLORS.success : COLORS.danger; 
  const backgroundColor = COLORS.white; 
  const textColor = COLORS.textGray; 

  return (
    <div 
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 1000,
        padding: '16px 24px',
        borderRadius: '8px',
        backgroundColor: backgroundColor,
        border: `2px solid ${borderColor}`,
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        fontSize: '16px',
        fontWeight: 500,
        color: textColor,
        maxWidth: '300px', 
        lineHeight: '1.4',
        fontFamily: 'sans-serif'
      }}
    >
      {message}
    </div>
  );
}