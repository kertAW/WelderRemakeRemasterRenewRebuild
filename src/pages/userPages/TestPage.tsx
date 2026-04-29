import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { showGlobalNotification } from '../../App';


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
  sidebarBg: '#f8f9ff',
  documentHover: '#f0eef9',
  success: '#28a745',
  error: '#dc3545',
  danger: '#dc3545',
  warning: '#ffc107',
} as const;

interface Question {
  id: number;
  text: string;
  type?: 'single' | 'multiple' | 'text';
  options: string[];
  correctAnswer: number[] | string;
}

interface Test {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  createdAt: Date;
  mode?: 'single' | 'multiple';
}

interface TestData {
  id: number;
  testName: string;
  testId?: string;
  status?: string;
  action?: React.ReactNode;
  correctAnswers?: string;
  errors?: string;
  grade?: string;
  testData?: Test;
  mode?: 'single' | 'multiple';
}

interface TestPageProps {
  onBack?: () => void;
}

const TestPage: React.FC<TestPageProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'works' | 'history'>('works');
  const [worksData, setWorksData] = useState<TestData[]>([]);
  const [historyData, setHistoryData] = useState<TestData[]>([]);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [currentTest, setCurrentTest] = useState<Test | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<(number[] | string)[]>([]);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const loadCompletedTests = (): string[] => {
    try {
      const saved = localStorage.getItem('completed_tests');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  const saveCompletedTest = (testId: string) => {
    try {
      const completed = loadCompletedTests();
      if (!completed.includes(testId)) {
        completed.push(testId);
        localStorage.setItem('completed_tests', JSON.stringify(completed));
      }
    } catch (error) {
      console.error('Ошибка сохранения пройденного теста:', error);
    }
  };

  const loadTests = () => {
    try {
      const saved = localStorage.getItem('welding_tests');
      const completedTests = loadCompletedTests();
      
      if (saved) {
        const parsed = JSON.parse(saved);
        const tests: Test[] = parsed.map((test: any) => ({
          ...test,
          createdAt: new Date(test.createdAt),
          mode: test.mode || 'multiple',
          questions: test.questions.map((q: any) => ({
            ...q,
            type: q.type || (q.options && q.options.length > 0 ? 'single' : 'text'),
            correctAnswer: q.type === 'text' ? (q.correctAnswer || '') : 
              (Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer])
          }))
        }));
        
        const worksTests: TestData[] = tests.map((test: Test, index: number) => {
          const isCompleted = completedTests.includes(test.id);
          return {
            id: index + 1,
            testName: test.title,
            testId: test.id,
            mode: test.mode || 'multiple',
            status: test.mode === 'single' && isCompleted ? 'Пройден' : 'Не начат',
            action: (test.mode === 'single' && isCompleted) ? null : (
              <button
                key={test.id}
                onClick={() => openTestModal(test)}
                style={{
                  padding: '6px 12px',
                  backgroundColor: COLORS.primary,
                  color: COLORS.white,
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.primaryHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = COLORS.primary}
              >
                {test.mode === 'single' && isCompleted ? 'Пройден' : 'Начать'}
              </button>
            ),
            testData: test
          };
        });
        
        setWorksData(worksTests);
      }
    } catch (error) {
      console.error('Ошибка загрузки тестов:', error);
    }
  };

  const loadHistory = () => {
    try {
      const saved = localStorage.getItem('test_history');
      if (saved) {
        const history = JSON.parse(saved);
        const historyTests: TestData[] = history.map((item: any, index: number) => ({
          id: index + 1,
          testName: item.testTitle,
          correctAnswers: `${item.correct}/${item.totalAnswered}`,
          errors: `${item.totalAnswered - item.correct}`,
          grade: item.totalAnswered > 0 
            ? `${Math.round((item.correct / item.totalAnswered) * 100)}%` 
            : '0%'
        }));
        setHistoryData(historyTests);
      }
    } catch (error) {
      console.error('Ошибка загрузки истории:', error);
    }
  };

  useEffect(() => {
    loadTests();
    loadHistory();
  }, []);

  const openTestModal = (test: Test) => {
    setCurrentTest(test);
    setSelectedAnswers(test.questions.map((q) => {
      if (q.type === 'text') {
        return '';
      }
      return [];
    }));
    setIsTestModalOpen(true);
  };

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    const currentAnswers = newAnswers[questionIndex];
    
    if (Array.isArray(currentAnswers)) {
      const answerIndexPos = currentAnswers.indexOf(answerIndex);
      
      if (answerIndexPos === -1) {
        currentAnswers.push(answerIndex);
      } else {
        currentAnswers.splice(answerIndexPos, 1);
      }
      
      newAnswers[questionIndex] = [...currentAnswers];
      setSelectedAnswers(newAnswers);
    }
  };

  const handleTextAnswerChange = (questionIndex: number, value: string) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[questionIndex] = value;
    setSelectedAnswers(newAnswers);
  };

  const handleSubmitTest = () => {
    if (currentTest) {
      let correctCount = 0;
      let totalAnswered = 0;
      
      currentTest.questions.forEach((question, index) => {
        if (question.type === 'text') {
          const userAnswer = selectedAnswers[index] as string;
          if (userAnswer && userAnswer.trim() !== '') {
            totalAnswered++;
            const correctAnswer = typeof question.correctAnswer === 'string' 
              ? question.correctAnswer 
              : Array.isArray(question.correctAnswer) && question.correctAnswer.length > 0 
                ? question.correctAnswer[0] 
                : '';
            
            if (typeof correctAnswer === 'string' && 
                userAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase()) {
              correctCount++;
            }
          }
        } else {
          const userAnswers = selectedAnswers[index] as number[];
          if (userAnswers.length > 0) {
            totalAnswered++;
            const correctAnswers = Array.isArray(question.correctAnswer) 
              ? question.correctAnswer as number[] 
              : [question.correctAnswer as number];
            const sortedUserAnswers = [...userAnswers].sort((a, b) => a - b);
            const sortedCorrectAnswers = [...correctAnswers].sort((a, b) => a - b);
            const isCorrect = sortedUserAnswers.length === sortedCorrectAnswers.length && 
              sortedUserAnswers.every((ans, i) => ans === sortedCorrectAnswers[i]);
            if (isCorrect) {
              correctCount++;
            }
          }
        }
      });

      const percentage = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
     
      const historyItem = {
        testTitle: currentTest.title,
        testId: currentTest.id,
        correct: correctCount,
        totalAnswered: totalAnswered,
        totalQuestions: currentTest.questions.length,
        unanswered: currentTest.questions.length - totalAnswered,
        date: new Date().toISOString(),
        answers: selectedAnswers
      };
      
      const savedHistory = localStorage.getItem('test_history');
      let history = savedHistory ? JSON.parse(savedHistory) : [];
      history.unshift(historyItem);
      localStorage.setItem('test_history', JSON.stringify(history));
     
      if (currentTest.mode === 'single') {
        saveCompletedTest(currentTest.id);
      }
      
      let message;
      if (totalAnswered === 0) {
        message = `Тест завершен! Вы не ответили ни на один вопрос. Результат: 0%`;
      } else if (totalAnswered === currentTest.questions.length) {
        message = `Тест завершен! Результат: ${correctCount}/${totalAnswered} (${percentage}%)`;
      } else {
        message = `Тест завершен! Отвечено на ${totalAnswered} из ${currentTest.questions.length} вопросов. Результат: ${correctCount}/${totalAnswered} (${percentage}%)`;
      }
      
      showGlobalNotification(message, 'success');
     
      loadTests();
      loadHistory();
      closeTestModal();
    }
  };

  const closeTestModal = () => {
    setIsTestModalOpen(false);
    setCurrentTest(null);
    setSelectedAnswers([]);
  };

  const getAnsweredCount = () => {
    return selectedAnswers.filter(a => {
      if (Array.isArray(a)) {
        return a.length > 0;
      }
      return typeof a === 'string' && a.trim() !== '';
    }).length;
  };

  if (isTestModalOpen && currentTest) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(129, 83, 214, 0.3)',
          backdropFilter: 'blur(3px)',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.white,
            borderRadius: '20px',
            width: '90%',
            maxWidth: '800px',
            maxHeight: '85vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
            animation: 'modalFadeIn 0.3s ease',
            fontFamily: 'sans-serif',
          }}
        >
          <div style={{ 
            padding: '30px 30px 20px 30px',
            borderBottom: `1px solid ${COLORS.borderGray}`,
            flexShrink: 0,
          }}>
            <h2 style={{ 
              margin: 0, 
              color: '#666', 
              fontSize: '18px', 
              fontWeight: '400',
              textAlign: 'center'
            }}>
              {currentTest?.title}
            </h2>
            {currentTest?.description && (
              <p style={{ 
                margin: '10px 0 0 0', 
                color: COLORS.textGray, 
                fontSize: '14px',
                textAlign: 'center'
              }}>
                {currentTest.description}
              </p>
            )}
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '20px 30px',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
            className="hide-scrollbar"
          >
            <style>
              {`
                .hide-scrollbar::-webkit-scrollbar {
                  display: none;
                }
                @keyframes modalFadeIn {
                  from {
                    opacity: 0;
                    transform: translateY(-20px);
                  }
                  to {
                    opacity: 1;
                    transform: translateY(0);
                  }
                }
              `}
            </style>

            <div style={{
              marginBottom: '20px',
              padding: '10px',
              backgroundColor: COLORS.backgroundLight,
              borderRadius: '8px',
              textAlign: 'center',
              position: 'sticky',
              top: 0,
              zIndex: 5
            }}>
              <span style={{ fontSize: '14px', color: COLORS.textGray }}>
                Отвечено на вопросов: {getAnsweredCount()} из {currentTest?.questions.length}
              </span>
            </div>

            {currentTest?.questions.map((question, qIndex) => (
              <div 
                key={qIndex} 
                style={{ 
                  marginBottom: '30px',
                  padding: '20px',
                  backgroundColor: (
                    Array.isArray(selectedAnswers[qIndex]) 
                      ? selectedAnswers[qIndex].length > 0 
                      : typeof selectedAnswers[qIndex] === 'string' && selectedAnswers[qIndex].trim() !== ''
                  ) ? COLORS.backgroundLight : COLORS.white,
                  borderRadius: '12px',
                  border: `1px solid ${
                    (Array.isArray(selectedAnswers[qIndex]) 
                      ? selectedAnswers[qIndex].length > 0 
                      : typeof selectedAnswers[qIndex] === 'string' && selectedAnswers[qIndex].trim() !== ''
                    ) ? COLORS.primary : COLORS.borderGray}`,
                  transition: 'all 0.2s ease'
                }}
              >
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#333',
                  marginBottom: '15px'
                }}>
                  {qIndex + 1}. {question.text}
                  {question.type === 'text' && (
                    <span style={{
                      fontSize: '12px',
                      color: COLORS.textGray,
                      marginLeft: '8px',
                      fontWeight: 'normal'
                    }}>
                      (текстовый ответ)
                    </span>
                  )}
                  {question.type === 'multiple' && (
                    <span style={{
                      fontSize: '12px',
                      color: COLORS.textGray,
                      marginLeft: '8px',
                      fontWeight: 'normal'
                    }}>
                      (несколько вариантов)
                    </span>
                  )}
                </h3>

                {question.type === 'text' ? (
                  <div>
                    <input
                      type="text"
                      value={typeof selectedAnswers[qIndex] === 'string' ? selectedAnswers[qIndex] as string : ''}
                      onChange={(e) => handleTextAnswerChange(qIndex, e.target.value)}
                      placeholder="Введите ваш ответ..."
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: `1.5px solid ${COLORS.borderGray}`,
                        fontSize: '14px',
                        fontFamily: 'inherit',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.2s ease',
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = COLORS.primary;
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = COLORS.borderGray;
                      }}
                    />
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {question.options.map((option, optIndex) => {
                      const currentAnswers = selectedAnswers[qIndex];
                      const isChecked = Array.isArray(currentAnswers) && currentAnswers.includes(optIndex);
                      return (
                        <label
                          key={optIndex}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '10px',
                            borderRadius: '8px',
                            border: `1px solid ${isChecked ? COLORS.primary : COLORS.borderGray}`,
                            backgroundColor: isChecked ? COLORS.backgroundLight : 'transparent',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            if (!isChecked) {
                              e.currentTarget.style.backgroundColor = COLORS.documentHover;
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isChecked) {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleAnswerSelect(qIndex, optIndex)}
                            style={{
                              width: '18px',
                              height: '18px',
                              cursor: 'pointer',
                              accentColor: COLORS.primary
                            }}
                          />
                          <span style={{ fontSize: '14px', color: '#333', flex: 1 }}>{option}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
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
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button
                onClick={handleSubmitTest}
                style={{
                  padding: '12px 32px',
                  backgroundColor: COLORS.primaryDark,
                  color: COLORS.white,
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#4a3090';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = COLORS.primaryDark;
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                Завершить тест
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      width: '100%',
      fontFamily: 'sans-serif',
      backgroundColor: '#f5f5f5',
      padding: '20px',
      boxSizing: 'border-box',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden',
      userSelect: 'none',
      WebkitUserSelect: 'none',
      MozUserSelect: 'none',
      msUserSelect: 'none',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        marginBottom: '24px',
        flexShrink: 0
      }}>
        <button
          onClick={handleBack}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            color: COLORS.primary,
            padding: '8px 12px',
            borderRadius: '8px',
            transition: 'background-color 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.documentHover}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          ←
        </button>

        <div style={{
          display: 'flex',
          gap: '8px'
        }}>
          <button
            onClick={() => setActiveTab('works')}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: activeTab === 'works' ? '600' : '400',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              backgroundColor: activeTab === 'works' ? COLORS.primary : COLORS.white,
              color: activeTab === 'works' ? COLORS.white : COLORS.textGray,
              transition: 'all 0.2s',
              boxShadow: activeTab === 'works' ? '0 2px 8px rgba(123, 97, 255, 0.2)' : 'none'
            }}
          >
            Работы обучающегося
          </button>
          <button
            onClick={() => setActiveTab('history')}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: activeTab === 'history' ? '600' : '400',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              backgroundColor: activeTab === 'history' ? COLORS.primary : COLORS.white,
              color: activeTab === 'history' ? COLORS.white : COLORS.textGray,
              transition: 'all 0.2s',
              boxShadow: activeTab === 'history' ? '0 2px 8px rgba(123, 97, 255, 0.2)' : 'none'
            }}
          >
            История
          </button>
        </div>
      </div>

      <div style={{
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: '12px',
        overflow: 'auto',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        minHeight: 0
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          minWidth: '600px'
        }}>
          <thead>
            <tr style={{
              backgroundColor: COLORS.backgroundLight,
              borderBottom: `2px solid ${COLORS.borderGray}`
            }}>
              {activeTab === 'works' ? (
                <>
                  <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600', color: COLORS.primary, borderBottom: `1px solid ${COLORS.borderGray}`, fontSize: '14px' }}>
                    Название теста
                  </th>
                  <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600', color: COLORS.primary, borderBottom: `1px solid ${COLORS.borderGray}`, fontSize: '14px' }}>
                    Режим
                  </th>
                  <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600', color: COLORS.primary, borderBottom: `1px solid ${COLORS.borderGray}`, fontSize: '14px' }}>
                    Статус
                  </th>
                  <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600', color: COLORS.primary, borderBottom: `1px solid ${COLORS.borderGray}`, fontSize: '14px' }}>
                    Действие
                  </th>
                </>
              ) : (
                <>
                  <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600', color: COLORS.primary, borderBottom: `1px solid ${COLORS.borderGray}`, fontSize: '14px' }}>
                    Название теста
                  </th>
                  <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600', color: COLORS.primary, borderBottom: `1px solid ${COLORS.borderGray}`, fontSize: '14px' }}>
                    Правильных ответов
                  </th>
                  <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600', color: COLORS.primary, borderBottom: `1px solid ${COLORS.borderGray}`, fontSize: '14px' }}>
                    Ошибок
                  </th>
                  <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600', color: COLORS.primary, borderBottom: `1px solid ${COLORS.borderGray}`, fontSize: '14px' }}>
                    Оценка
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {activeTab === 'works' 
              ? worksData.map((test) => (
                  <tr
                    key={test.id}
                    style={{
                      borderBottom: `1px solid ${COLORS.borderGray}`,
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = COLORS.documentHover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <td style={{ padding: '12px', color: COLORS.textGray, fontSize: '14px', userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>
                      {test.testName}
                    </td>
                    <td style={{ padding: '12px', userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: '500',
                        backgroundColor: test.mode === 'single' ? '#e3f2fd' : '#f3e5f5',
                        color: test.mode === 'single' ? '#1565c0' : COLORS.secondary
                      }}>
                        {test.mode === 'single' ? 'Одноразовый' : 'Многоразовый'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: '500',
                        backgroundColor: test.status === 'Пройден' ? '#e8f5e9' : '#fff3e0',
                        color: test.status === 'Пройден' ? COLORS.success : '#f57c00'
                      }}>
                        {test.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{test.action}</td>
                  </tr>
                ))
              : historyData.map((test) => (
                  <tr
                    key={test.id}
                    style={{
                      borderBottom: `1px solid ${COLORS.borderGray}`,
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = COLORS.documentHover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <td style={{ padding: '12px', color: COLORS.textGray, fontSize: '14px', userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{test.testName}</td>
                    <td style={{ padding: '12px', color: COLORS.textGray, fontSize: '14px', userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{test.correctAnswers}</td>
                    <td style={{ padding: '12px', color: COLORS.textGray, fontSize: '14px', userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{test.errors}</td>
                    <td style={{ padding: '12px', color: COLORS.textGray, fontSize: '14px', userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{test.grade}</td>
                  </tr>
                ))
            }
            {activeTab === 'works' && worksData.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: COLORS.textGray, fontSize: '14px' }}>
                  Нет доступных тестов
                </td>
              </tr>
            )}
            {activeTab === 'history' && historyData.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: COLORS.textGray, fontSize: '14px' }}>
                  История прохождений пуста
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TestPage;