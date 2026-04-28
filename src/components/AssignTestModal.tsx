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
  danger: '#dc3545',
  warning: '#ffc107',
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
  isOneTime: boolean;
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
  const [isOneTime, setIsOneTime] = useState<boolean>(true);

  const getStudentsByGroup = (groupName: string): Student[] => {
    return students.filter(s => s.groupNumber === groupName);
  };

  const getStudentGroup = (student: Student): Group | undefined => {
    return groups.find(g => g.name === student.groupNumber);
  };

  const getGroupState = (groupId: string): 'full' | 'partial' | 'none' => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return 'none';

    const studentsInGroup = getStudentsByGroup(group.name);
    if (studentsInGroup.length === 0) return 'none';

    const selectedCount = studentsInGroup.filter(s => selectedStudentIds.has(s.id)).length;
    
    if (selectedCount === 0) return 'none';
    if (selectedCount === studentsInGroup.length) return 'full';
    return 'partial';
  };

  const handleGroupToggle = (groupId: string) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;

    const studentsInGroup = getStudentsByGroup(group.name);
    const studentIdsInGroup = new Set(studentsInGroup.map(s => s.id));
    const groupState = getGroupState(groupId);
    
    setSelectedGroupIds(prev => {
      const newSet = new Set(prev);
      
      if (groupState === 'full') {
        newSet.delete(groupId);
        setSelectedStudentIds(prevStudents => {
          const newStudents = new Set(prevStudents);
          studentIdsInGroup.forEach(id => newStudents.delete(id));
          return newStudents;
        });
      } else {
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

  const handleStudentToggle = (studentId: number) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const studentGroup = getStudentGroup(student);
    
    setSelectedStudentIds(prev => {
      const newSet = new Set(prev);
      
      if (newSet.has(studentId)) {
        newSet.delete(studentId);
        
        if (studentGroup) {
          const studentsInGroup = getStudentsByGroup(studentGroup.name);
          const selectedCount = studentsInGroup.filter(s => newSet.has(s.id)).length;
          
          setSelectedGroupIds(prevGroups => {
            const newGroups = new Set(prevGroups);
            if (selectedCount === 0) {
              newGroups.delete(studentGroup.id);
            } else if (selectedCount < studentsInGroup.length) {
              newGroups.delete(studentGroup.id);
            }
            return newGroups;
          });
        }
      } else {
        newSet.add(studentId);
        
        if (studentGroup) {
          const studentsInGroup = getStudentsByGroup(studentGroup.name);
          const selectedCount = studentsInGroup.filter(s => newSet.has(s.id)).length;
          
          setSelectedGroupIds(prevGroups => {
            const newGroups = new Set(prevGroups);
            if (selectedCount === studentsInGroup.length) {
              newGroups.add(studentGroup.id);
            }
            return newGroups;
          });
        }
      }
      
      return newSet;
    });
  };

  const handleSelectAllStudents = () => {
    if (filteredStudents.length > 0 && filteredStudents.every(s => selectedStudentIds.has(s.id))) {
      setSelectedStudentIds(new Set());
      setSelectedGroupIds(new Set());
    } else {
      const allStudentIds = new Set(filteredStudents.map(s => s.id));
      setSelectedStudentIds(allStudentIds);
      
      const groupsToSelect = new Set<string>();
      filteredGroups.forEach(group => {
        const studentsInGroup = getStudentsByGroup(group.name);
        if (studentsInGroup.length > 0 && studentsInGroup.every(s => allStudentIds.has(s.id))) {
          groupsToSelect.add(group.id);
        }
      });
      setSelectedGroupIds(groupsToSelect);
    }
  };

  const handleSelectAllGroups = () => {
    if (filteredGroups.length > 0 && filteredGroups.every(g => getGroupState(g.id) === 'full')) {
      setSelectedGroupIds(new Set());
      setSelectedStudentIds(new Set());
    } else {
      const allGroupIds = new Set(filteredGroups.map(g => g.id));
      setSelectedGroupIds(allGroupIds);
      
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

    const testWithMode = {
      ...selectedTest,
      mode: isOneTime ? 'single' : 'multiple'
    };


    const savedTests = localStorage.getItem('welding_tests');
    if (savedTests) {
      const tests = JSON.parse(savedTests);
      const updatedTests = tests.map((t: any) => {
        if (t.id === selectedTest.id) {
          return { ...t, mode: testWithMode.mode };
        }
        return t;
      });
      localStorage.setItem('welding_tests', JSON.stringify(updatedTests));
    }

    onSubmit({
      test: testWithMode,
      groups: selectedGroups,
      students: selectedStudentsList,
      isOneTime: isOneTime,
    });

    setSelectedTestId('');
    setSelectedGroupIds(new Set());
    setSelectedStudentIds(new Set());
    setGroupSearchQuery('');
    setStudentSearchQuery('');
    setTestSearchQuery('');
    setIsOneTime(true);
    onClose();
  };

  const handleClose = () => {
    setSelectedTestId('');
    setSelectedGroupIds(new Set());
    setSelectedStudentIds(new Set());
    setGroupSearchQuery('');
    setStudentSearchQuery('');
    setTestSearchQuery('');
    setIsOneTime(true);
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

  const getSelectedCountInGroup = (groupName: string): number => {
    const studentsInGroup = getStudentsByGroup(groupName);
    return studentsInGroup.filter(s => selectedStudentIds.has(s.id)).length;
  };

  const hasAnySelection = selectedTestId && selectedStudentIds.size > 0;
  const allGroupsFullySelected = filteredGroups.length > 0 && filteredGroups.every(g => getGroupState(g.id) === 'full');
  const allStudentsSelected = filteredStudents.length > 0 && filteredStudents.every(s => selectedStudentIds.has(s.id));
  const selectedTest = tests.find(t => t.id === selectedTestId);

  if (!isOpen) return null;

  const GroupCheckbox: React.FC<{ state: 'full' | 'partial' | 'none' }> = ({ state }) => {
    return (
      <div style={{
        width: '20px',
        height: '20px',
        borderRadius: '4px',
        border: `2px solid ${state !== 'none' ? COLORS.primary : COLORS.borderGray}`,
        backgroundColor: state === 'full' ? COLORS.primary : state === 'partial' ? COLORS.white : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: '12px',
        flexShrink: 0,
        transition: 'all 0.2s ease',
      }}>
        {state === 'full' && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        )}
        {state === 'partial' && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={COLORS.primary} strokeWidth="3">
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        )}
      </div>
    );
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
          
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{
              margin: 0,
              marginBottom: '16px',
              fontSize: '16px',
              fontWeight: '600',
              color: '#333',
            }}>
              Выберите тест <span style={{ color: COLORS.danger }}>*</span>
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
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: 'white',
                        }} />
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

          <div style={{ 
            marginBottom: '24px',
            padding: '14px 18px',
            backgroundColor: COLORS.white,
            borderRadius: '10px',
            border: `1px solid ${COLORS.borderGray}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke={isOneTime ? COLORS.danger : COLORS.success} 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                {isOneTime ? (
                  <>
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </>
                ) : (
                  <>
                    <polyline points="23 4 23 10 17 10"/>
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                  </>
                )}
              </svg>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>
                  {isOneTime ? 'Одноразовое прохождение' : 'Многоразовое прохождение'}
                </div>
                <div style={{ fontSize: '12px', color: COLORS.textGray, marginTop: '2px' }}>
                  {isOneTime ? 'Тест можно пройти только 1 раз' : 'Тест можно проходить многократно'}
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setIsOneTime(!isOneTime)}
              style={{
                position: 'relative',
                width: '48px',
                height: '26px',
                borderRadius: '13px',
                border: 'none',
                backgroundColor: isOneTime ? COLORS.danger : COLORS.success,
                cursor: 'pointer',
                transition: 'background-color 0.3s ease',
                padding: 0,
                flexShrink: 0,
              }}
              title={isOneTime ? 'Переключить на многоразовый' : 'Переключить на одноразовый'}
            >
              <div style={{
                position: 'absolute',
                top: '3px',
                left: isOneTime ? '3px' : '25px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: COLORS.white,
                transition: 'left 0.3s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }} />
            </button>
          </div>

          <div style={{ marginBottom: '24px' }}>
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
                {allGroupsFullySelected ? 'Снять все' : 'Выбрать все'}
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
                  const groupState = getGroupState(group.id);
                  const selectedCount = getSelectedCountInGroup(group.name);
                  const studentsInGroup = getStudentsByGroup(group.name);
                  
                  return (
                    <div
                      key={group.id}
                      onClick={() => handleGroupToggle(group.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 16px',
                        borderBottom: `1px solid ${COLORS.borderGray}`,
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease',
                        backgroundColor: groupState !== 'none' ? COLORS.backgroundLight : COLORS.white,
                      }}
                      onMouseEnter={(e) => { 
                        if (groupState === 'none') {
                          e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                        }
                      }}
                      onMouseLeave={(e) => { 
                        if (groupState === 'none') {
                          e.currentTarget.style.backgroundColor = COLORS.white;
                        }
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <GroupCheckbox state={groupState} />
                        <span style={{ fontSize: '14px', color: '#333', fontWeight: groupState !== 'none' ? '500' : 'normal' }}>
                          {group.name}
                        </span>
                      </div>
                      {groupState === 'partial' && (
                        <span style={{ 
                          fontSize: '12px', 
                          color: COLORS.primary,
                          fontWeight: '500',
                          background: COLORS.backgroundLight,
                          padding: '2px 8px',
                          borderRadius: '10px',
                        }}>
                          {selectedCount}/{studentsInGroup.length}
                        </span>
                      )}
                      {groupState === 'full' && (
                        <span style={{ 
                          fontSize: '12px', 
                          color: COLORS.success,
                          fontWeight: '500',
                          background: '#f0fff4',
                          padding: '2px 8px',
                          borderRadius: '10px',
                        }}>
                          {studentsInGroup.length}/{studentsInGroup.length}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            
            {filteredGroups.length > 0 && (
              <div style={{
                marginTop: '12px',
                display: 'flex',
                gap: '16px',
                fontSize: '11px',
                color: COLORS.textGray,
                alignItems: 'center',
                flexWrap: 'wrap',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GroupCheckbox state="full" />
                  <span>Все выбраны</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GroupCheckbox state="partial" />
                  <span>Частично</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GroupCheckbox state="none" />
                  <span>Не выбраны</span>
                </div>
              </div>
            )}
          </div>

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
                Обучающиеся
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
                placeholder="Поиск обучающихся по имени или группе..."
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
                  Обучающиеся не найдены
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
                        transition: 'all 0.2s ease',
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