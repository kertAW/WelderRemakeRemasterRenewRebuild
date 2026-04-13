import React, { useState, useEffect } from 'react';

const COLORS = {
  primary: '#7b61ff',
  secondary: '#8a2be2',
  secondaryLight: 'rgba(138, 43, 226, 0.2)',
  textGray: '#666',
  borderGray: '#e0e0e0',
  backgroundLight: '#f5f0ff',
  white: '#ffffff',
  success: '#28a745',
  danger: '#dc3545',
  correct: '#8a2be2',
  correctBg: 'rgba(138, 43, 226, 0.1)',
  warning: '#ffc107',
} as const;

interface Question {
  id: string;
  text: string;
  type: 'single' | 'multiple' | 'text';
  options?: string[];
  correctAnswer?: string | string[];
  points: number;
}

interface Test {
  id: string;
  title: string;
  questions: Question[];
  createdAt: Date;
  description?: string;
}

interface ViewTestPageProps {
  onBack: () => void;
}

const STORAGE_KEY = 'welding_tests';

const normalizeQuestion = (question: Question): Question => {
  const normalized = { ...question };
  return normalized;
};

const loadTestsFromStorage = (): Test[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((test: any) => ({
        ...test,
        createdAt: new Date(test.createdAt),
        questions: test.questions.map((q: any) => normalizeQuestion(q))
      }));
    }
  } catch (error) {
    console.error('Ошибка загрузки тестов:', error);
  }
  return [];
};

const saveTestsToStorage = (tests: Test[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tests));
  } catch (error) {
    console.error('Ошибка сохранения тестов:', error);
  }
};

declare global {
  interface Window {
    __tempTests?: Test[];
  }
}

const ViewTestPage: React.FC<ViewTestPageProps> = ({ onBack }) => {
  const [tests, setTests] = useState<Test[]>([]);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const loadTests = () => {
    const storedTests = loadTestsFromStorage();
    setTests(storedTests);
    
    if (window.__tempTests) {
      const validTempTests = window.__tempTests.filter(tempTest => 
        storedTests.some(storedTest => storedTest.id === tempTest.id)
      );
      window.__tempTests = validTempTests;
    }
  };

  useEffect(() => {
    loadTests();
  }, []);

  useEffect(() => {
    if (tests.length > 0) {
      saveTestsToStorage(tests);
    }
  }, [tests]);

  const handleSelectTest = (test: Test) => {
    setSelectedTest(test);
    setExpandedQuestionId(null);
  };

  const handleBackToList = () => {
    setSelectedTest(null);
    setExpandedQuestionId(null);
    loadTests();
  };

  const toggleQuestionExpand = (questionId: string) => {
    setExpandedQuestionId(expandedQuestionId === questionId ? null : questionId);
  };

  const isAnswerCorrect = (question: Question, option: string): boolean => {
    const correctAnswer = question.correctAnswer;
    
    if (!correctAnswer) return false;
    
    if (Array.isArray(correctAnswer)) {
      return correctAnswer.includes(option);
    }
    
    return correctAnswer === option;
  };

  const getQuestionTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      single: 'Один ответ',
      multiple: 'Несколько ответов',
      text: 'Текстовый ответ',
    };
    return labels[type] || type;
  };

  const handleDeleteTest = (test: Test, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const updatedTests = tests.filter(t => t.id !== test.id);
    setTests(updatedTests);
    saveTestsToStorage(updatedTests);
    
    if (window.__tempTests) {
      window.__tempTests = window.__tempTests.filter(t => t.id !== test.id);
    }
    
    showNotification(`Тест "${test.title}" успешно удален`, 'success');
    
    if (selectedTest?.id === test.id) {
      setSelectedTest(null);
    }
  };

  const filteredTests = tests.filter(test =>
    test.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (test.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
  );

  if (selectedTest) {
    return (
      <div style={{
        display: 'flex',
        height: '100vh',
        width: '100%',
        fontFamily: 'sans-serif',
        backgroundColor: '#f5f5f5',
        padding: '20px',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}>
        <div style={{
          width: '100%',
          backgroundColor: COLORS.white,
          borderRadius: '16px',
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          <div style={{
            padding: '20px',
            borderBottom: `1px solid ${COLORS.borderGray}`,
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}>
            <button
              onClick={handleBackToList}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '20px',
                color: COLORS.primary,
                display: 'flex',
                alignItems: 'center',
                padding: '4px 8px',
                borderRadius: '6px',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                e.currentTarget.style.color = COLORS.secondary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = COLORS.primary;
              }}
            >
              ← Назад к списку
            </button>
            <div style={{ flex: 1, textAlign: 'center' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#333', margin: 0 }}>
                {selectedTest.title}
              </h2>
              {selectedTest.description && (
                <p style={{ fontSize: '14px', color: COLORS.textGray, margin: '8px 0 0 0' }}>
                  {selectedTest.description}
                </p>
              )}
            </div>
            <div style={{ width: '80px' }} />
          </div>

          <div style={{
            padding: '16px 20px',
            backgroundColor: COLORS.backgroundLight,
            borderBottom: `1px solid ${COLORS.borderGray}`,
          }}>
            <div style={{ display: 'flex', gap: '24px' }}>
              <div>
                <span style={{ fontSize: '12px', color: COLORS.textGray }}>Вопросов: </span>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>
                  {selectedTest.questions.length}
                </span>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: '20px' }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              maxWidth: '900px',
              margin: '0 auto',
            }}>
              {selectedTest.questions.map((question, index) => {
               
                return (
                  <div
                    key={question.id}
                    style={{
                      backgroundColor: COLORS.white,
                      borderRadius: '12px',
                      border: `1px solid ${expandedQuestionId === question.id ? COLORS.primary : COLORS.borderGray}`,
                      overflow: 'hidden',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div
                      onClick={() => toggleQuestionExpand(question.id)}
                      style={{
                        padding: '16px 20px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        backgroundColor: expandedQuestionId === question.id ? COLORS.backgroundLight : COLORS.white,
                        transition: 'background-color 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (expandedQuestionId !== question.id) {
                          e.currentTarget.style.backgroundColor = '#fafafa';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (expandedQuestionId !== question.id) {
                          e.currentTarget.style.backgroundColor = COLORS.white;
                        }
                      }}
                    >
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: COLORS.secondaryLight,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: COLORS.secondary,
                        fontWeight: '600',
                        fontSize: '14px',
                        flexShrink: 0,
                      }}>
                        {index + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '15px', fontWeight: '500', color: '#333', marginBottom: '4px' }}>
                          {question.text}
                        </div>
                      </div>
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={COLORS.textGray}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                          transform: expandedQuestionId === question.id ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                        }}
                      >
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </div>

                    {expandedQuestionId === question.id && (
                      <div style={{
                        padding: '20px',
                        borderTop: `1px solid ${COLORS.borderGray}`,
                        backgroundColor: '#fafafa',
                      }}>
                        {question.type === 'text' ? (
                          <div>
                            <div style={{
                              fontSize: '13px',
                              fontWeight: '500',
                              color: '#333',
                              marginBottom: '8px',
                            }}>
                              Правильный ответ:
                            </div>
                            <div style={{
                              padding: '12px 16px',
                              borderRadius: '8px',
                              border: `1px solid ${COLORS.correct}`,
                              backgroundColor: COLORS.correctBg,
                              fontSize: '14px',
                              lineHeight: '1.5',
                              color: '#333',
                            }}>
                              {typeof question.correctAnswer === 'string' 
                                ? question.correctAnswer 
                                : Array.isArray(question.correctAnswer)
                                  ? question.correctAnswer.join(', ')
                                  : 'Ответ не указан'}
                            </div>
                          </div>
                        ) : (
                          <>
                            <div style={{
                              fontSize: '13px',
                              fontWeight: '500',
                              color: '#333',
                              marginBottom: '12px',
                            }}>
                              Варианты ответов:
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {question.options?.map((option, optIndex) => {
                                const isCorrect = isAnswerCorrect(question, option);
                                return (
                                  <div
                                    key={optIndex}
                                    style={{
                                      padding: '12px 16px',
                                      borderRadius: '8px',
                                      border: `1px solid ${isCorrect ? COLORS.correct : COLORS.borderGray}`,
                                      backgroundColor: isCorrect ? COLORS.correctBg : COLORS.white,
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '12px',
                                    }}
                                  >
                                    <div style={{
                                      width: '20px',
                                      height: '20px',
                                      borderRadius: question.type === 'single' ? '50%' : '4px',
                                      border: `2px solid ${isCorrect ? COLORS.correct : COLORS.borderGray}`,
                                      backgroundColor: isCorrect ? COLORS.correct : 'transparent',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0,
                                    }}>
                                      {isCorrect && (
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                                          <polyline points="20 6 9 17 4 12"></polyline>
                                        </svg>
                                      )}
                                    </div>
                                    <span style={{
                                      fontSize: '14px',
                                      color: isCorrect ? COLORS.correct : '#333',
                                      fontWeight: isCorrect ? '500' : 'normal',
                                    }}>
                                      {option}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100%',
      fontFamily: 'sans-serif',
      backgroundColor: '#f5f5f5',
      padding: '20px',
      boxSizing: 'border-box',
      overflow: 'hidden',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '1200px',
        margin: '0 auto',
        backgroundColor: COLORS.white,
        borderRadius: '16px',
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        <div style={{
          padding: '20px',
          borderBottom: `1px solid ${COLORS.borderGray}`,
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}>
          <button
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '20px',
              color: COLORS.primary,
              display: 'flex',
              alignItems: 'center',
              padding: '4px 8px',
              borderRadius: '6px',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
              e.currentTarget.style.color = COLORS.secondary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = COLORS.primary;
            }}
          >
            ← Назад
          </button>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#333', margin: 0, flex: 1, textAlign: 'center' }}>
            Список тестов
          </h2>
          <div style={{ width: '80px' }} />
        </div>

        <div style={{
          padding: '20px',
          borderBottom: `1px solid ${COLORS.borderGray}`,
        }}>
          <div style={{ position: 'relative', maxWidth: '500px', margin: '0 auto' }}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill={COLORS.textGray}
              viewBox="0 0 16 16"
              style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }}
            >
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск тестов по названию..."
              style={{
                width: '100%',
                padding: '12px 16px 12px 44px',
                borderRadius: '40px',
                border: `1.5px solid ${COLORS.borderGray}`,
                fontSize: '14px',
                fontFamily: 'inherit',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'all 0.2s ease',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = COLORS.primary; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = COLORS.borderGray; }}
            />
          </div>
          {tests.length > 0 && (
            <div style={{
              textAlign: 'center',
              marginTop: '12px',
              fontSize: '12px',
              color: COLORS.textGray,
            }}>
              Всего тестов: {tests.length}
            </div>
          )}
        </div>

        {/* Список тестов */}
        <div style={{ flex: 1, overflow: 'auto', padding: '20px' }}>
          {filteredTests.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: COLORS.textGray,
            }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="64"
                height="64"
                fill={COLORS.borderGray}
                viewBox="0 0 16 16"
                style={{ marginBottom: '16px' }}
              >
                <path d="M14.5 3a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5zm-13-1A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2z"/>
                <path d="M7 5.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 1 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0M7 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 0 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0"/>
              </svg>
              <p style={{ fontSize: '16px', margin: '0 0 8px 0' }}>
                {searchQuery ? 'Тесты не найдены' : 'Нет доступных тестов'}
              </p>
              <p style={{ fontSize: '13px', margin: 0 }}>
                {searchQuery ? 'Попробуйте изменить поисковый запрос' : 'Создайте новый тест в разделе "Добавить тест"'}
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
              gap: '20px',
            }}>
              {filteredTests.map((test) => (
                <div
                  key={test.id}
                  style={{
                    backgroundColor: COLORS.white,
                    borderRadius: '12px',
                    border: `1px solid ${COLORS.borderGray}`,
                    padding: '20px',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = COLORS.primary;
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(123, 97, 255, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = COLORS.borderGray;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <button
                    onClick={(e) => handleDeleteTest(test, e)}
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: COLORS.danger,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '6px',
                      borderRadius: '6px',
                      transition: 'all 0.2s ease',
                      zIndex: 10,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                      e.currentTarget.style.transform = 'scale(1.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                      <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                    </svg>
                  </button>

                  <div 
                    onClick={() => handleSelectTest(test)}
                    style={{ cursor: 'pointer', flex: 1 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px', paddingRight: '32px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        backgroundColor: COLORS.secondaryLight,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          fill={COLORS.primary}
                          viewBox="0 0 16 16"
                        >
                          <path d="M14.5 3a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5zm-13-1A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2z"/>
                          <path d="M7 5.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 1 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0M7 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 0 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0"/>
                        </svg>
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{
                          fontSize: '16px',
                          fontWeight: '600',
                          color: '#333',
                          margin: '0 0 4px 0',
                          lineHeight: '1.3',
                        }}>
                          {test.title}
                        </h3>
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      gap: '16px',
                      marginTop: 'auto',
                      paddingTop: '12px',
                      borderTop: `1px solid ${COLORS.borderGray}`,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill={COLORS.textGray} viewBox="0 0 16 16">
                          <path d="M7 2.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 1 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0"/>
                        </svg>
                        <span style={{ fontSize: '12px', color: COLORS.textGray }}>
                          {test.questions.length} вопросов
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
          * {
            scrollbar-width: thin;
          }
          ::-webkit-scrollbar {
            width: 6px;
            height: 6px;
          }
          ::-webkit-scrollbar-track {
            background: ${COLORS.secondaryLight};
            border-radius: 10px;
          }
          ::-webkit-scrollbar-thumb {
            background: ${COLORS.primary};
            border-radius: 10px;
          }
          ::-webkit-scrollbar-thumb:hover {
            background: ${COLORS.secondary};
          }
        `}
      </style>
    </div>
  );
};

export default ViewTestPage;