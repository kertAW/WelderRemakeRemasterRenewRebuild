import React, { useState, useEffect, useRef } from 'react';


const COLORS = {
  primary: '#7b61ff',
  primaryHover: '#6b50e0',
  borderGray: '#e0e0e0',
  backgroundLight: '#f5f0ff',
  textGray: '#666',
  white: '#ffffff',
  success: '#28a745',
  danger: '#dc3545',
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
  isNewStudent?: boolean;
}

const StudentModal: React.FC<StudentModalProps> = ({
  student,
  isOpen,
  onClose,
  onSave,
  existingGroups = ['ПГ-01', 'ПГ-02', 'ПГ-03', 'ehehe'],
  onAddNewGroup,
  isNewStudent = false
}) => {
  const [formData, setFormData] = useState<Student>({
    id: 0,
    name: '',
    groupNumber: '',
    login: '',
    password: '',
  });
  const [lastName, setLastName] = useState<string>('');
  const [firstName, setFirstName] = useState<string>('');
  const [middleName, setMiddleName] = useState<string>('');
  const [showGroupSuggestions, setShowGroupSuggestions] = useState<boolean>(false);
  const [filteredGroups, setFilteredGroups] = useState<string[]>([]);
  const [isNewGroup, setIsNewGroup] = useState<boolean>(false);
  const [currentGroups, setCurrentGroups] = useState<string[]>(existingGroups);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [passwordError, setPasswordError] = useState<string>('');

  const lastNameInputRef = useRef<HTMLInputElement>(null);
  const firstNameInputRef = useRef<HTMLInputElement>(null);
  const middleNameInputRef = useRef<HTMLInputElement>(null);
  const groupInputRef = useRef<HTMLInputElement>(null);
  const loginInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const isAnimatingRef = useRef(false);

  const prevStudentRef = useRef<Student | null>(null);
  const isInitializedRef = useRef(false);

  const initialDataRef = useRef({
    lastName: '',
    firstName: '',
    middleName: '',
    groupNumber: '',
    login: '',
    password: '',
  });

  useEffect(() => {
    if (isOpen) {
      const timer1 = setTimeout(() => {
        if (lastNameInputRef.current) {
          lastNameInputRef.current.focus();
        }
      }, 50);

      const timer2 = setTimeout(() => {
        if (lastNameInputRef.current) {
          lastNameInputRef.current.focus();
        }
      }, 150);

      requestAnimationFrame(() => {
        setTimeout(() => {
          if (lastNameInputRef.current) {
            lastNameInputRef.current.focus();
          }
        }, 250);
      });

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    } else {
      setPasswordError('');
    }
  }, [isOpen]);

  const validatePassword = (password: string): { isValid: boolean; error: string } => {
    if (!password || password.trim() === '') {
      return { isValid: false, error: 'Пароль не может быть пустым' };
    }

    if (password.length < 6) {
      return { isValid: false, error: 'Пароль должен содержать минимум 6 символов' };
    }

    if (!/\d/.test(password)) {
      return { isValid: false, error: 'Пароль должен содержать минимум 1 цифру' };
    }

    if (!/[a-z]/.test(password)) {
      return { isValid: false, error: 'Пароль должен содержать минимум 1 строчную букву' };
    }

    return { isValid: true, error: '' };
  };

  const formatPassword = (password: string): string => {
    const cleanPassword = password.replace(/-/g, '');

    if (cleanPassword.length <= 3) {
      return cleanPassword;
    }

    const firstPart = cleanPassword.substring(0, 3);
    const secondPart = cleanPassword.substring(3, 6);

    if (secondPart) {
      return `${firstPart}-${secondPart}`;
    }

    return firstPart;
  };

  const getCleanPassword = (password: string): string => {
    return password.replace(/-/g, '');
  };

  const hasDataChanged = (): boolean => {
    return lastName !== initialDataRef.current.lastName ||
      firstName !== initialDataRef.current.firstName ||
      middleName !== initialDataRef.current.middleName ||
      formData.groupNumber !== initialDataRef.current.groupNumber ||
      formData.login !== initialDataRef.current.login ||
      formData.password !== initialDataRef.current.password;
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const generateRandomPassword = (): string => {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';

    let password = '';
    password += numbers[Math.floor(Math.random() * numbers.length)];
    const allChars = lowercase + numbers;
    for (let i = 0; i < 5; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    password = password.split('').sort(() => Math.random() - 0.5).join('');

    return password;
  };

  const handlePasswordChange = (value: string) => {
    const sanitizedValue = value.replace(/[^a-z0-9-]/g, '');
    const formattedPassword = formatPassword(sanitizedValue);
    const limitedPassword = formattedPassword.substring(0, 7);

    setFormData(prev => ({ ...prev, password: limitedPassword }));
  };

  const combineFullName = (last: string, first: string, middle: string) => {
    const parts = [last, first, middle].filter(part => part.trim() !== '');
    return parts.join(' ');
  };

  const updateFullName = (last: string, first: string, middle: string) => {
    const fullName = combineFullName(last, first, middle);
    setFormData(prev => ({
      ...prev,
      name: fullName,
    }));
  };

  const handleLastNameChange = (value: string) => {
    setLastName(value);
    updateFullName(value, firstName, middleName);
  };

  const handleFirstNameChange = (value: string) => {
    setFirstName(value);
    updateFullName(lastName, value, middleName);
  };

  const handleMiddleNameChange = (value: string) => {
    setMiddleName(value);
    updateFullName(lastName, firstName, value);
  };

  const handleGeneratePassword = () => {
    const newPassword = generateRandomPassword();
    const formattedPassword = formatPassword(newPassword);
    setFormData(prev => ({ ...prev, password: formattedPassword }));
    showNotification('Новый пароль сгенерирован', 'success');
  };

  const validateForm = (): boolean => {
    if (!lastName.trim()) {
      showNotification('Пожалуйста, заполните поле "Фамилия"', 'error');
      lastNameInputRef.current?.focus();
      return false;
    }

    if (!firstName.trim()) {
      showNotification('Пожалуйста, заполните поле "Имя"', 'error');
      firstNameInputRef.current?.focus();
      return false;
    }

    if (!formData.groupNumber || formData.groupNumber.trim() === '') {
      showNotification('Номер группы не может быть пустым', 'error');
      groupInputRef.current?.focus();
      return false;
    }

    if (!formData.login || formData.login.trim() === '') {
      showNotification('Логин не может быть пустым', 'error');
      loginInputRef.current?.focus();
      return false;
    }

    const cleanPassword = getCleanPassword(formData.password);
    if (!cleanPassword || cleanPassword.trim() === '') {
      showNotification('Пароль не может быть пустым', 'error');
      passwordInputRef.current?.focus();
      return false;
    }

    const passwordValidation = validatePassword(cleanPassword);
    if (!passwordValidation.isValid) {
      showNotification(passwordValidation.error, 'error');
      setPasswordError(passwordValidation.error);
      passwordInputRef.current?.focus();
      return false;
    }

    return true;
  };

  useEffect(() => {
    setCurrentGroups(existingGroups);
  }, [existingGroups]);

  useEffect(() => {
    if (!isOpen) {
      isInitializedRef.current = false;
      prevStudentRef.current = null;
      return;
    }

    const studentChanged = JSON.stringify(student) !== JSON.stringify(prevStudentRef.current);

    if (isInitializedRef.current && !studentChanged) {
      return;
    }

    prevStudentRef.current = student ? { ...student } : null;

    if (isNewStudent) {
      const newPassword = generateRandomPassword();
      const formattedPassword = formatPassword(newPassword);

      setFormData({
        id: Date.now(),
        name: '',
        groupNumber: '',
        login: '',
        password: formattedPassword,
      });
      setLastName('');
      setFirstName('');
      setMiddleName('');
      setIsNewGroup(false);
      setPasswordError('');

      initialDataRef.current = {
        lastName: '',
        firstName: '',
        middleName: '',
        groupNumber: '',
        login: '',
        password: formattedPassword,
      };
    } else if (student) {
      const initialPassword = student.password ? formatPassword(student.password) : formatPassword(generateRandomPassword());
      const initialLogin = student.login || '';

      setFormData({
        ...student,
        login: initialLogin,
        password: initialPassword,
      });

      const nameParts = student.name.split(' ');
      const lName = nameParts[0] || '';
      const fName = nameParts[1] || '';
      const mName = nameParts[2] || '';

      setLastName(lName);
      setFirstName(fName);
      setMiddleName(mName);
      setIsNewGroup(false);
      setPasswordError('');

      initialDataRef.current = {
        lastName: lName,
        firstName: fName,
        middleName: mName,
        groupNumber: student.groupNumber || '',
        login: initialLogin,
        password: initialPassword,
      };
    }

    isInitializedRef.current = true;
  }, [student, isNewStudent, isOpen]);

  useEffect(() => {
    const cleanPassword = getCleanPassword(formData.password);
    if (cleanPassword.length > 0) {
      const validation = validatePassword(cleanPassword);
      setPasswordError(validation.error);
    } else if (formData.password.length > 0) {
      setPasswordError('Пароль не может быть пустым');
    } else {
      setPasswordError('');
    }
  }, [formData.password]);

  const triggerPulse = () => {
    if (!modalRef.current) return;

    const modal = modalRef.current;
    modal.style.animation = 'none';
    void modal.offsetWidth;
    modal.style.animation = 'pulse 0.6s ease';
    setTimeout(() => {
      modal.style.animation = '';
    }, 600);
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === 'login') {
      setFormData(prev => ({ ...prev, login: value }));
    } else if (name === 'groupNumber') {
      setFormData(prev => ({ ...prev, groupNumber: value }));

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
    const cleanPassword = getCleanPassword(formData.password);
    const studentData = {
      ...formData,
      password: cleanPassword
    };

    onSave(studentData);
    showNotification(isNewStudent ? 'Обучающийся успешно добавлен' : 'Обучающийся успешно сохранен', 'success');
    onClose();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      if (hasDataChanged()) {
        triggerPulse();
      } else {
        handleClose();
      }
    }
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

  const handleKeyDown = (e: React.KeyboardEvent, nextField: 'firstName' | 'middleName' | 'groupNumber' | 'login' | 'password' | null) => {
    if (e.key === 'Enter') {
      e.preventDefault();

      const fieldMap = {
        firstName: firstNameInputRef,
        middleName: middleNameInputRef,
        groupNumber: groupInputRef,
        login: loginInputRef,
        password: passwordInputRef,
      };

      if (nextField && fieldMap[nextField]) {
        fieldMap[nextField].current?.focus();
      } else if (!nextField) {
        handleSave();
      }
    }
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
          backgroundColor: COLORS.primary,
          opacity: 0.3,
          backdropFilter: 'blur(3px)',
          zIndex: 999,
        }}
        onClick={handleOverlayClick}
      />

      <div
        ref={modalRef}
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
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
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
          {isNewStudent ? 'Добавление нового обучающегося' : 'Редактирование обучающегося'}
        </h2>

        <input
          type="text"
          name="fake_username"
          style={{ display: 'none' }}
          autoComplete="off"
          tabIndex={-1}
          aria-hidden="true"
        />
        <input
          type="password"
          name="fake_password"
          style={{ display: 'none' }}
          autoComplete="off"
          tabIndex={-1}
          aria-hidden="true"
        />

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            Фамилия <span style={{ color: COLORS.danger }}>*</span>
          </label>
          <input
            ref={lastNameInputRef}
            type="text"
            value={lastName}
            onChange={(e) => handleLastNameChange(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, 'firstName')}
            style={inputStyle}
            placeholder="Введите фамилию"
            autoFocus
            autoComplete="off"
            name="lastname"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            Имя <span style={{ color: COLORS.danger }}>*</span>
          </label>
          <input
            ref={firstNameInputRef}
            type="text"
            value={firstName}
            onChange={(e) => handleFirstNameChange(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, 'middleName')}
            style={inputStyle}
            placeholder="Введите имя"
            autoComplete="off"
            name="firstname"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            Отчество
          </label>
          <input
            ref={middleNameInputRef}
            type="text"
            value={middleName}
            onChange={(e) => handleMiddleNameChange(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, 'groupNumber')}
            style={inputStyle}
            placeholder="Введите отчество"
            autoComplete="off"
            name="middlename"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </div>

        <div style={{ marginBottom: '20px', position: 'relative' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            {isNewGroup ? '✏️ Создать новую группу' : 'Номер группы'} <span style={{ color: COLORS.danger }}>*</span>
          </label>
          <div style={{ position: 'relative' }}>
            <input
              ref={groupInputRef}
              type="text"
              name="groupNumber"
              value={formData.groupNumber}
              onChange={handleChange}
              onKeyDown={(e) => handleKeyDown(e, 'login')}
              onFocus={() => {
                const filtered = currentGroups.filter(group =>
                  group.toLowerCase().includes(formData.groupNumber.toLowerCase())
                );
                setFilteredGroups(filtered);
                setShowGroupSuggestions(true);
              }}
              onBlur={(e) => {
                const relatedTarget = e.relatedTarget as HTMLElement;
                if (relatedTarget && relatedTarget.closest('button')) {
                  return;
                }
                setTimeout(() => setShowGroupSuggestions(false), 200);
              }}
              style={{
                ...inputStyle,
                borderColor: isNewGroup ? COLORS.primary : COLORS.borderGray,
                backgroundColor: isNewGroup ? COLORS.backgroundLight : COLORS.white,
                paddingRight: '40px',
              }}
              placeholder="Введите номер группы"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => {
                if (!showGroupSuggestions) {
                  const filtered = currentGroups.filter(group =>
                    group.toLowerCase().includes(formData.groupNumber.toLowerCase())
                  );
                  setFilteredGroups(filtered);
                  groupInputRef.current?.focus();
                }
                setShowGroupSuggestions(!showGroupSuggestions);
              }}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
                transition: 'all 0.2s ease',
                zIndex: 2,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
              title={showGroupSuggestions ? 'Скрыть список групп' : 'Показать список групп'}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke={showGroupSuggestions ? COLORS.primary : '#999'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  transition: 'all 0.2s ease',
                  transform: showGroupSuggestions ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {!showGroupSuggestions && !formData.groupNumber && (
              <div
                style={{
                  position: 'absolute',
                  right: '42px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '11px',
                  color: '#999',
                  pointerEvents: 'none',
                  opacity: 0.7,
                }}
              >
              </div>
            )}
          </div>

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
              <div style={{
                padding: '8px 12px',
                borderBottom: `1px solid ${COLORS.borderGray}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: COLORS.backgroundLight,
                borderTopLeftRadius: '10px',
                borderTopRightRadius: '10px',
                position: 'sticky',
                top: 0,
                zIndex: 1,
              }}>
                <span style={{ fontSize: '12px', color: '#666', fontWeight: '500' }}>
                  Доступные группы ({filteredGroups.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowGroupSuggestions(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '2px 4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    color: '#999',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = COLORS.white;
                    e.currentTarget.style.color = COLORS.danger;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#999';
                  }}
                  title="Закрыть список"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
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
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = COLORS.white;
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={COLORS.primary}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  {group}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            Логин <span style={{ color: COLORS.danger }}>*</span>
          </label>
          <input
            ref={loginInputRef}
            type="text"
            name="login"
            value={formData.login}
            onChange={handleChange}
            onKeyDown={(e) => handleKeyDown(e, 'password')}
            style={inputStyle}
            placeholder="Введите логин"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </div>

        <div style={{ marginBottom: '25px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
            Пароль <span style={{ color: COLORS.danger }}>*</span>
          </label>
          <div style={{ position: 'relative' }}>
            <input
              ref={passwordInputRef}
              type="text"
              name="new-password"
              value={formData.password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, null)}
              style={{
                ...inputStyle,
                borderColor: formData.password ? (passwordError === '' ? COLORS.success : COLORS.danger) : COLORS.borderGray,
                letterSpacing: '2px',
                fontFamily: 'monospace',
              }}
              placeholder="xxx-xxx"
              maxLength={7}
              autoComplete="new-password"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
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
                <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13h-5a.5.5 0 0 1-.46-.302l-.761-1.77a2 2 0 0 0-.453-.618A5.98 5.98 0 0 1 2 6m3 8.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1-.5-.5" />
              </svg>
            </button>
          </div>
        </div>

        <div style={{
          marginTop: '4px',
          fontSize: '11px',
          color: '#999',
          marginBottom: '16px'
        }}>
          Требования: минимум 6 символов, 1 цифра, 1 строчная буква
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={handleClose}
            style={{
              padding: '10px 20px',
              backgroundColor: COLORS.white,
              color: COLORS.textGray,
              border: `1px solid ${COLORS.borderGray}`,
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease',
              fontFamily: 'inherit',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.white;
            }}
          >
            Отмена
          </button>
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
              e.currentTarget.style.backgroundColor = COLORS.primaryHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.primary;
            }}
          >
            {isNewStudent ? 'Добавить' : 'Сохранить'}
          </button>
        </div>
      </div>

      {notification && (
        <div
          style={{
            position: 'fixed',
            top: '16px',
            right: '16px',
            zIndex: 10001,
            padding: '12px 20px',
            borderRadius: '8px',
            backgroundColor: '#fff',
            border: `2px solid ${notification.type === 'success' ? COLORS.success : COLORS.danger}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            fontSize: '14px',
            fontWeight: 500,
            color: '#333',
            maxWidth: '300px',
            lineHeight: '1.4',
            fontFamily: 'sans-serif',
            animation: 'slideDown 0.3s ease',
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
    @keyframes slideDown {
      from {
        transform: translateY(-100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    @keyframes pulse {
      0% {
        transform: translate(-50%, -50%) scale(1);
      }
      15% {
        transform: translate(-50%, -50%) scale(1.04);
      }
      30% {
        transform: translate(-50%, -50%) scale(0.98);
      }
      45% {
        transform: translate(-50%, -50%) scale(1.02);
      }
      60% {
        transform: translate(-50%, -50%) scale(0.99);
      }
      75% {
        transform: translate(-50%, -50%) scale(1.01);
      }
      100% {
        transform: translate(-50%, -50%) scale(1);
      }
    }
  `}
      </style>
    </>
  );
};

export default StudentModal;