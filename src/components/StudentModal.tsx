import React, { useState, useEffect } from 'react';

const COLORS = {
  primary: '#7b61ff',
  borderGray: '#e0e0e0',
  backgroundLight: '#f5f0ff',
  textGray: '#666',
  white: '#ffffff',
} as const;

interface Student {
  id: number;
  name: string;
  groupNumber: string;
  login?: string;
  password?: string;
}

interface StudentModalProps {
  student: Student | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedStudent: Student) => void;
  existingGroups?: string[];
  onAddNewGroup?: (newGroup: string) => void;
}

const StudentModal: React.FC<StudentModalProps> = ({ 
  student, 
  isOpen, 
  onClose, 
  onSave,
  existingGroups = ['ПГ-01', 'ПГ-02', 'ПГ-03', 'ehehe'],
  onAddNewGroup
}) => {
  const [formData, setFormData] = useState<Student>({
    id: 0,
    name: '',
    groupNumber: '',
    login: '',
    password: '',
  });
  const [showGroupSuggestions, setShowGroupSuggestions] = useState<boolean>(false);
  const [filteredGroups, setFilteredGroups] = useState<string[]>([]);
  const [isNewGroup, setIsNewGroup] = useState<boolean>(false);
  const [currentGroups, setCurrentGroups] = useState<string[]>(existingGroups);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const generateRandomPassword = () => {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '^#$&*%';
    
    const allChars = uppercase + lowercase + numbers + special;
    
    let password = '';
    
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];
    
    const remainingLength = Math.floor(Math.random() * 5) + 4; 
    for (let i = 0; i < remainingLength; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    password = password.split('').sort(() => Math.random() - 0.5).join('');
    
    return password;
  };

  const generateLoginFromName = (fullName: string) => {
    if (!fullName.trim()) return '';
    
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].toLowerCase();
    } else if (parts.length === 2) {
      return `${parts[0].toLowerCase()}.${parts[1].toLowerCase()}`;
    } else {
      const lastName = parts[0];
      const firstName = parts[1];
      const middleName = parts[2];
      return `${lastName.toLowerCase()}.${firstName.charAt(0).toLowerCase()}${middleName.charAt(0).toLowerCase()}`;
    }
  };

  const validateForm = (): boolean => {
    if (!formData.name || formData.name.trim() === '') {
      showNotification('ФИО не может быть пустым', 'error');
      return false;
    }
    
    if (formData.name.trim().split(/\s+/).length < 2) {
      showNotification('Пожалуйста, введите полное ФИО (Фамилия, Имя, Отчество)', 'error');
      return false;
    }

    if (!formData.groupNumber || formData.groupNumber.trim() === '') {
      showNotification('Номер группы не может быть пустой', 'error');
      return false;
    }

    if (!formData.login || formData.login.trim() === '') {
      showNotification('Логин не может быть пустой', 'error');
      return false;
    }

    if (!formData.password || formData.password.trim() === '') {
      showNotification('Пароль не может быть пустой', 'error');
      return false;
    }

    return true;
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({ 
      ...prev, 
      name: name,
      login: generateLoginFromName(name) || prev.login,
    }));
  };

  // Генерация нового пароля
  const handleGeneratePassword = () => {
    const newPassword = generateRandomPassword();
    setFormData(prev => ({ ...prev, password: newPassword }));
    showNotification('Новый пароль сгенерирован', 'success');
  };

  useEffect(() => {
    setCurrentGroups(existingGroups);
  }, [existingGroups]);

  useEffect(() => {
    if (student) {
      const initialPassword = student.password || generateRandomPassword();
      const initialLogin = student.login || (student.name ? generateLoginFromName(student.name) : '');
      
      setFormData({
        ...student,
        login: initialLogin,
        password: initialPassword,
      });
      setIsNewGroup(false);
    }
  }, [student]); 

  if (!isOpen || !student) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'name') {
      handleNameChange(value);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    if (name === 'groupNumber') {
      const filtered = currentGroups.filter(group => 
        group.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredGroups(filtered);
      setShowGroupSuggestions(true);
      
      const groupExists = currentGroups.some(group => group === value);
      setIsNewGroup(value !== '' && !groupExists);
    }
  };

  const handleGroupSelect = (group: string) => {
    setFormData(prev => ({ ...prev, groupNumber: group }));
    setShowGroupSuggestions(false);
    setIsNewGroup(false);
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    if (isNewGroup && formData.groupNumber && formData.groupNumber.trim() !== '') {
      const newGroup = formData.groupNumber.trim();
      
      if (!currentGroups.includes(newGroup)) {
        const updatedGroups = [...currentGroups, newGroup];
        setCurrentGroups(updatedGroups);
        
        if (onAddNewGroup) {
          onAddNewGroup(newGroup);
        }
      }
    }
    
    onSave(formData);
    showNotification('Студент успешно сохранен', 'success');
    onClose();
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '20px',
    border: `1px solid ${COLORS.borderGray}`,
    backgroundColor: COLORS.white,
    fontSize: '16px',
    outline: 'none',
    color: COLORS.textGray,
    boxSizing: 'border-box' as const,
    fontFamily: 'sans-serif',
    transition: 'border-color 0.2s ease',
  };

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#8153d6',
          opacity: 0.3,
          backdropFilter: 'blur(3px)',
          zIndex: 999,
        }}
        onClick={onClose}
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
          minWidth: '450px',
          maxWidth: '500px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          animation: 'modalFadeIn 0.3s ease',
          fontFamily: 'sans-serif',
        }}
      >
        <button
          onClick={onClose}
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
            e.currentTarget.style.color = COLORS.primary;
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
          Редактирование студента
        </h2>
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            Фамилия Имя Отчество <span style={{ color: '#f44336' }}>*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            style={inputStyle}
            placeholder="Введите ФИО"
          />
        </div>
        
        <div style={{ marginBottom: '20px', position: 'relative' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            {isNewGroup ? '✏️ Создать новую группу' : 'Номер группы'} <span style={{ color: '#f44336' }}>*</span>
          </label>
          <input
            type="text"
            name="groupNumber"
            value={formData.groupNumber}
            onChange={handleChange}
            onFocus={() => {
              const filtered = currentGroups.filter(group => 
                group.toLowerCase().includes(formData.groupNumber.toLowerCase())
              );
              setFilteredGroups(filtered);
              setShowGroupSuggestions(true);
            }}
            onBlur={() => {
              setTimeout(() => setShowGroupSuggestions(false), 200);
            }}
            style={{
              ...inputStyle,
              borderColor: isNewGroup ? COLORS.primary : COLORS.borderGray,
              backgroundColor: isNewGroup ? COLORS.backgroundLight : COLORS.white,
            }}
            placeholder="Введите номер группы"
          />
          
          {showGroupSuggestions && filteredGroups.length > 0 && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              backgroundColor: COLORS.white,
              border: `1px solid ${COLORS.borderGray}`,
              borderRadius: '10px',
              maxHeight: '150px',
              overflowY: 'auto',
              zIndex: 1001,
              marginTop: '4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}>
              {filteredGroups.map((group, index) => (
                <div
                  key={index}
                  onClick={() => handleGroupSelect(group)}
                  style={{
                    padding: '10px 12px',
                    cursor: 'pointer',
                    borderBottom: index < filteredGroups.length - 1 ? `1px solid ${COLORS.borderGray}` : 'none',
                    transition: 'background-color 0.2s ease',
                    fontSize: '14px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = COLORS.white;
                  }}
                >
                  {group}
                </div>
              ))}
            </div>
          )}
          
          {isNewGroup && formData.groupNumber && (
            <div style={{
              marginTop: '8px',
              fontSize: '12px',
              color: COLORS.primary,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>✨</span>
              <span>Будет создана новая группа "{formData.groupNumber}"</span>
            </div>
          )}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            Логин <span style={{ color: '#f44336' }}>*</span>
          </label>
          <input
            type="text"
            name="login"
            value={formData.login}
            onChange={handleChange}
            style={inputStyle}
            placeholder="Введите логин"
          />
        </div>

        <div style={{ marginBottom: '25px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            Пароль <span style={{ color: '#f44336' }}>*</span>
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={inputStyle}
              placeholder="Сгенерируется автоматически"
            />
            <button
              type="button"
              onClick={handleGeneratePassword}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: COLORS.primary,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              }}
              title="Сгенерировать новый пароль"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13h-5a.5.5 0 0 1-.46-.302l-.761-1.77a2 2 0 0 0-.453-.618A5.98 5.98 0 0 1 2 6m3 8.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1-.5-.5"/>
              </svg>
            </button>
          </div>
          
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={handleSave}
            style={{
              padding: '10px 20px',
              backgroundColor: COLORS.primary,
              color: COLORS.white,
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease',
              fontFamily: 'inherit',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#6b50e0';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.primary;
            }}
          >
            Сохранить
          </button>
        </div>
      </div>

      {notification && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 10000,
            padding: '16px 24px',
            borderRadius: '8px',
            backgroundColor: '#fff',
            border: `2px solid ${notification.type === 'success' ? '#4CAF50' : '#F44336'}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            fontSize: '16px',
            fontWeight: 500,
            color: '#333',
            maxWidth: '300px',
            lineHeight: '1.4',
            fontFamily: 'sans-serif',
            animation: 'slideIn 0.3s ease',
          }}
        >
          {notification.message}
        </div>
      )}
      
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
          @keyframes slideIn {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </>
  );
};

export default StudentModal;