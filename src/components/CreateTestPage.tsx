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
  correct: '#8a2be2',
  correctBg: 'rgba(138, 43, 226, 0.1)',
} as const;

interface Question {
  id: string;
  text: string;
  type: 'single' | 'multiple' | 'text';
  options?: string[];
  correctAnswer?: string | string[];
  correctAnswers?: number[];
  points: number;
}

interface Test {
  id: string;
  title: string;
  questions: Question[];
  createdAt: Date;
  description?: string;
}

interface CreateTestPageProps {
  onBack: () => void;
}

const STORAGE_KEY = 'welding_tests';

const saveTestToStorage = (test: Test) => {
  try {
    const savedTests = localStorage.getItem(STORAGE_KEY);
    const tests: Test[] = savedTests ? JSON.parse(savedTests) : [];
    
    const existingTests = tests.map((t: any) => ({
      ...t,
      createdAt: new Date(t.createdAt)
    }));
    
    existingTests.push(test);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existingTests));
    
    if (!window.__tempTests) window.__tempTests = [];
    window.__tempTests.push(test);
    
    console.log('Тест сохранен в localStorage:', test.title);
  } catch (error) {
    console.error('Ошибка сохранения теста:', error);
  }
};

declare global {
  interface Window {
    __tempTests?: Test[];
  }
}

const normalizeQuestion = (rawQuestion: any): Question => {
  const normalized = { ...rawQuestion };
  
  if (normalized.correctAnswers !== undefined && Array.isArray(normalized.correctAnswers)) {
    const options = normalized.options || [];
    const correctAnswerStrings = normalized.correctAnswers
      .map((index: number) => options[index])
      .filter((text: string) => text !== undefined);
    
    normalized.correctAnswer = correctAnswerStrings.length === 1 
      ? correctAnswerStrings[0] 
      : correctAnswerStrings;
    delete normalized.correctAnswers;
  }
  
  if (!normalized.type) {
    const correctAnswer = normalized.correctAnswer;
    if (Array.isArray(correctAnswer) && correctAnswer.length > 1) {
      normalized.type = 'multiple';
    } else if (normalized.options && normalized.options.length > 0) {
      normalized.type = 'single';
    } else {
      normalized.type = 'text';
    }
  }
  
  if (normalized.points === undefined) {
    normalized.points = 1;
  }
  
  return normalized as Question;
};

const CreateTestPage: React.FC<CreateTestPageProps> = ({ onBack }) => {
  const [testTitle, setTestTitle] = useState<string>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
  const [newQuestion, setNewQuestion] = useState<Question>({
    id: '',
    text: '',
    type: 'single',
    options: ['', '', '', ''],
    correctAnswer: undefined,
    points: 1,
  });
  const [isAddingQuestion, setIsAddingQuestion] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const isAnswerCorrect = (question: Question, option: string): boolean => {
    const normalized = normalizeQuestion(question);
    const correctAnswer = normalized.correctAnswer;
    
    if (!correctAnswer) return false;
    
    if (Array.isArray(correctAnswer)) {
      return correctAnswer.includes(option);
    } else {
      return correctAnswer === option;
    }
  };

  const handleAddToTest = (question: Question) => {
    if (!selectedQuestionIds.has(question.id)) {
      setSelectedQuestionIds(prev => new Set([...prev, question.id]));
      setQuestions(prev => [...prev, normalizeQuestion(question)]);
      showNotification(`Вопрос добавлен в тест`, 'success');
    }
  };

  const handleRemoveFromTest = (questionId: string) => {
    setSelectedQuestionIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(questionId);
      return newSet;
    });
    setQuestions(prev => prev.filter(q => q.id !== questionId));
    showNotification(`Вопрос удален из теста`, 'success');
  };

  const handleDeleteFromLibrary = (questionId: string) => {
    if (selectedQuestionIds.has(questionId)) {
      setSelectedQuestionIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(questionId);
        return newSet;
      });
      setQuestions(prev => prev.filter(q => q.id !== questionId));
    }
    
    setAvailableQuestions(prev => prev.filter(q => q.id !== questionId));
    showNotification(`Вопрос удален из библиотеки`, 'success');
  };

  const handleSaveTest = () => {
    if (!testTitle.trim()) {
      showNotification('Введите название теста', 'error');
      return;
    }
    
    if (questions.length === 0) {
      showNotification('Добавьте хотя бы один вопрос', 'error');
      return;
    }

    const newTest: Test = {
      id: Date.now().toString(),
      title: testTitle,
      questions: questions.map(q => normalizeQuestion(q)),
      createdAt: new Date(),
    };

    saveTestToStorage(newTest);
    
    console.log('Сохранён тест:', newTest);
    showNotification(`Тест "${testTitle}" успешно создан! Вопросов: ${questions.length}`, 'success');
    
    setTestTitle('');
    setQuestions([]);
    setSelectedQuestionIds(new Set());
  };

  const handleAddQuestion = () => {
    setIsAddingQuestion(true);
    setNewQuestion({
      id: `new_${Date.now()}`,
      text: '',
      type: 'single',
      options: ['', '', '', ''],
      correctAnswer: undefined,
      points: 1,
    });
  };

  const updateNewQuestion = (field: string, value: any) => {
    setNewQuestion(prev => {
      const updated = { ...prev, [field]: value };
      
      if (field === 'type' && value === 'text') {
        updated.options = undefined;
        updated.correctAnswer = '';
      }
      
      if (field === 'type' && value !== 'text' && !updated.options) {
        updated.options = ['', '', '', ''];
        updated.correctAnswer = undefined;
      }
      
      return updated;
    });
  };

  const updateNewQuestionOption = (optionIndex: number, value: string) => {
    setNewQuestion(prev => {
      if (!prev.options) return prev;
      
      const oldOption = prev.options[optionIndex];
      const newOptions = [...prev.options];
      newOptions[optionIndex] = value;
      
      let newCorrectAnswer = prev.correctAnswer;
      
      if (newCorrectAnswer) {
        if (Array.isArray(newCorrectAnswer)) {
          if (newCorrectAnswer.includes(oldOption)) {
            newCorrectAnswer = newCorrectAnswer.map(opt => opt === oldOption ? value : opt);
          }
        } else {
          if (newCorrectAnswer === oldOption) {
            newCorrectAnswer = value;
          }
        }
      }
      
      return { 
        ...prev, 
        options: newOptions,
        correctAnswer: newCorrectAnswer
      };
    });
  };

  const toggleNewQuestionCorrect = (optionIndex: number) => {
    setNewQuestion(prev => {
      if (!prev.options) return prev;
      
      const option = prev.options[optionIndex];
      if (!option || option.trim() === '') return prev;
      
      let currentCorrect = prev.correctAnswer;
      let newCorrectAnswer;
      
      if (prev.type === 'multiple') {
        if (Array.isArray(currentCorrect)) {
          if (currentCorrect.includes(option)) {
            newCorrectAnswer = currentCorrect.filter(o => o !== option);
            if (newCorrectAnswer.length === 0) newCorrectAnswer = undefined;
          } else {
            newCorrectAnswer = [...currentCorrect, option];
          }
        } else {
          newCorrectAnswer = [option];
        }
      } else {
        if (currentCorrect === option) {
          newCorrectAnswer = undefined;
        } else {
          newCorrectAnswer = option;
        }
      }
      
      return { ...prev, correctAnswer: newCorrectAnswer };
    });
  };

  const handleSaveNewQuestion = () => {
    if (!newQuestion.text.trim()) {
      showNotification('Введите текст вопроса', 'error');
      return;
    }

    if (newQuestion.type === 'text') {
      if (!newQuestion.correctAnswer || (typeof newQuestion.correctAnswer === 'string' && !newQuestion.correctAnswer.trim())) {
        showNotification('Введите правильный ответ', 'error');
        return;
      }
    } else {
      if (!newQuestion.options || newQuestion.options.filter(o => o.trim()).length < 2) {
        showNotification('Добавьте минимум 2 варианта ответа', 'error');
        return;
      }
      if (!newQuestion.correctAnswer || (Array.isArray(newQuestion.correctAnswer) && newQuestion.correctAnswer.length === 0)) {
        showNotification('Отметьте правильный ответ', 'error');
        return;
      }
    }

    const questionToSave = normalizeQuestion(newQuestion);
    setAvailableQuestions(prev => [...prev, questionToSave]);
    setIsAddingQuestion(false);
    showNotification('Вопрос добавлен в библиотеку', 'success');
  };

  const handleCancelAddQuestion = () => {
    setIsAddingQuestion(false);
  };

  const startEditing = (questionId: string) => {
    setEditingQuestionId(questionId);
  };

  const stopEditing = () => {
    setEditingQuestionId(null);
  };

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    setAvailableQuestions(prev => prev.map(q => 
      q.id === questionId ? { ...q, ...updates } : q
    ));
    
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? { ...q, ...updates } : q
    ));
  };

  const handleQuestionTextChange = (questionId: string, text: string) => {
    updateQuestion(questionId, { text });
  };

  const handleOptionChange = (questionId: string, optionIndex: number, value: string) => {
    const question = availableQuestions.find(q => q.id === questionId);
    if (question && question.options) {
      const oldOption = question.options[optionIndex];
      const newOptions = [...question.options];
      newOptions[optionIndex] = value;
      
      let newCorrectAnswer = question.correctAnswer;
      
      if (newCorrectAnswer) {
        if (Array.isArray(newCorrectAnswer)) {
          if (newCorrectAnswer.includes(oldOption)) {
            newCorrectAnswer = newCorrectAnswer.map(opt => opt === oldOption ? value : opt);
          }
        } else {
          if (newCorrectAnswer === oldOption) {
            newCorrectAnswer = value;
          }
        }
      }
      
      updateQuestion(questionId, { 
        options: newOptions,
        correctAnswer: newCorrectAnswer
      });
    }
  };

  const handleCorrectToggle = (questionId: string, optionIndex: number) => {
    const question = availableQuestions.find(q => q.id === questionId);
    if (question && question.options) {
      const option = question.options[optionIndex];
      let currentCorrect = question.correctAnswer;
      let newCorrectAnswer;
      
      if (Array.isArray(currentCorrect)) {
        if (currentCorrect.includes(option)) {
          newCorrectAnswer = currentCorrect.filter(o => o !== option);
          if (newCorrectAnswer.length === 0) newCorrectAnswer = undefined;
        } else {
          newCorrectAnswer = [...currentCorrect, option];
        }
      } else {
        if (currentCorrect === option) {
          newCorrectAnswer = undefined;
        } else {
          newCorrectAnswer = option;
        }
      }
      
      updateQuestion(questionId, { correctAnswer: newCorrectAnswer });
    }
  };

  const normalizedAvailableQuestions = availableQuestions.map(normalizeQuestion);
  
  const filteredQuestions = normalizedAvailableQuestions.filter(q =>
    q.text.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const availableNotSelected = filteredQuestions.filter(q => !selectedQuestionIds.has(q.id));

  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      width: '100%', 
      fontFamily: 'sans-serif', 
      backgroundColor: '#f5f5f5', 
      padding: '20px', 
      gap: '20px',
      overflow: 'hidden',
      boxSizing: 'border-box',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0
    }}>
      <div style={{ 
        width: '500px', 
        minWidth: '500px', 
        backgroundColor: COLORS.white, 
        borderRadius: '16px', 
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)', 
        display: 'flex', 
        flexDirection: 'column', 
        overflow: 'hidden',
        height: '100%'
      }}>
        <div style={{ 
          padding: '20px', 
          borderBottom: `1px solid ${COLORS.borderGray}`,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          position: 'relative',
          flexShrink: 0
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
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = COLORS.secondary; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = COLORS.primary; }}
          >
            ←
          </button>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#333', margin: 0, textAlign: 'center', flex: 1 }}>
            Доступные вопросы
          </h2>
          <div style={{ width: '32px' }} />
        </div>
        
        <div style={{ padding: '20px', borderBottom: `1px solid ${COLORS.borderGray}`, flexShrink: 0 }}>
          <button
            onClick={handleAddQuestion}
            disabled={isAddingQuestion}
            style={{
              padding: '10px 20px',
              backgroundColor: isAddingQuestion ? COLORS.borderGray : COLORS.primary,
              color: COLORS.white,
              border: 'none',
              borderRadius: '8px',
              cursor: isAddingQuestion ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease',
              width: '100%',
              opacity: isAddingQuestion ? 0.7 : 1,
            }}
            onMouseEnter={(e) => { 
              if (!isAddingQuestion) e.currentTarget.style.backgroundColor = COLORS.secondary;
            }}
            onMouseLeave={(e) => { 
              if (!isAddingQuestion) e.currentTarget.style.backgroundColor = COLORS.primary;
            }}
          >
            + Добавить вопрос
          </button>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск вопросов..."
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '8px',
              border: `1.5px solid ${COLORS.borderGray}`,
              fontSize: '14px',
              fontFamily: 'inherit',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'all 0.2s ease',
              marginTop: '16px',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = COLORS.primary; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = COLORS.borderGray; }}
          />
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '20px', display: 'flex', flexDirection: 'column' }}>
          {normalizedAvailableQuestions.length === 0 && !isAddingQuestion ? (
            <div style={{ textAlign: 'center', padding: '40px', color: COLORS.textGray }}>
              Нет доступных вопросов
              <br />
              <span style={{ fontSize: '12px' }}>Нажмите "Добавить вопрос" чтобы создать</span>
            </div>
          ) : (
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '8px',
              minHeight: 0
            }}>
              {availableNotSelected.map((question, index) => {
                const isEditing = editingQuestionId === question.id;
                
                return (
                  <div
                    key={question.id}
                    onClick={() => !isEditing && handleAddToTest(question)}
                    style={{
                      backgroundColor: COLORS.white,
                      borderRadius: '12px',
                      border: `1px solid ${COLORS.borderGray}`,
                      padding: '10px 14px',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'all 0.2s ease',
                      cursor: isEditing ? 'default' : 'pointer',
                      flexShrink: 0,
                      maxHeight: isEditing ? 'none' : '80px',
                      overflow: 'hidden'
                    }}
                    onMouseEnter={(e) => { 
                      if (!isEditing) {
                        e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                        e.currentTarget.style.borderColor = COLORS.primary;
                      }
                    }}
                    onMouseLeave={(e) => { 
                      if (!isEditing) {
                        e.currentTarget.style.backgroundColor = COLORS.white;
                        e.currentTarget.style.borderColor = COLORS.borderGray;
                      }
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '6px',
                      flexShrink: 0
                    }}>
                      <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#333', margin: 0 }}>
                        Вопрос {index + 1}
                      </h3>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {!isEditing ? (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startEditing(question.id);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: COLORS.primary,
                                display: 'flex',
                                alignItems: 'center',
                                padding: '4px',
                                borderRadius: '4px',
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
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>
                                <path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>
                              </svg>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteFromLibrary(question.id);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: COLORS.danger,
                                display: 'flex',
                                alignItems: 'center',
                                padding: '4px',
                                borderRadius: '4px',
                                transition: 'all 0.2s ease',
                              }}
                              onMouseEnter={(e) => { 
                                e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                                e.currentTarget.style.color = COLORS.danger;
                              }}
                              onMouseLeave={(e) => { 
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = COLORS.danger;
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                                <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                              </svg>
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              stopEditing();
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              color: COLORS.success,
                              display: 'flex',
                              alignItems: 'center',
                              padding: '4px',
                              borderRadius: '4px',
                              fontSize: '14px',
                              fontWeight: 'bold',
                            }}
                          >
                            ✓
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing ? (
                      <textarea
                        value={question.text}
                        onChange={(e) => handleQuestionTextChange(question.id, e.target.value)}
                        placeholder="Текст вопроса..."
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '6px',
                          border: `1.5px solid ${COLORS.primary}`,
                          fontSize: '12px',
                          fontFamily: 'inherit',
                          outline: 'none',
                          boxSizing: 'border-box',
                          marginBottom: '12px',
                          backgroundColor: COLORS.white,
                          resize: 'vertical',
                          minHeight: '60px',
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: `1px solid ${COLORS.borderGray}`,
                        fontSize: '12px',
                        fontFamily: 'inherit',
                        outline: 'none',
                        boxSizing: 'border-box',
                        backgroundColor: COLORS.white,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {question.text}
                      </div>
                    )}
                  </div>
                );
              })}

              {availableNotSelected.length === 0 && !isAddingQuestion && normalizedAvailableQuestions.length > 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: COLORS.textGray }}>
                  {searchQuery ? 'Вопросы не найдены' : 'Все вопросы добавлены в тест'}
                </div>
              )}

              {isAddingQuestion && (
                <div
                  style={{
                    backgroundColor: COLORS.backgroundLight,
                    borderRadius: '12px',
                    border: `2px solid ${COLORS.primary}`,
                    padding: '16px',
                    flexShrink: 0
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                  }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#333', margin: 0 }}>
                      Новый вопрос
                    </h3>
                  </div>

                  <textarea
                    value={newQuestion.text}
                    onChange={(e) => updateNewQuestion('text', e.target.value)}
                    placeholder="Текст вопроса..."
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: `1.5px solid ${COLORS.borderGray}`,
                      fontSize: '13px',
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box',
                      marginBottom: '12px',
                      resize: 'vertical',
                      minHeight: '60px',
                      backgroundColor: COLORS.white,
                    }}
                    autoFocus
                  />

                  <select
                    value={newQuestion.type}
                    onChange={(e) => updateNewQuestion('type', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1.5px solid ${COLORS.borderGray}`,
                      fontSize: '13px',
                      fontFamily: 'inherit',
                      outline: 'none',
                      marginBottom: '12px',
                      cursor: 'pointer',
                      backgroundColor: COLORS.white,
                    }}
                  >
                    <option value="single">Одиночный выбор</option>
                    <option value="multiple">Множественный выбор</option>
                    <option value="text">Текстовый ответ</option>
                  </select>

                  {newQuestion.type === 'text' ? (
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '12px', fontWeight: '500', color: '#666', marginBottom: '8px' }}>
                        Правильный ответ:
                      </div>
                      <input
                        type="text"
                        value={typeof newQuestion.correctAnswer === 'string' ? newQuestion.correctAnswer : ''}
                        onChange={(e) => updateNewQuestion('correctAnswer', e.target.value)}
                        placeholder="Введите правильный ответ..."
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: `1.5px solid ${COLORS.primary}`,
                          fontSize: '13px',
                          fontFamily: 'inherit',
                          outline: 'none',
                          boxSizing: 'border-box',
                          backgroundColor: COLORS.backgroundLight,
                        }}
                      />
                    </div>
                  ) : newQuestion.options && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                      <div style={{ fontSize: '12px', fontWeight: '500', color: '#666' }}>
                        Варианты ответов (отметьте правильные):
                      </div>
                      {newQuestion.options.map((option, optIndex) => (
                        <div key={optIndex} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="checkbox"
                            checked={
                              newQuestion.correctAnswer ? 
                                (Array.isArray(newQuestion.correctAnswer) ? 
                                  newQuestion.correctAnswer.includes(option) : 
                                  newQuestion.correctAnswer === option
                                ) : false
                            }
                            onChange={() => toggleNewQuestionCorrect(optIndex)}
                            style={{
                              width: '16px',
                              height: '16px',
                              cursor: 'pointer',
                              accentColor: COLORS.primary,
                              flexShrink: 0,
                            }}
                          />
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => updateNewQuestionOption(optIndex, e.target.value)}
                            placeholder={`Вариант ${optIndex + 1}`}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              borderRadius: '6px',
                              border: `1.5px solid ${
                                newQuestion.correctAnswer && 
                                (Array.isArray(newQuestion.correctAnswer) ? 
                                  newQuestion.correctAnswer.includes(option) : 
                                  newQuestion.correctAnswer === option
                                ) ? COLORS.primary : COLORS.borderGray
                              }`,
                              fontSize: '13px',
                              fontFamily: 'inherit',
                              outline: 'none',
                              backgroundColor: newQuestion.correctAnswer && 
                                (Array.isArray(newQuestion.correctAnswer) ? 
                                  newQuestion.correctAnswer.includes(option) : 
                                  newQuestion.correctAnswer === option
                                ) ? COLORS.backgroundLight : COLORS.white,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={handleCancelAddQuestion}
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: 'transparent',
                        color: COLORS.textGray,
                        border: `1.5px solid ${COLORS.borderGray}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '500',
                      }}
                    >
                      Отмена
                    </button>
                    <button
                      onClick={handleSaveNewQuestion}
                      style={{
                        flex: 2,
                        padding: '8px',
                        backgroundColor: COLORS.primary,
                        color: COLORS.white,
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '500',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondary; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.primary; }}
                    >
                      Сохранить
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {normalizedAvailableQuestions.length > 0 && (
          <div style={{
            padding: '12px 16px',
            borderTop: `1px solid ${COLORS.borderGray}`,
            backgroundColor: '#fafafa',
            fontSize: '12px',
            color: COLORS.textGray,
            textAlign: 'center',
            flexShrink: 0
          }}>
            Всего в библиотеке: {normalizedAvailableQuestions.length} вопросов
          </div>
        )}
      </div>

      <div style={{ 
        flex: 1, 
        backgroundColor: COLORS.white, 
        borderRadius: '16px', 
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)', 
        display: 'flex', 
        flexDirection: 'column',
        height: '100%'
      }}>
        <div style={{ 
          padding: '20px', 
          borderBottom: `1px solid ${COLORS.borderGray}`,
          backgroundColor: COLORS.white,
          flexShrink: 0
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#333', margin: 0, textAlign: 'center' }}>
            Создание теста
          </h2>
          
          <div style={{ marginTop: '16px' }}>
            <input
              type="text"
              value={testTitle}
              onChange={(e) => setTestTitle(e.target.value)}
              placeholder="Название теста..."
              style={{
                width: '100%',
                padding: '14px 20px',
                borderRadius: '40px',
                border: `1.5px solid ${COLORS.borderGray}`,
                backgroundColor: COLORS.secondaryLight,
                fontSize: '14px',
                fontFamily: 'inherit',
                outline: 'none',
                transition: 'all 0.2s ease',
                boxSizing: 'border-box',
                textAlign: 'center',
                color: '#333',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = COLORS.primary; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = COLORS.borderGray; }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
            <button
              onClick={handleSaveTest}
              style={{
                padding: '8px 24px',
                backgroundColor: COLORS.primary,
                color: COLORS.white,
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondary; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.primary; }}
            >
              Сохранить тест
            </button>
          </div>
        </div>

        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '20px 24px',
        }}>
          {questions.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '60px 20px', 
              color: COLORS.textGray,
              border: `2px dashed ${COLORS.borderGray}`,
              borderRadius: '16px',
              backgroundColor: '#fafafa'
            }}>
              <p style={{ margin: 0, fontSize: '14px' }}>Нет добавленных вопросов</p>
              <p style={{ margin: '8px 0 0 0', fontSize: '12px' }}>Нажмите на вопрос слева, чтобы добавить его в тест</p>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}>
              {questions.map((question, index) => {
                const normalizedQuestion = normalizeQuestion(question);
                return (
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
                      flexShrink: 0
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '12px',
                    }}>
                      <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#333', margin: 0 }}>
                        Вопрос {index + 1}
                      </h3>
                      <button
                        onClick={() => handleRemoveFromTest(question.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '18px',
                          color: COLORS.textGray,
                          padding: '4px 8px',
                          borderRadius: '4px',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => { 
                          e.currentTarget.style.color = COLORS.danger;
                          e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                        }}
                        onMouseLeave={(e) => { 
                          e.currentTarget.style.color = COLORS.textGray;
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        ✕
                      </button>
                    </div>

                    <div style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: `1px solid ${COLORS.borderGray}`,
                      fontSize: '13px',
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box',
                      marginBottom: '8px',
                      backgroundColor: COLORS.white,
                    }}>
                      {normalizedQuestion.text}
                    </div>

                    <div style={{
                      fontSize: '11px',
                      color: COLORS.textGray,
                      marginBottom: '8px',
                    }}>
                      Тип: {normalizedQuestion.type === 'single' ? 'Одиночный выбор' : 
                            normalizedQuestion.type === 'multiple' ? 'Множественный выбор' : 
                            'Текстовый ответ'}
                    </div>

                    {normalizedQuestion.type === 'text' && normalizedQuestion.correctAnswer ? (
                      <div>
                        <div style={{
                          fontSize: '12px',
                          fontWeight: '500',
                          color: '#333',
                          marginBottom: '4px',
                        }}>
                          Правильный ответ:
                        </div>
                        <div style={{
                          padding: '8px 12px',
                          borderRadius: '6px',
                          border: `1px solid ${COLORS.correct}`,
                          backgroundColor: COLORS.correctBg,
                          fontSize: '13px',
                          fontFamily: 'inherit',
                          color: COLORS.correct,
                          fontWeight: '500',
                        }}>
                          {normalizedQuestion.correctAnswer as string}
                        </div>
                      </div>
                    ) : normalizedQuestion.options && normalizedQuestion.options.length > 0 && (
                      <>
                        <div style={{
                          fontSize: '12px',
                          fontWeight: '500',
                          color: '#333',
                          marginBottom: '4px',
                        }}>
                          Варианты ответов:
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {normalizedQuestion.options.map((option, optIndex) => {
                            const isCorrect = isAnswerCorrect(normalizedQuestion, option);
                            
                            return (
                              <div key={optIndex} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                <div style={{
                                  width: '16px',
                                  height: '16px',
                                  flexShrink: 0,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}>
                                  <input
                                    type="checkbox"
                                    checked={isCorrect}
                                    disabled
                                    style={{
                                      width: '16px',
                                      height: '16px',
                                      cursor: 'default',
                                      accentColor: COLORS.correct,
                                      opacity: 0.7,
                                    }}
                                  />
                                </div>
                                <div style={{
                                  flex: 1,
                                  padding: '4px 10px',
                                  borderRadius: '6px',
                                  border: `1px solid ${isCorrect ? COLORS.correct : COLORS.borderGray}`,
                                  backgroundColor: isCorrect ? COLORS.correctBg : COLORS.white,
                                  fontSize: '12px',
                                  fontFamily: 'inherit',
                                  wordBreak: 'break-word',
                                  fontWeight: isCorrect ? '500' : 'normal',
                                  color: isCorrect ? COLORS.correct : '#333',
                                }}>
                                  {option}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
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
            border: `2px solid ${notification.type === 'success' ? COLORS.success : COLORS.danger}`,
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
        `}
      </style>
    </div>
  );
};

export default CreateTestPage;