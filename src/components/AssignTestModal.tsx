import React, { useState } from 'react';

const COLORS = {
  primary: '#7b61ff',
  primaryHover: '#6b50e0',
  primaryLight: '#d4caff',
  primaryDark: '#5a3db0',
  secondary: '#8a2be2',
  secondaryLight: 'rgba(138, 43, 226, 0.2)',
  textGray: '#666',
  borderGray: '#e0e0e0',
  backgroundLight: '#f5f0ff',
  white: '#ffffff',
  success: '#28a745',
} as const;

interface Group {
  id: string;
  name: string;
}

interface Student {
  id: number;
  name: string;
  groupNumber: string;
  login?: string;
  password?: string;
}

interface Test {
  id: string;
  title: string;
  description?: string;
  questions?: any[];
  createdAt?: Date;
}

interface AssignTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AssignTestData) => void;
  groups: Group[];
  students: Student[];
  tests: Test[];
}

export interface AssignTestData {
  test: Test | null;
  groups: Group[];
  students: Student[];
}

const AssignTestModal: React.FC<AssignTestModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  groups = [],
  students = [],
  tests = []
}) => {
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [selectedGroupIds, setSelectedGroupIds] = useState<Set<string>>(new Set());
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<number>>(new Set());
  const [groupSearchQuery, setGroupSearchQuery] = useState<string>('');
  const [studentSearchQuery, setStudentSearchQuery] = useState<string>('');
  const [testSearchQuery, setTestSearchQuery] = useState<string>('');

  // Функция для получения студентов по группе
  const getStudentsByGroup = (groupName: string): Student[] => {
    return students.filter(s => s.groupNumber === groupName);
  };

  // Функция для получения группы студента
  const getStudentGroup = (student: Student): Group | undefined => {
    return groups.find(g => g.name === student.groupNumber);
  };

  // Обработчик выбора группы
  const handleGroupToggle = (groupId: string) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;

    const studentsInGroup = getStudentsByGroup(group.name);
    const studentIdsInGroup = new Set(studentsInGroup.map(s => s.id));
    
    setSelectedGroupIds(prev => {
      const newSet = new Set(prev);
      
      if (newSet.has(groupId)) {
        // Если группа уже выбрана - снимаем выделение с группы и всех её студентов
        newSet.delete(groupId);
        setSelectedStudentIds(prevStudents => {
          const newStudents = new Set(prevStudents);
          studentIdsInGroup.forEach(id => newStudents.delete(id));
          return newStudents;
        });
      } else {
        // Если группа не выбрана - выбираем группу и всех её студентов
        newSet.add(groupId);
        setSelectedStudentIds(prevStudents => {
          const newStudents = new Set(prevStudents);
          studentIdsInGroup.forEach(id => newStudents.add(id));
          return newStudents;
        });
      }
      return newSet;
    });
  };

  // Обработчик выбора студента
  const handleStudentToggle = (studentId: number) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const studentGroup = getStudentGroup(student);
    
    setSelectedStudentIds(prev => {
      const newSet = new Set(prev);
      
      if (newSet.has(studentId)) {
        // Убираем студента
        newSet.delete(studentId);
        
        // Проверяем, остались ли ещё студенты из этой группы
        if (studentGroup) {
          const studentsInGroup = getStudentsByGroup(studentGroup.name);
          const anyStudentInGroupSelected = studentsInGroup.some(s => newSet.has(s.id));
          
          // Если в группе не осталось выбранных студентов - убираем группу
          if (!anyStudentInGroupSelected) {
            setSelectedGroupIds(prevGroups => {
              const newGroups = new Set(prevGroups);
              newGroups.delete(studentGroup.id);
              return newGroups;
            });
          }
        }
      } else {
        // Добавляем студента
        newSet.add(studentId);
        
        // Автоматически выбираем группу студента
        if (studentGroup && !selectedGroupIds.has(studentGroup.id)) {
          setSelectedGroupIds(prev => new Set([...prev, studentGroup.id]));
        }
      }
      
      return newSet;
    });
  };

  // Выбор всех студентов
  const handleSelectAllStudents = () => {
    if (filteredStudents.length === selectedStudentIds.size && selectedStudentIds.size > 0) {
      // Снять всех
      setSelectedStudentIds(new Set());
      setSelectedGroupIds(new Set());
    } else {
      // Выбрать всех
      const allStudentIds = new Set(filteredStudents.map(s => s.id));
      setSelectedStudentIds(allStudentIds);
      
      // Выбрать все группы, в которых есть студенты
      const groupsWithStudents = new Set(
        filteredStudents.map(s => {
          const group = getStudentGroup(s);
          return group?.id;
        }).filter(Boolean)
      );
      setSelectedGroupIds(groupsWithStudents as Set<string>);
    }
  };

  // Выбор всех групп (и их студентов)
  const handleSelectAllGroups = () => {
    if (filteredGroups.length === selectedGroupIds.size && selectedGroupIds.size > 0) {
      // Снять все группы
      setSelectedGroupIds(new Set());
      setSelectedStudentIds(new Set());
    } else {
      // Выбрать все группы
      const allGroupIds = new Set(filteredGroups.map(g => g.id));
      setSelectedGroupIds(allGroupIds);
      
      // Выбрать всех студентов из выбранных групп
      const allStudentIds = new Set<number>();
      filteredGroups.forEach(group => {
        const studentsInGroup = getStudentsByGroup(group.name);
        studentsInGroup.forEach(s => allStudentIds.add(s.id));
      });
      setSelectedStudentIds(allStudentIds);
    }
  };

  const handleTestSelect = (testId: string) => {
    setSelectedTestId(testId);
  };

  const handleSubmit = () => {
    const selectedTest = tests.find(t => t.id === selectedTestId) || null;
    const selectedGroups = groups.filter(g => selectedGroupIds.has(g.id));
    const selectedStudentsList = students.filter(s => selectedStudentIds.has(s.id));

    if (!selectedTest || selectedStudentsList.length === 0) {
      return;
    }

    onSubmit({
      test: selectedTest,
      groups: selectedGroups,
      students: selectedStudentsList
    });

    // Сброс формы
    setSelectedTestId('');
    setSelectedGroupIds(new Set());
    setSelectedStudentIds(new Set());
    setGroupSearchQuery('');
    setStudentSearchQuery('');
    setTestSearchQuery('');
    onClose();
  };

  const handleClose = () => {
    setSelectedTestId('');
    setSelectedGroupIds(new Set());
    setSelectedStudentIds(new Set());
    setGroupSearchQuery('');
    setStudentSearchQuery('');
    setTestSearchQuery('');
    onClose();
  };

  const filteredTests = tests.filter(test =>
    test.title.toLowerCase().includes(testSearchQuery.toLowerCase()) ||
    (test.description?.toLowerCase().includes(testSearchQuery.toLowerCase()) ?? false)
  );

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(groupSearchQuery.toLowerCase())
  );

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
    student.groupNumber.toLowerCase().includes(studentSearchQuery.toLowerCase())
  );

  // Подсчет выбранных студентов в группе для отображения
  const getSelectedCountInGroup = (groupName: string): number => {
    const studentsInGroup = getStudentsByGroup(groupName);
    return studentsInGroup.filter(s => selectedStudentIds.has(s.id)).length;
  };

  const hasAnySelection = selectedTestId && selectedStudentIds.size > 0;
  const allGroupsSelected = filteredGroups.length > 0 && filteredGroups.length === selectedGroupIds.size;
  const allStudentsSelected = filteredStudents.length > 0 && filteredStudents.length === selectedStudentIds.size;
  const selectedTest = tests.find(t => t.id === selectedTestId);

  if (!isOpen) return null;

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#000',
          opacity: 0.5,
          zIndex: 999,
        }}
        onClick={handleClose}
      />

      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: COLORS.white,
          borderRadius: '20px',
          zIndex: 1000,
          width: '90%',
          maxWidth: '700px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          animation: 'modalFadeIn 0.3s ease',
          fontFamily: 'sans-serif',
        }}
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
            zIndex: 10,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = COLORS.primary; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#999'; }}
        >
          ×
        </button>

        <div style={{
          padding: '30px 30px 20px 30px',
          borderBottom: `1px solid ${COLORS.borderGray}`,
          flexShrink: 0,
        }}>
          <h2 style={{
            margin: 0,
            color: '#333',
            fontSize: '20px',
            fontWeight: '600',
            textAlign: 'center'
          }}>
            Назначить тест
          </h2>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 30px',
          }}
        >
          {/* Выбор теста */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{
              margin: 0,
              marginBottom: '16px',
              fontSize: '16px',
              fontWeight: '600',
              color: '#333',
            }}>
              Выберите тест <span style={{ color: '#f44336' }}>*</span>
            </h3>

            <div style={{ position: 'relative', marginBottom: '12px' }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill={COLORS.textGray}
                viewBox="0 0 16 16"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              >
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
              </svg>
              <input
                type="text"
                value={testSearchQuery}
                onChange={(e) => setTestSearchQuery(e.target.value)}
                placeholder="Поиск тестов по названию..."
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  borderRadius: '8px',
                  border: `1px solid ${COLORS.borderGray}`,
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'all 0.2s ease',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = COLORS.primary; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = COLORS.borderGray; }}
              />
            </div>

            <div style={{
              border: `1px solid ${COLORS.borderGray}`,
              borderRadius: '8px',
              overflow: 'hidden',
            }}>
              {filteredTests.length === 0 ? (
                <div style={{
                  padding: '20px',
                  textAlign: 'center',
                  color: COLORS.textGray,
                  fontSize: '13px',
                }}>
                  {testSearchQuery ? 'Тесты не найдены' : 'Нет доступных тестов'}
                </div>
              ) : (
                filteredTests.map((test) => (
                  <div
                    key={test.id}
                    onClick={() => handleTestSelect(test.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '12px 16px',
                      borderBottom: `1px solid ${COLORS.borderGray}`,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      backgroundColor: selectedTestId === test.id ? COLORS.backgroundLight : COLORS.white,
                    }}
                    onMouseEnter={(e) => {
                      if (selectedTestId !== test.id) {
                        e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedTestId !== test.id) {
                        e.currentTarget.style.backgroundColor = COLORS.white;
                      }
                    }}
                  >
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: `2px solid ${selectedTestId === test.id ? COLORS.primary : COLORS.borderGray}`,
                      backgroundColor: selectedTestId === test.id ? COLORS.primary : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '12px',
                      flexShrink: 0,
                    }}>
                      {selectedTestId === test.id && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      )}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '500', color: '#333' }}>
                        {test.title}
                      </div>
                      {test.description && (
                        <div style={{ fontSize: '12px', color: COLORS.textGray, marginTop: '2px' }}>
                          {test.description}
                        </div>
                      )}
                      <div style={{ fontSize: '11px', color: COLORS.textGray, marginTop: '4px' }}>
                        Вопросов: {test.questions?.length || 0}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Группы */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
            }}>
              <h3 style={{
                margin: 0,
                fontSize: '16px',
                fontWeight: '600',
                color: '#333',
              }}>
                Группы
              </h3>
              <button
                onClick={handleSelectAllGroups}
                style={{
                  background: 'none',
                  border: 'none',
                  color: COLORS.primary,
                  fontSize: '13px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                {allGroupsSelected ? 'Снять все' : 'Выбрать все'}
              </button>
            </div>

            <div style={{ position: 'relative', marginBottom: '12px' }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill={COLORS.textGray}
                viewBox="0 0 16 16"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              >
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
              </svg>
              <input
                type="text"
                value={groupSearchQuery}
                onChange={(e) => setGroupSearchQuery(e.target.value)}
                placeholder="Поиск групп..."
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  borderRadius: '8px',
                  border: `1px solid ${COLORS.borderGray}`,
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'all 0.2s ease',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = COLORS.primary; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = COLORS.borderGray; }}
              />
            </div>

            <div style={{
              border: `1px solid ${COLORS.borderGray}`,
              borderRadius: '8px',
              overflow: 'hidden',
            }}>
              {filteredGroups.length === 0 ? (
                <div style={{
                  padding: '20px',
                  textAlign: 'center',
                  color: COLORS.textGray,
                  fontSize: '13px',
                }}>
                  Группы не найдены
                </div>
              ) : (
                filteredGroups.map((group) => {
                  const selectedCount = getSelectedCountInGroup(group.name);
                  const studentsInGroup = getStudentsByGroup(group.name);
                  const isGroupSelected = selectedGroupIds.has(group.id);
                  const isIndeterminate = !isGroupSelected && selectedCount > 0 && selectedCount < studentsInGroup.length;
                  
                  return (
                    <div
                      key={group.id}
                      onClick={() => handleGroupToggle(group.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px 16px',
                        borderBottom: `1px solid ${COLORS.borderGray}`,
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.white; }}
                    >
                      <div style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '4px',
                        border: `2px solid ${isGroupSelected || isIndeterminate ? COLORS.primary : COLORS.borderGray}`,
                        backgroundColor: isGroupSelected ? COLORS.primary : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px',
                        flexShrink: 0,
                      }}>
                        {isGroupSelected && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                        )}
                        {isIndeterminate && (
                          <div style={{
                            width: '10px',
                            height: '2px',
                            backgroundColor: COLORS.primary,
                            borderRadius: '1px',
                          }} />
                        )}
                      </div>
                      <span style={{ fontSize: '14px', color: '#333' }}>
                        {group.name}
                        {selectedCount > 0 && !isGroupSelected && (
                          <span style={{ 
                            fontSize: '11px', 
                            color: COLORS.textGray, 
                            marginLeft: '8px'
                          }}>
                            ({selectedCount}/{studentsInGroup.length})
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Студенты */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
            }}>
              <h3 style={{
                margin: 0,
                fontSize: '16px',
                fontWeight: '600',
                color: '#333',
              }}>
                Студенты
              </h3>
              <button
                onClick={handleSelectAllStudents}
                style={{
                  background: 'none',
                  border: 'none',
                  color: COLORS.primary,
                  fontSize: '13px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                {allStudentsSelected ? 'Снять все' : 'Выбрать все'}
              </button>
            </div>

            <div style={{ position: 'relative', marginBottom: '12px' }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill={COLORS.textGray}
                viewBox="0 0 16 16"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              >
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
              </svg>
              <input
                type="text"
                value={studentSearchQuery}
                onChange={(e) => setStudentSearchQuery(e.target.value)}
                placeholder="Поиск студентов по имени или группе..."
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  borderRadius: '8px',
                  border: `1px solid ${COLORS.borderGray}`,
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'all 0.2s ease',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = COLORS.primary; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = COLORS.borderGray; }}
              />
            </div>

            <div style={{
              border: `1px solid ${COLORS.borderGray}`,
              borderRadius: '8px',
              overflow: 'hidden',
            }}>
              {filteredStudents.length === 0 ? (
                <div style={{
                  padding: '20px',
                  textAlign: 'center',
                  color: COLORS.textGray,
                  fontSize: '13px',
                }}>
                  Студенты не найдены
                </div>
              ) : (
                filteredStudents.map((student) => {
                  const isStudentSelected = selectedStudentIds.has(student.id);
                  
                  return (
                    <div
                      key={student.id}
                      onClick={() => handleStudentToggle(student.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px 16px',
                        borderBottom: `1px solid ${COLORS.borderGray}`,
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease',
                        backgroundColor: isStudentSelected ? COLORS.backgroundLight : COLORS.white,
                      }}
                      onMouseEnter={(e) => { 
                        if (!isStudentSelected) {
                          e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                        }
                      }}
                      onMouseLeave={(e) => { 
                        if (!isStudentSelected) {
                          e.currentTarget.style.backgroundColor = COLORS.white;
                        }
                      }}
                    >
                      <div style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '4px',
                        border: `2px solid ${isStudentSelected ? COLORS.primary : COLORS.borderGray}`,
                        backgroundColor: isStudentSelected ? COLORS.primary : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px',
                        flexShrink: 0,
                      }}>
                        {isStudentSelected && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                        )}
                      </div>
                      <div>
                        <div style={{ 
                          fontSize: '14px', 
                          color: '#333', 
                          fontWeight: isStudentSelected ? '500' : 'normal'
                        }}>
                          {student.name}
                        </div>
                        <div style={{ fontSize: '12px', color: COLORS.textGray }}>
                          {student.groupNumber}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          
          
        </div>

        <div
          style={{
            padding: '20px 30px',
            borderTop: `1px solid ${COLORS.borderGray}`,
            flexShrink: 0,
            backgroundColor: COLORS.white,
            borderRadius: '0 0 20px 20px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button
              onClick={handleSubmit}
              disabled={!hasAnySelection}
              style={{
                padding: '12px 32px',
                minWidth: '220px',
                backgroundColor: hasAnySelection ? COLORS.primaryDark : COLORS.primaryLight,
                color: COLORS.white,
                border: 'none',
                borderRadius: '10px',
                cursor: hasAnySelection ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                fontFamily: 'inherit',
                boxShadow: hasAnySelection ? '0 2px 8px rgba(90, 61, 176, 0.3)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (hasAnySelection) {
                  e.currentTarget.style.backgroundColor = '#4a3090';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(90, 61, 176, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (hasAnySelection) {
                  e.currentTarget.style.backgroundColor = COLORS.primaryDark;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(90, 61, 176, 0.3)';
                }
              }}
            >
              Назначить тест {selectedStudentIds.size > 0 && `(${selectedStudentIds.size})`}
            </button>
          </div>
        </div>
      </div>

      <style>{`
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
      `}</style>
    </>
  );
};

export default AssignTestModal;