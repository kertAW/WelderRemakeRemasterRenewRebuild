import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import CloseButton from '../components/CloseButton';

const COLORS = {
  primary: '#7b61ff',
  primaryHover: '#6b50e0',
  secondary: '#8a2be2',
  secondaryLight: 'rgba(138, 43, 226, 0.2)',
  textGray: '#666',
  borderGray: '#e0e0e0',
  backgroundLight: '#f5f0ff',
  white: '#ffffff',
  modalOverlay: 'rgb(193, 196, 255)',
} as const;

interface User {
  name: string;
  role: string;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<User>({ name: '', role: '' });

  useEffect(() => {
    const loadUserData = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsedUser: User = JSON.parse(storedUser);
          setUser(parsedUser);
          setFormData(parsedUser);
        } catch (error) {
          console.error('Ошибка при парсинге данных пользователя:', error);
        }
      }
    };
    
    loadUserData();
  }, []);

  const handleMouseEnter = useCallback((id: string) => setHoveredButton(id), []);
  const handleMouseLeave = useCallback(() => setHoveredButton(null), []);
  const handleMouseDown = useCallback((id: string) => setActiveButton(id), []);
  const handleMouseUp = useCallback(() => setActiveButton(null), []);
  
  const handleProfileClick = useCallback(() => setIsModalOpen(true), []);
  const handleCloseModal = useCallback(() => setIsModalOpen(false), []);

  const handleNavigateToDocs = useCallback(() => {
    navigate('/docs');
  }, [navigate]);

  const buttonStyle = {
    backgroundColor: '#7b61ff',
    color: 'white',
    border: 'none',
    padding: '12px 20px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    height: '50px' as const,
    fontWeight: 500,
    transition: 'transform 0.1s, background-color 0.2s, border-color 0.2s',
  };

  const getButtonStyles = (label: string) => {
    const id = `btn-${label}`;
    const isHovered = hoveredButton === id;
    const isActive = activeButton === id;

    return {
      ...buttonStyle,
      backgroundColor: isHovered ? '#6b50e0' : '#7b61ff', 
      transform: isActive ? 'scale(0.98)' : 'scale(1)', 
    };
  };

  const getWhiteButtonStyles = (label: string) => {
    const id = `btn-${label}`;
    const isHovered = hoveredButton === id;
    const isActive = activeButton === id;

    return {
      padding: '15px 0',
      borderBottom: '1px solid #eee',
      width: '100%',
      borderRadius: '10px',
      backgroundColor: 'white',
      border: `1px solid ${isHovered ? '#8a2be2' : 'rgba(138, 43, 226, 0.2)'}`,
      outline: 'none',
      cursor: 'pointer',
      transition: 'transform 0.1s, border-color 0.2s ease',
      margin: '5px 0',
      color: '#8a2be2',
      transform: isActive ? 'scale(0.98)' : 'scale(1)',
    };
  };

  // Обработчик для кнопки "Изображения"
  const handleImagesClick = useCallback(() => {
    navigate('/docs');
  }, [navigate]);

  // Обработчики для других кнопок (пока пустые, можно добавить позже)
  const handleDocumentsClick = useCallback(() => {
    // TODO: перейти на страницу документов (если она отдельная)
    console.log('Документы - пока не реализовано');
  }, []);

  const handleVideosClick = useCallback(() => {
    // TODO: перейти на страницу видео
    console.log('Видео материалы - пока не реализовано');
  }, []);

  const materialsBlockStyle = {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '15px',
    marginTop: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    width: '93%',
  };

  const readonlyInputStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '20px',
    border: `1px solid ${COLORS.borderGray}`,
    backgroundColor: COLORS.backgroundLight,
    fontSize: '16px',
    outline: 'none',
    color: COLORS.textGray,
    boxSizing: 'border-box' as const,
    fontFamily: 'sans-serif',
    cursor: 'default' as const,
    opacity: 0.8,
  };

  if (!user) {
    return <div style={{ fontFamily: 'sans-serif' }}>Загрузка...</div>;
  }

  return (
    <>
      <CloseButton />
      <div
        style={{
          maxWidth: '600px',
          margin: '50px auto',
          padding: '20px',
          borderRadius: '20px',
          fontFamily: 'sans-serif',
          width: '30%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ marginRight: '10px', fontWeight: '500' }}>{user.name}</div>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="40"
            height="40"
            fill="currentColor"
            style={{ color: '#7b61ff', cursor: 'pointer' }}
            viewBox="0 0 16 16"
            onClick={handleProfileClick}
          >
            <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
            <path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm12 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1v-1c0-1-1-4-6-4s-6 3-6 4v1a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" />
          </svg>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexDirection: 'column', width: '100%' }}>
          <button
            style={getButtonStyles('Назначенные задания')}
            onMouseEnter={() => handleMouseEnter('btn-Назначенные задания')}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => handleMouseDown('btn-Назначенные задания')}
            onMouseUp={handleMouseUp}
          >
            Назначенные задания →
          </button>
          <button
            style={{ ...getButtonStyles('Назначенные тесты'), marginBottom: '20px' }}
            onMouseEnter={() => handleMouseEnter('btn-Назначенные тесты')}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => handleMouseDown('btn-Назначенные тесты')}
            onMouseUp={handleMouseUp}
          >
            Назначенные тесты →
          </button>
        </div>

        <div style={materialsBlockStyle}>
          <h4 style={{ marginTop: '10px', fontWeight: '400' }}>Теоретические материалы</h4>
          <button
            onClick={handleDocumentsClick}
            style={getWhiteButtonStyles('Документы')}
            onMouseEnter={() => handleMouseEnter('btn-Документы')}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => handleMouseDown('btn-Документы')}
            onMouseUp={handleMouseUp}
          >
            Документы
          </button>
          <button
            onClick={handleVideosClick}
            style={getWhiteButtonStyles('Видео материалы')}
            onMouseEnter={() => handleMouseEnter('btn-Видео материалы')}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => handleMouseDown('btn-Видео материалы')}
            onMouseUp={handleMouseUp}
          >
            Видео материалы
          </button>
          <button
            onClick={handleImagesClick}
            style={getWhiteButtonStyles('Изображения')}
            onMouseEnter={() => handleMouseEnter('btn-Изображения')}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => handleMouseDown('btn-Изображения')}
            onMouseUp={handleMouseUp}
          >
            Изображения
          </button>
        </div>
      </div>

      {isModalOpen && (
        <>
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: COLORS.modalOverlay,
              backdropFilter: 'blur(2px)',
              zIndex: 999,
            }}
            onClick={handleCloseModal}
          />
          
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: COLORS.white,
              borderRadius: '20px',
              padding: '30px',
              zIndex: 1000,
              minWidth: '400px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
              animation: 'modalFadeIn 0.3s ease',
              fontFamily: 'sans-serif',
            }}
          >
            <button
              onClick={handleCloseModal}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: '#999',
                transition: 'color 0.2s',
                padding: '5px',
                lineHeight: '1',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#7b61ff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#999';
              }}
            >
              ×
            </button>
            
            <h2 style={{ 
              marginBottom: '20px', 
              color: '#666', 
              fontSize: '18px', 
              fontWeight: '400',
              textAlign: 'center'
            }}>
              Полная информация об ученике
            </h2>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px' }}>
                ФИО
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                readOnly
                style={readonlyInputStyle}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px' }}>
                Группа
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                readOnly
                style={readonlyInputStyle}
              />
            </div>
            
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px' }}>
                Логин
              </label>
              <input
                type="text"
                name="role"
                value={formData.role}
                readOnly
                style={readonlyInputStyle}
              />
            </div>
          </div>
          
          <style>
            {`
              @keyframes modalFadeIn {
                from {
                  opacity: 0;
                  transform: translate(-50%, -45%);
                }
                to {
                  opacity: 1;
                  transform: translate(-50%, -50%);
                }
              }
            `}
          </style>
        </>
      )}
    </>
  );
};

export default Dashboard;