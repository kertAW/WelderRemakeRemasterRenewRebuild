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
  options: string[];
  correctAnswer: number[];
}

interface Test {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  createdAt: Date;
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
}

interface Question {
  text: string;
  options: string[];
  correctAnswer: number[];
}

interface Test {
  id: string;
  title: string;
  questions: Question[];
  createdAt: Date;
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
  const [selectedAnswers, setSelectedAnswers] = useState<number[][]>([]);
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
          questions: test.questions.map((q: any) => ({
            ...q,
            correctAnswer: Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer]
          }))
        }));
        
        const worksTests: TestData[] = tests.map((test: Test, index: number) => {
          const isCompleted = completedTests.includes(test.id);
          return {
            id: index + 1,
            testName: test.title,
            testId: test.id,
            status: isCompleted ? 'Пройден' : 'Не начат',
            action: isCompleted ? null : (
              <button
                onClick={() => openTestModal(test)}
                style={{
                  padding: '6px 12px',
                  backgroundColor: COLORS.primary,
                  color: COLORS.white,
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.primaryHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = COLORS.primary}
              >
                Начать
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
          grade: `${Math.round((item.correct / item.totalAnswered) * 100)}%`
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
    setSelectedAnswers(test.questions.map(() => []));
    setIsTestModalOpen(true);
  };

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    const currentAnswers = newAnswers[questionIndex];
    const answerIndexPos = currentAnswers.indexOf(answerIndex);
    
    if (answerIndexPos === -1) {
      currentAnswers.push(answerIndex);
    } else {
      currentAnswers.splice(answerIndexPos, 1);
    }
    
    newAnswers[questionIndex] = [...currentAnswers];
    setSelectedAnswers(newAnswers);
  };

  const handleSubmitTest = () => {
    if (currentTest) {
      let correctCount = 0;
      let totalAnswered = 0;
      
      currentTest.questions.forEach((question, index) => {
        const userAnswers = selectedAnswers[index];
        if (userAnswers.length > 0) {
          totalAnswered++;
          const correctAnswers = question.correctAnswer;
          const sortedUserAnswers = [...userAnswers].sort((a, b) => a - b);
          const sortedCorrectAnswers = [...correctAnswers].sort((a, b) => a - b);
          const isCorrect = sortedUserAnswers.length === sortedCorrectAnswers.length && 
            sortedUserAnswers.every((ans, i) => ans === sortedCorrectAnswers[i]);
          if (isCorrect) {
            correctCount++;
          }
        }
      });
      
      const percentage = totalAnswered > 0 ? (correctCount / totalAnswered) * 100 : 0;
     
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
     
      saveCompletedTest(currentTest.id);
      
      const message = totalAnswered === currentTest.questions.length 
        ? `Тест завершен! Результат: ${correctCount}/${totalAnswered} (${Math.round(percentage)}%)`
        : `Тест завершен! Отвечено на ${totalAnswered} из ${currentTest.questions.length} вопросов. Результат: ${correctCount}/${totalAnswered} (${Math.round(percentage)}%)`;
      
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
    return selectedAnswers.filter(a => a.length > 0).length;
  };

  if (isTestModalOpen && currentTest) {
    return (
      <>
        {notification && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: notification.type === 'success' ? COLORS.success : COLORS.danger,
            color: COLORS.white,
            padding: '12px 20px',
            borderRadius: '8px',
            zIndex: 1000,
            animation: 'slideIn 0.3s ease'
          }}>
            {notification.message}
          </div>
        )}
        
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
              fontFamily: 'sans-serif',
            }}
          >
            <div style={{ 
              padding: '30px 30px 20px 30px',
              borderBottom: `1px solid ${COLORS.borderGray}`,
              flexShrink: 0,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ margin: 0, color: COLORS.primary }}>{currentTest.title}</h2>
              <button
                onClick={closeTestModal}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: COLORS.textGray
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ padding: '30px', overflowY: 'auto', flex: 1 }}>
              {currentTest.questions.map((question, qIndex) => (
                <div key={qIndex} style={{ marginBottom: '30px' }}>
                  <h3 style={{ marginBottom: '15px', color: COLORS.textGray }}>
                    {qIndex + 1}. {question.text}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {question.options.map((option, oIndex) => (
                      <label
                        key={oIndex}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px',
                          backgroundColor: selectedAnswers[qIndex]?.includes(oIndex) ? COLORS.backgroundLight : 'transparent',
                          borderRadius: '8px',
                          cursor: 'pointer'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedAnswers[qIndex]?.includes(oIndex) || false}
                          onChange={() => handleAnswerSelect(qIndex, oIndex)}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            
            <div style={{ 
              padding: '20px 30px',
              borderTop: `1px solid ${COLORS.borderGray}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexShrink: 0
            }}>
              <div>
                Отвечено на {getAnsweredCount()} из {currentTest.questions.length} вопросов
              </div>
              <button
                onClick={handleSubmitTest}
                style={{
                  padding: '10px 20px',
                  backgroundColor: COLORS.primary,
                  color: COLORS.white,
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Завершить тест
              </button>
            </div>
          </div>
        </div>
      </>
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
      boxSizing: 'border-box'
    }}>
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: notification.type === 'success' ? COLORS.success : COLORS.danger,
          color: COLORS.white,
          padding: '12px 20px',
          borderRadius: '8px',
          zIndex: 1000,
          animation: 'slideIn 0.3s ease'
        }}>
          {notification.message}
        </div>
      )}
     
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        width: '100%',
        fontFamily: 'sans-serif',
        backgroundColor: '#f5f5f5',
        padding: '20px',
        boxSizing: 'border-box'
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
              onMouseEnter={(e) => {
                if (activeTab !== 'works') {
                  e.currentTarget.style.backgroundColor = COLORS.documentHover;
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'works') {
                  e.currentTarget.style.backgroundColor = COLORS.white;
                }
              }}
            >
              Работы студента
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
              onMouseEnter={(e) => {
                if (activeTab !== 'history') {
                  e.currentTarget.style.backgroundColor = COLORS.documentHover;
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'history') {
                  e.currentTarget.style.backgroundColor = COLORS.white;
                }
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
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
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
                      <td style={{ padding: '12px', color: COLORS.textGray }}>
                        {test.testName}
                       </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '11px',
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
                      <td style={{ padding: '12px', color: COLORS.textGray }}>{test.testName}</td>
                      <td style={{ padding: '12px', color: COLORS.textGray }}>{test.correctAnswers}</td>
                      <td style={{ padding: '12px', color: COLORS.textGray }}>{test.errors}</td>
                      <td style={{ padding: '12px', color: COLORS.textGray }}>{test.grade}</td>
                     </tr>
                  ))
              }
            </tbody>
           </table>
        </div>
      </div>
    );
  }

  // Модальное окно для прохождения теста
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
              fontSize: '13px',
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
                backgroundColor: selectedAnswers[qIndex]?.length > 0 ? COLORS.backgroundLight : COLORS.white,
                borderRadius: '12px',
                border: `1px solid ${selectedAnswers[qIndex]?.length > 0 ? COLORS.primary : COLORS.borderGray}`,
                transition: 'all 0.2s ease'
              }}
            >
              <h3 style={{
                fontSize: '15px',
                fontWeight: '600',
                color: '#333',
                marginBottom: '15px'
              }}>
                {qIndex + 1}. {question.text}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {question.options.map((option, optIndex) => {
                  const isChecked = selectedAnswers[qIndex]?.includes(optIndex) || false;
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
                          width: '16px',
                          height: '16px',
                          cursor: 'pointer',
                          accentColor: COLORS.primary
                        }}
                      />
                      <span style={{ fontSize: '14px', color: '#333', flex: 1 }}>{option}</span>
                    </label>
                  );
                })}
              </div>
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
                padding: '10px 32px',
                backgroundColor: COLORS.primaryDark,
                color: COLORS.white,
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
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

      <style>{`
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
      `}</style>
    </div>
  );
};

export default TestPage;