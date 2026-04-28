import React, { useState, useRef, useEffect } from 'react';


const COLORS = {
  primary: '#7b61ff',
  primaryHover: '#6b50e0',
  secondary: '#8a2be2',
  secondaryLight: 'rgba(138, 43, 226, 0.2)',
  textGray: '#666',
  borderGray: '#e0e0e0',
  backgroundLight: '#f5f0ff',
  white: '#ffffff',
  success: '#28a745',
  danger: '#dc3545',
  warning: '#ffc107',
  correct: '#8a2be2',
} as const;


type QuestionMode = 'single' | 'multiple' | 'free';

interface Question {
  id: string;
  text: string;
  mode: QuestionMode;
  options?: string[];
  correctAnswers?: number[];
  correctAnswer?: string;
}

interface AddQuestionsPageProps {
  onBack: () => void;
  onSave: (questions: Question[]) => void;
}

const AutoResizeTextarea: React.FC<{
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  style?: React.CSSProperties;
}> = ({ value, onChange, placeholder, style }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={1}
      style={{
        ...style,
        overflow: 'hidden',
        resize: 'none',
      }}
    />
  );
};

const AddQuestionsPage: React.FC<AddQuestionsPageProps> = ({ onBack, onSave }) => {
  const [questions, setQuestions] = useState<Question[]>([{
    id: Date.now().toString(),
    text: '',
    mode: 'single',
    options: ['', ''],
    correctAnswers: [],
  }]);
  
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleModeChange = (questionId: string, mode: QuestionMode) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === questionId) {
        if (mode === 'free') {
          return { ...q, mode, options: undefined, correctAnswers: undefined, correctAnswer: '' };
        } else {
          return { 
            ...q, 
            mode, 
            options: q.options || ['', ''], 
            correctAnswers: mode === 'single' 
              ? (q.correctAnswers && q.correctAnswers.length > 0 ? [q.correctAnswers[0]] : []) 
              : (q.correctAnswers || []),
            correctAnswer: undefined 
          };
        }
      }
      return q;
    }));
  };

  const handleAddOption = (questionId: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === questionId && q.options) {
        return { ...q, options: [...q.options, ''] };
      }
      return q;
    }));
  };

  const handleRemoveOption = (questionId: string, optionIndex: number) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === questionId && q.options && q.options.length > 2) {
        const newOptions = q.options.filter((_, i) => i !== optionIndex);
        const newCorrectAnswers = q.correctAnswers?.filter(i => i !== optionIndex).map(i => i > optionIndex ? i - 1 : i);
        return { ...q, options: newOptions, correctAnswers: newCorrectAnswers };
      }
      return q;
    }));
  };

  const handleOptionChange = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === questionId && q.options) {
        const newOptions = [...q.options];
        newOptions[optionIndex] = value;
        return { ...q, options: newOptions };
      }
      return q;
    }));
  };

  const handleCorrectAnswerSelect = (questionId: string, optionIndex: number) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === questionId) {
        return { ...q, correctAnswers: [optionIndex] };
      }
      return q;
    }));
  };

  const handleCorrectAnswerToggle = (questionId: string, optionIndex: number) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === questionId) {
        const currentCorrect = q.correctAnswers || [];
        if (currentCorrect.includes(optionIndex)) {
          return { ...q, correctAnswers: currentCorrect.filter(i => i !== optionIndex) };
        } else {
          return { ...q, correctAnswers: [...currentCorrect, optionIndex] };
        }
      }
      return q;
    }));
  };

  const handleCorrectAnswerTextChange = (questionId: string, value: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? { ...q, correctAnswer: value } : q
    ));
  };

  const handleQuestionTextChange = (questionId: string, text: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? { ...q, text } : q
    ));
  };

  const handleAddQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      text: '',
      mode: 'single',
      options: ['', ''],
      correctAnswers: [],
    };
    setQuestions(prev => [...prev, newQuestion]);
  };

  const handleRemoveQuestion = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  const handleSaveAllQuestions = () => {
    const filledQuestions = questions.filter(q => q.text.trim() !== '');
    
    if (filledQuestions.length === 0) {
      showNotification('Добавьте хотя бы один вопрос', 'error');
      return;
    }

    const hasFreeInput = filledQuestions.some(q => q.mode === 'free');

    for (let i = 0; i < filledQuestions.length; i++) {
      const question = filledQuestions[i];
      const questionNumber = i + 1;
      
      if (!question.text.trim()) {
        showNotification(`Вопрос ${questionNumber}: заполните текст вопроса`, 'error');
        return;
      }
      
      if (question.mode !== 'free' && question.options) {
        for (let j = 0; j < question.options.length; j++) {
          if (!question.options[j].trim()) {
            showNotification(`Вопрос ${questionNumber}: заполните вариант ответа ${j + 1}`, 'error');
            return;
          }
        }
        
        if (!question.correctAnswers || question.correctAnswers.length === 0) {
          showNotification(`Вопрос ${questionNumber}: выберите правильный ответ`, 'error');
          return;
        }
      }

      if (question.mode === 'free' && !question.correctAnswer?.trim()) {
        showNotification(`Вопрос ${questionNumber}: укажите эталонный ответ (для подсказки преподавателю)`, 'error');
        return;
      }
    }
    
    const questionsObject = {
      id: Date.now().toString(),
      title: 'Новый тест',
      questions: filledQuestions,
      createdAt: new Date().toISOString(),
      totalQuestions: filledQuestions.length,
      hasFreeInput,
      autoGrading: !hasFreeInput,
      ...(hasFreeInput && { gradingNote: 'Тест содержит вопросы со свободным вводом. Оценивание выполняется преподавателем вручную.' })
    };
    
    console.log('Сохранённые вопросы:', questionsObject);
    
    if (hasFreeInput) {
      showNotification(`Сохранено ${filledQuestions.length} вопросов. Автоматическое оценивание отключено (есть вопросы со свободным вводом)`, 'success');
    } else {
      showNotification(`Успешно сохранено ${filledQuestions.length} вопросов`, 'success');
    }
    
    onSave(filledQuestions);
  };

  const modeButtonStyle = (isActive: boolean): React.CSSProperties => ({
    padding: '4px 8px',
    backgroundColor: isActive ? COLORS.primary : 'transparent',
    color: isActive ? COLORS.white : COLORS.textGray,
    border: `1px solid ${isActive ? COLORS.primary : COLORS.borderGray}`,
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '10px',
    fontWeight: isActive ? '600' : '400',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap',
  });

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      width: '100%',
      fontFamily: 'sans-serif',
      backgroundColor: '#f5f5f5',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '16px 24px',
        backgroundColor: COLORS.white,
        borderBottom: `1px solid ${COLORS.borderGray}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '24px',
              color: COLORS.primary,
              display: 'flex',
              alignItems: 'center',
              padding: '4px 8px',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = COLORS.secondary; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = COLORS.primary; }}
          >
            ←
          </button>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#333', margin: 0 }}>
            Добавление вопросов
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={handleSaveAllQuestions}
            style={{
              padding: '8px 20px',
              backgroundColor: COLORS.white,
              color: COLORS.primary,
              border: `1.5px solid ${COLORS.primary}`,
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => { 
              e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
            }}
            onMouseLeave={(e) => { 
              e.currentTarget.style.backgroundColor = COLORS.white;
            }}
          >
            Сохранить вопросы
          </button>
        </div>
      </div>

      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '20px 24px',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '20px',
          alignItems: 'start',
          marginBottom: '20px',
        }}>
          {questions.map((question, index) => (
            <div
              key={question.id}
              style={{
                backgroundColor: COLORS.white,
                borderRadius: '12px',
                border: `1px solid ${COLORS.borderGray}`,
                padding: '14px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px',
              }}>
                <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#333', margin: 0 }}>
                  Вопрос {index + 1}
                </h3>
                <button
                  onClick={() => handleRemoveQuestion(question.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '16px',
                    color: COLORS.textGray,
                    padding: '0 4px',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = COLORS.danger; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = COLORS.textGray; }}
                >
                  ×
                </button>
              </div>

              <div style={{
                display: 'flex',
                gap: '6px',
                marginBottom: '10px',
                flexWrap: 'wrap',
              }}>
                <button
                  onClick={() => handleModeChange(question.id, 'single')}
                  style={modeButtonStyle(question.mode === 'single')}
                >
                  ○ Один ответ
                </button>
                <button
                  onClick={() => handleModeChange(question.id, 'multiple')}
                  style={modeButtonStyle(question.mode === 'multiple')}
                >
                  ☑ Несколько ответов
                </button>
                <button
                  onClick={() => handleModeChange(question.id, 'free')}
                  style={modeButtonStyle(question.mode === 'free')}
                >
                  ✎ Свободный ввод
                </button>
              </div>

              <AutoResizeTextarea
                value={question.text}
                onChange={(e) => handleQuestionTextChange(question.id, e.target.value)}
                placeholder="Текст вопроса..."
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  border: `1px solid ${COLORS.borderGray}`,
                  fontSize: '12px',
                  fontFamily: 'inherit',
                  outline: 'none',
                  boxSizing: 'border-box',
                  marginBottom: '12px',
                  backgroundColor: COLORS.white,
                }}
              />

              {(question.mode === 'single' || question.mode === 'multiple') && (
                <>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '500',
                    color: '#333',
                    marginBottom: '8px',
                  }}>
                    Варианты ответов
                    {question.mode === 'single' && (
                      <span style={{ fontSize: '10px', color: COLORS.textGray, marginLeft: '4px' }}>
                        (выберите один правильный)
                      </span>
                    )}
                    {question.mode === 'multiple' && (
                      <span style={{ fontSize: '10px', color: COLORS.textGray, marginLeft: '4px' }}>
                        (выберите один или несколько)
                      </span>
                    )}
                  </div>

                  <div style={{ marginBottom: '10px', flex: 1 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {question.options?.map((option, optIndex) => (
                        <div key={optIndex} style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                          {question.mode === 'single' ? (
                            <input
                              type="radio"
                              name={`correct-${question.id}`}
                              checked={question.correctAnswers?.includes(optIndex) || false}
                              onChange={() => handleCorrectAnswerSelect(question.id, optIndex)}
                              style={{
                                width: '16px',
                                height: '16px',
                                marginTop: '8px',
                                cursor: 'pointer',
                                accentColor: COLORS.correct,
                                flexShrink: 0,
                              }}
                            />
                          ) : (
                            <input
                              type="checkbox"
                              checked={question.correctAnswers?.includes(optIndex) || false}
                              onChange={() => handleCorrectAnswerToggle(question.id, optIndex)}
                              style={{
                                width: '16px',
                                height: '16px',
                                marginTop: '8px',
                                cursor: 'pointer',
                                accentColor: COLORS.correct,
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <AutoResizeTextarea
                            value={option}
                            onChange={(e) => handleOptionChange(question.id, optIndex, e.target.value)}
                            placeholder={`Вариант ${optIndex + 1}`}
                            style={{
                              flex: 1,
                              padding: '6px 10px',
                              borderRadius: '6px',
                              border: `1px solid ${COLORS.borderGray}`,
                              fontSize: '12px',
                              fontFamily: 'inherit',
                              outline: 'none',
                              backgroundColor: COLORS.white,
                            }}
                          />
                          {question.options && question.options.length > 2 && (
                            <button
                              onClick={() => handleRemoveOption(question.id, optIndex)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: COLORS.danger,
                                fontSize: '14px',
                                padding: '4px',
                                marginTop: '4px',
                                flexShrink: 0,
                              }}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => handleAddOption(question.id)}
                      style={{
                        marginTop: '6px',
                        padding: '4px 10px',
                        backgroundColor: 'transparent',
                        color: COLORS.primary,
                        border: `1px solid ${COLORS.primary}`,
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '10px',
                        fontWeight: '500',
                      }}
                    >
                      + Добавить ответ
                    </button>
                  </div>
                </>
              )}
              {question.mode === 'free' && (
                <div style={{ marginBottom: '10px', flex: 1 }}>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '500',
                    color: '#333',
                    marginBottom: '8px',
                  }}>
                    Эталонный ответ
                    <span style={{ fontSize: '10px', color: COLORS.textGray, marginLeft: '4px' }}>
                      (для преподавателя)
                    </span>
                  </div>
                  <AutoResizeTextarea
                    value={question.correctAnswer || ''}
                    onChange={(e) => handleCorrectAnswerTextChange(question.id, e.target.value)}
                    placeholder="Введите эталонный ответ..."
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      border: `1px solid ${COLORS.borderGray}`,
                      fontSize: '12px',
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box',
                      backgroundColor: '#fafafa',
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          padding: '10px 0 20px 0',
        }}>
          <button
            onClick={handleAddQuestion}
            style={{
              padding: '10px 28px',
              backgroundColor: 'transparent',
              color: COLORS.primary,
              border: `2px dashed ${COLORS.primary}`,
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
              e.currentTarget.style.borderColor = COLORS.secondary;
              e.currentTarget.style.color = COLORS.secondary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.borderColor = COLORS.primary;
              e.currentTarget.style.color = COLORS.primary;
            }}
          >
            <span style={{ fontSize: '18px', lineHeight: '1' }}>+</span>
            Добавить вопрос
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
            border: `2px solid ${notification.type === 'success' ? COLORS.success : COLORS.danger}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            fontSize: '16px',
            fontWeight: 500,
            color: '#333',
            maxWidth: '400px',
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
    </div>
  );
};

export default AddQuestionsPage;