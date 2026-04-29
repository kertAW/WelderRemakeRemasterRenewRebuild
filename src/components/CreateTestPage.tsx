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
  correctAnswer?: string | string[] | number[];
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
    const existingTests = tests.map((t: any) => ({ ...t, createdAt: new Date(t.createdAt) }));
    existingTests.push(test);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existingTests));
  } catch (error) {
    console.error('Ошибка сохранения теста:', error);
  }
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
    options: [''],
    correctAnswer: undefined,
    points: 1,
  });
  const [isAddingQuestion, setIsAddingQuestion] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const normalizeQuestion = (rawQuestion: any): Question => {
    const normalized = { ...rawQuestion };
    
    if (normalized.type === 'text') {
      if (Array.isArray(normalized.correctAnswer)) {
        normalized.correctAnswer = normalized.correctAnswer[0] || '';
      }
      if (typeof normalized.correctAnswer !== 'string') {
        normalized.correctAnswer = String(normalized.correctAnswer || '');
      }
    } else if (normalized.options && normalized.options.length > 0) {
      if (typeof normalized.correctAnswer === 'string') {
        const idx = normalized.options.indexOf(normalized.correctAnswer);
        if (idx !== -1) {
          normalized.correctAnswer = [idx];
        } else {
          normalized.correctAnswer = [0];
        }
      } else if (!Array.isArray(normalized.correctAnswer)) {
        normalized.correctAnswer = [Number(normalized.correctAnswer) || 0];
      } else if (normalized.correctAnswer.length > 0 && typeof normalized.correctAnswer[0] === 'string') {
        normalized.correctAnswer = normalized.correctAnswer
          .map((ans: string) => normalized.options!.indexOf(ans))
          .filter((idx: number) => idx !== -1);
      }
    }
    
    if (!normalized.type) {
      if (normalized.options && normalized.options.length > 0) {
        const ca = normalized.correctAnswer;
        normalized.type = Array.isArray(ca) && ca.length > 1 ? 'multiple' : 'single';
      } else {
        normalized.type = 'text';
      }
    }
    
    if (normalized.points === undefined) normalized.points = 1;
    
    return normalized as Question;
  };

  const isAnswerCorrect = (question: Question, option: string): boolean => {
    const normalized = normalizeQuestion(question);
    const correctAnswer = normalized.correctAnswer;
    if (!correctAnswer) return false;
    if (Array.isArray(correctAnswer)) {
      const options = normalized.options || [];
      return correctAnswer.some(idx => options[idx] === option);
    }
    return correctAnswer === option;
  };

  const handleAddToTest = (question: Question) => {
    if (!selectedQuestionIds.has(question.id)) {
      setSelectedQuestionIds(prev => new Set([...prev, question.id]));
      setQuestions(prev => [...prev, normalizeQuestion(question)]);
      showNotification(`Вопрос добавлен в тест`, 'success');
    }
  };

  const handleRemoveFromTest = (questionId: string) => {
    setSelectedQuestionIds(prev => { const newSet = new Set(prev); newSet.delete(questionId); return newSet; });
    setQuestions(prev => prev.filter(q => q.id !== questionId));
    showNotification(`Вопрос удален из теста`, 'success');
  };

  const handleDeleteFromLibrary = (questionId: string) => {
    if (selectedQuestionIds.has(questionId)) {
      setSelectedQuestionIds(prev => { const newSet = new Set(prev); newSet.delete(questionId); return newSet; });
      setQuestions(prev => prev.filter(q => q.id !== questionId));
    }
    setAvailableQuestions(prev => prev.filter(q => q.id !== questionId));
    showNotification(`Вопрос удален из библиотеки`, 'success');
  };

  const handleSaveTest = () => {
    if (!testTitle.trim()) { showNotification('Введите название теста', 'error'); return; }
    if (questions.length === 0) { showNotification('Добавьте хотя бы один вопрос', 'error'); return; }
    const newTest: Test = {
      id: Date.now().toString(),
      title: testTitle,
      questions: questions.map(q => normalizeQuestion(q)),
      createdAt: new Date()
    };
    saveTestToStorage(newTest);
    localStorage.setItem('just_saved_test', JSON.stringify(newTest));
    showNotification(`Тест "${testTitle}" успешно создан! Вопросов: ${questions.length}`, 'success');
    setTestTitle('');
    setQuestions([]);
    setSelectedQuestionIds(new Set());
  };

  const handleAddQuestion = () => {
    setIsAddingQuestion(true);
    setNewQuestion({ id: `new_${Date.now()}`, text: '', type: 'single', options: [''], correctAnswer: undefined, points: 1 });
  };

  const updateNewQuestion = (field: string, value: any) => {
    setNewQuestion(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'type' && value === 'text') { updated.options = undefined; updated.correctAnswer = ''; }
      if (field === 'type' && value !== 'text' && !updated.options) { updated.options = ['']; updated.correctAnswer = undefined; }
      return updated;
    });
  };

  const addNewOption = () => {
    setNewQuestion(prev => ({ ...prev, options: [...(prev.options || []), ''] }));
  };

  const removeNewOption = (index: number) => {
    setNewQuestion(prev => {
      if (!prev.options || prev.options.length <= 1) return prev;
      const removedOption = prev.options[index];
      const newOptions = prev.options.filter((_, i) => i !== index);
      let newCorrectAnswer: any = prev.correctAnswer;
      if (newCorrectAnswer) {
        if (Array.isArray(newCorrectAnswer)) {
          newCorrectAnswer = newCorrectAnswer.filter(o => o !== removedOption);
          if (newCorrectAnswer.length === 0) newCorrectAnswer = undefined;
        } else if (newCorrectAnswer === removedOption) {
          newCorrectAnswer = undefined;
        }
      }
      return { ...prev, options: newOptions, correctAnswer: newCorrectAnswer };
    });
  };

  const updateNewQuestionOption = (optionIndex: number, value: string) => {
    setNewQuestion(prev => {
      if (!prev.options) return prev;
      const oldOption = prev.options[optionIndex];
      const newOptions = [...prev.options];
      newOptions[optionIndex] = value;
      let newCorrectAnswer: any = prev.correctAnswer;
      if (newCorrectAnswer) {
        if (Array.isArray(newCorrectAnswer)) {
          newCorrectAnswer = newCorrectAnswer.map((opt: string) => opt === oldOption ? value : opt);
        } else if (newCorrectAnswer === oldOption) {
          newCorrectAnswer = value;
        }
      }
      return { ...prev, options: newOptions, correctAnswer: newCorrectAnswer };
    });
  };

  const handleNewCorrectToggle = (optionIndex: number, isRadio: boolean) => {
    setNewQuestion(prev => {
      if (!prev.options) return prev;
      const option = prev.options[optionIndex];
      if (!option || option.trim() === '') return prev;
      if (isRadio) {
        return { ...prev, correctAnswer: prev.correctAnswer === option ? undefined : option };
      } else {
        let currentCorrect = prev.correctAnswer;
        let newCorrectAnswer: string[];
        if (Array.isArray(currentCorrect)) {
          newCorrectAnswer = currentCorrect.includes(option) ? currentCorrect.filter(o => o !== option) : [...currentCorrect, option];
          if (newCorrectAnswer.length === 0) newCorrectAnswer = undefined as any;
        } else {
          newCorrectAnswer = [option];
        }
        return { ...prev, correctAnswer: newCorrectAnswer };
      }
    });
  };

  const handleSaveNewQuestion = () => {
    if (!newQuestion.text.trim()) { showNotification('Введите текст вопроса', 'error'); return; }
    if (newQuestion.type === 'text') {
      if (!newQuestion.correctAnswer || (typeof newQuestion.correctAnswer === 'string' && !newQuestion.correctAnswer.trim())) {
        showNotification('Введите правильный ответ', 'error'); return;
      }
    } else {
      const filledOptions = (newQuestion.options || []).filter(o => o.trim());
      if (filledOptions.length < 2) { showNotification('Добавьте минимум 2 варианта ответа', 'error'); return; }
      if (newQuestion.type === 'single' && (!newQuestion.correctAnswer || typeof newQuestion.correctAnswer !== 'string')) {
        showNotification('Выберите правильный ответ', 'error'); return;
      }
      if (newQuestion.type === 'multiple' && (!newQuestion.correctAnswer || !Array.isArray(newQuestion.correctAnswer) || newQuestion.correctAnswer.length === 0)) {
        showNotification('Выберите хотя бы один правильный ответ', 'error'); return;
      }
    }
    
    let questionToSave: any = { ...newQuestion };
    
    if (newQuestion.type === 'single' && newQuestion.options && typeof newQuestion.correctAnswer === 'string') {
      const idx = newQuestion.options.indexOf(newQuestion.correctAnswer);
      questionToSave.correctAnswer = idx !== -1 ? [idx] : [0];
    } else if (newQuestion.type === 'multiple' && newQuestion.options && Array.isArray(newQuestion.correctAnswer)) {
      questionToSave.correctAnswer = newQuestion.correctAnswer
        .map((ans: string) => newQuestion.options!.indexOf(ans))
        .filter((idx: number) => idx !== -1);
    }
    
    const questionToStore = normalizeQuestion(questionToSave);
    setAvailableQuestions(prev => [...prev, questionToStore]);
    setIsAddingQuestion(false);
    showNotification('Вопрос добавлен в библиотеку', 'success');
  };

  const handleCancelAddQuestion = () => setIsAddingQuestion(false);

  const startEditing = (questionId: string) => {
    const question = availableQuestions.find(q => q.id === questionId);
    if (question) {
      setEditingQuestionId(questionId);
      setEditingQuestion({ ...question, options: question.options ? [...question.options] : undefined });
    }
  };

  const stopEditing = () => { setEditingQuestionId(null); setEditingQuestion(null); };

  const saveEditing = () => {
    if (!editingQuestion || !editingQuestionId) return;
    if (!editingQuestion.text.trim()) { showNotification('Введите текст вопроса', 'error'); return; }
    if (editingQuestion.type !== 'text') {
      const filledOptions = (editingQuestion.options || []).filter(o => o.trim());
      if (filledOptions.length < 2) { showNotification('Добавьте минимум 2 варианта ответа', 'error'); return; }
    }
    
    let questionToSave: any = { ...editingQuestion };
    
    if (editingQuestion.type === 'single' && editingQuestion.options && typeof editingQuestion.correctAnswer === 'string') {
      const idx = editingQuestion.options.indexOf(editingQuestion.correctAnswer);
      questionToSave.correctAnswer = idx !== -1 ? [idx] : [0];
    } else if (editingQuestion.type === 'multiple' && editingQuestion.options && Array.isArray(editingQuestion.correctAnswer)) {
      if (editingQuestion.correctAnswer.length > 0 && typeof editingQuestion.correctAnswer[0] === 'string') {
        questionToSave.correctAnswer = editingQuestion.correctAnswer
          .map((ans: string) => editingQuestion.options!.indexOf(ans))
          .filter((idx: number) => idx !== -1);
      }
    }
    
    const normalized = normalizeQuestion(questionToSave);
    setAvailableQuestions(prev => prev.map(q => q.id === editingQuestionId ? normalized : q));
    setQuestions(prev => prev.map(q => q.id === editingQuestionId ? normalized : q));
    stopEditing();
    showNotification('Вопрос обновлен', 'success');
  };

  const addEditingOption = () => {
    if (!editingQuestion) return;
    setEditingQuestion({ ...editingQuestion, options: [...(editingQuestion.options || []), ''] });
  };

  const removeEditingOption = (index: number) => {
    if (!editingQuestion || !editingQuestion.options || editingQuestion.options.length <= 1) return;
    const removedOption = editingQuestion.options[index];
    const newOptions = editingQuestion.options.filter((_, i) => i !== index);
    let newCorrectAnswer: any = editingQuestion.correctAnswer;
    if (newCorrectAnswer) {
      if (Array.isArray(newCorrectAnswer)) {
        newCorrectAnswer = newCorrectAnswer.filter((o: string) => o !== removedOption);
        if (newCorrectAnswer.length === 0) newCorrectAnswer = undefined;
      } else if (newCorrectAnswer === removedOption) {
        newCorrectAnswer = undefined;
      }
    }
    setEditingQuestion({ ...editingQuestion, options: newOptions, correctAnswer: newCorrectAnswer });
  };

  const updateEditingOption = (index: number, value: string) => {
    if (!editingQuestion || !editingQuestion.options) return;
    const oldOption = editingQuestion.options[index];
    const newOptions = [...editingQuestion.options];
    newOptions[index] = value;
    let newCorrectAnswer: any = editingQuestion.correctAnswer;
    if (newCorrectAnswer) {
      if (Array.isArray(newCorrectAnswer)) {
        newCorrectAnswer = newCorrectAnswer.map((opt: string) => opt === oldOption ? value : opt);
      } else if (newCorrectAnswer === oldOption) {
        newCorrectAnswer = value;
      }
    }
    setEditingQuestion({ ...editingQuestion, options: newOptions, correctAnswer: newCorrectAnswer });
  };

  const handleEditingCorrectToggle = (optionIndex: number) => {
    if (!editingQuestion || !editingQuestion.options) return;
    const option = editingQuestion.options[optionIndex];
    if (!option || option.trim() === '') return;
    if (editingQuestion.type === 'single') {
      setEditingQuestion({ ...editingQuestion, correctAnswer: editingQuestion.correctAnswer === option ? undefined : option });
    } else {
      let currentCorrect = editingQuestion.correctAnswer;
      let newCorrectAnswer: string[];
      if (Array.isArray(currentCorrect)) {
        newCorrectAnswer = currentCorrect.includes(option) ? currentCorrect.filter((o: string) => o !== option) : [...currentCorrect, option];
        if (newCorrectAnswer.length === 0) newCorrectAnswer = undefined as any;
      } else {
        newCorrectAnswer = [option];
      }
      setEditingQuestion({ ...editingQuestion, correctAnswer: newCorrectAnswer });
    }
  };

  const filteredQuestions = availableQuestions.filter(q => q.text.toLowerCase().includes(searchQuery.toLowerCase()));
  const availableNotSelected = filteredQuestions.filter(q => !selectedQuestionIds.has(q.id));

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', fontFamily: 'sans-serif', backgroundColor: '#f5f5f5', padding: '20px', gap: '20px', overflow: 'hidden', boxSizing: 'border-box', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
      <div style={{ width: '500px', minWidth: '500px', backgroundColor: COLORS.white, borderRadius: '16px', boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>
        <div style={{ padding: '20px', borderBottom: `1px solid ${COLORS.borderGray}`, display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: COLORS.primary, padding: '4px 8px' }}>←</button>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#333', margin: 0, textAlign: 'center', flex: 1 }}>Доступные вопросы</h2>
          <div style={{ width: '32px' }} />
        </div>
        
        <div style={{ padding: '20px', borderBottom: `1px solid ${COLORS.borderGray}`, flexShrink: 0 }}>
          <button onClick={handleAddQuestion} disabled={isAddingQuestion}
            style={{ padding: '10px 20px', backgroundColor: isAddingQuestion ? COLORS.borderGray : COLORS.primary, color: COLORS.white, border: 'none', borderRadius: '8px', cursor: isAddingQuestion ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '500', width: '100%', opacity: isAddingQuestion ? 0.7 : 1 }}>
            + Добавить вопрос
          </button>
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Поиск вопросов..."
            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: `1.5px solid ${COLORS.borderGray}`, fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', marginTop: '16px' }} />
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '20px', display: 'flex', flexDirection: 'column' }}>
          {availableQuestions.length === 0 && !isAddingQuestion ? (
            <div style={{ textAlign: 'center', padding: '40px', color: COLORS.textGray }}>Нет доступных вопросов<br /><span style={{ fontSize: '12px' }}>Нажмите "Добавить вопрос" чтобы создать</span></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minHeight: 0 }}>
              {availableNotSelected.map((question, index) => {
                const isEditing = editingQuestionId === question.id;
                return (
                  <div key={question.id} onClick={() => !isEditing && handleAddToTest(question)}
                    style={{ backgroundColor: COLORS.white, borderRadius: '12px', border: `1px solid ${COLORS.borderGray}`, padding: '10px 14px', display: 'flex', flexDirection: 'column', cursor: isEditing ? 'default' : 'pointer', flexShrink: 0, maxHeight: isEditing ? 'none' : '80px', overflow: 'hidden' }}
                    onMouseEnter={(e) => { if (!isEditing) { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; e.currentTarget.style.borderColor = COLORS.primary; } }}
                    onMouseLeave={(e) => { if (!isEditing) { e.currentTarget.style.backgroundColor = COLORS.white; e.currentTarget.style.borderColor = COLORS.borderGray; } }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#333', margin: 0 }}>Вопрос {index + 1}</h3>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {!isEditing ? (
                          <>
                            <button onClick={(e) => { e.stopPropagation(); startEditing(question.id); }}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.primary, padding: '4px', borderRadius: '4px' }}>
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/><path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/></svg>
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); handleDeleteFromLibrary(question.id); }}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.danger, padding: '4px', borderRadius: '4px' }}>
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>
                            </button>
                          </>
                        ) : (
                          <button onClick={(e) => { e.stopPropagation(); saveEditing(); }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.success, padding: '4px', borderRadius: '4px', fontSize: '16px' }}>✓</button>
                        )}
                      </div>
                    </div>

                    {isEditing && editingQuestion ? (
                      <div onClick={(e) => e.stopPropagation()}>
                        <textarea value={editingQuestion.text} onChange={(e) => setEditingQuestion({ ...editingQuestion, text: e.target.value })}
                          placeholder="Текст вопроса..."
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: `1.5px solid ${COLORS.primary}`, fontSize: '12px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', marginBottom: '12px', resize: 'vertical', minHeight: '60px' }} />
                        
                        {editingQuestion.type !== 'text' && editingQuestion.options && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#666' }}>Варианты ответов:</div>
                            {editingQuestion.options.map((option, optIndex) => {
                              const isCorrect = editingQuestion.type === 'single' ? editingQuestion.correctAnswer === option : Array.isArray(editingQuestion.correctAnswer) && editingQuestion.correctAnswer.includes(option);
                              return (
                                <div key={optIndex} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                  {editingQuestion.type === 'single' ? (
                                    <input type="radio" name={`edit_${editingQuestion.id}`} checked={editingQuestion.correctAnswer === option} onChange={() => handleEditingCorrectToggle(optIndex)}
                                      style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: COLORS.primary, flexShrink: 0 }} />
                                  ) : (
                                    <input type="checkbox" checked={Array.isArray(editingQuestion.correctAnswer) && editingQuestion.correctAnswer.includes(option)} onChange={() => handleEditingCorrectToggle(optIndex)}
                                      style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: COLORS.primary, flexShrink: 0 }} />
                                  )}
                                  <input type="text" value={option} onChange={(e) => updateEditingOption(optIndex, e.target.value)} placeholder={`Вариант ${optIndex + 1}`}
                                    style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: `1.5px solid ${isCorrect ? COLORS.primary : COLORS.borderGray}`, fontSize: '13px', fontFamily: 'inherit', outline: 'none', backgroundColor: isCorrect ? COLORS.backgroundLight : COLORS.white }} />
                                  {editingQuestion.options!.length > 1 && (
                                    <button onClick={() => removeEditingOption(optIndex)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.danger, fontSize: '16px', padding: '0 4px' }}>×</button>
                                  )}
                                </div>
                              );
                            })}
                            <button onClick={addEditingOption}
                              style={{ padding: '6px 12px', backgroundColor: COLORS.white, color: COLORS.primary, border: `1px dashed ${COLORS.primary}`, borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '500', marginTop: '4px' }}>
                              + Добавить вариант
                            </button>
                          </div>
                        )}
                        
                        {editingQuestion.type === 'text' && (
                          <div style={{ marginBottom: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#666', marginBottom: '8px' }}>Правильный ответ:</div>
                            <input type="text" value={typeof editingQuestion.correctAnswer === 'string' ? editingQuestion.correctAnswer : ''}
                              onChange={(e) => setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })}
                              placeholder="Введите правильный ответ..."
                              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: `1.5px solid ${COLORS.primary}`, fontSize: '13px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', backgroundColor: COLORS.backgroundLight }} />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{ width: '100%', padding: '4px 10px', borderRadius: '6px', border: `1px solid ${COLORS.borderGray}`, fontSize: '12px', fontFamily: 'inherit', backgroundColor: COLORS.white, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {question.text}
                      </div>
                    )}
                  </div>
                );
              })}

              {availableNotSelected.length === 0 && !isAddingQuestion && availableQuestions.length > 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: COLORS.textGray }}>{searchQuery ? 'Вопросы не найдены' : 'Все вопросы добавлены в тест'}</div>
              )}

              {isAddingQuestion && (
                <div style={{ backgroundColor: COLORS.backgroundLight, borderRadius: '12px', border: `2px solid ${COLORS.primary}`, padding: '16px', flexShrink: 0 }}>
                  <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#333', margin: '0 0 12px 0' }}>Новый вопрос</h3>
                  <textarea value={newQuestion.text} onChange={(e) => updateNewQuestion('text', e.target.value)} placeholder="Текст вопроса..."
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: `1.5px solid ${COLORS.borderGray}`, fontSize: '13px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', marginBottom: '12px', resize: 'vertical', minHeight: '60px', backgroundColor: COLORS.white }} autoFocus />
                  <select value={newQuestion.type} onChange={(e) => updateNewQuestion('type', e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1.5px solid ${COLORS.borderGray}`, fontSize: '13px', fontFamily: 'inherit', outline: 'none', marginBottom: '12px', cursor: 'pointer', backgroundColor: COLORS.white }}>
                    <option value="single">Одиночный выбор</option>
                    <option value="multiple">Множественный выбор</option>
                    <option value="text">Текстовый ответ</option>
                  </select>

                  {newQuestion.type === 'text' ? (
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '12px', fontWeight: '500', color: '#666', marginBottom: '8px' }}>Правильный ответ:</div>
                      <input type="text" value={typeof newQuestion.correctAnswer === 'string' ? newQuestion.correctAnswer : ''}
                        onChange={(e) => updateNewQuestion('correctAnswer', e.target.value)} placeholder="Введите правильный ответ..."
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: `1.5px solid ${COLORS.primary}`, fontSize: '13px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', backgroundColor: COLORS.backgroundLight }} />
                    </div>
                  ) : newQuestion.options && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                      <div style={{ fontSize: '12px', fontWeight: '500', color: '#666' }}>Варианты ответов:</div>
                      {newQuestion.options.map((option, optIndex) => {
                        const isCorrect = newQuestion.type === 'single' ? newQuestion.correctAnswer === option : Array.isArray(newQuestion.correctAnswer) && newQuestion.correctAnswer.includes(option);
                        return (
                          <div key={optIndex} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            {newQuestion.type === 'single' ? (
                              <input type="radio" name="new_correct" checked={newQuestion.correctAnswer === option} onChange={() => handleNewCorrectToggle(optIndex, true)}
                                style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: COLORS.primary, flexShrink: 0 }} />
                            ) : (
                              <input type="checkbox" checked={Array.isArray(newQuestion.correctAnswer) && newQuestion.correctAnswer.includes(option)} onChange={() => handleNewCorrectToggle(optIndex, false)}
                                style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: COLORS.primary, flexShrink: 0 }} />
                            )}
                            <input type="text" value={option} onChange={(e) => updateNewQuestionOption(optIndex, e.target.value)} placeholder={`Вариант ${optIndex + 1}`}
                              style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: `1.5px solid ${isCorrect ? COLORS.primary : COLORS.borderGray}`, fontSize: '13px', fontFamily: 'inherit', outline: 'none', backgroundColor: isCorrect ? COLORS.backgroundLight : COLORS.white }} />
                            {newQuestion.options!.length > 1 && (
                              <button onClick={() => removeNewOption(optIndex)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.danger, fontSize: '16px', padding: '0 4px' }}>×</button>
                            )}
                          </div>
                        );
                      })}
                      <button onClick={addNewOption}
                        style={{ padding: '6px 12px', backgroundColor: COLORS.white, color: COLORS.primary, border: `1px dashed ${COLORS.primary}`, borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '500', marginTop: '4px' }}>
                        + Добавить вариант
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={handleCancelAddQuestion} style={{ flex: 1, padding: '8px', backgroundColor: 'transparent', color: COLORS.textGray, border: `1.5px solid ${COLORS.borderGray}`, borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>Отмена</button>
                    <button onClick={handleSaveNewQuestion} style={{ flex: 2, padding: '8px', backgroundColor: COLORS.primary, color: COLORS.white, border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>Сохранить</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {availableQuestions.length > 0 && (
          <div style={{ padding: '12px 16px', borderTop: `1px solid ${COLORS.borderGray}`, backgroundColor: '#fafafa', fontSize: '12px', color: COLORS.textGray, textAlign: 'center', flexShrink: 0 }}>
            Всего в библиотеке: {availableQuestions.length} вопросов
          </div>
        )}
      </div>

      <div style={{ flex: 1, backgroundColor: COLORS.white, borderRadius: '16px', boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ padding: '20px', borderBottom: `1px solid ${COLORS.borderGray}`, backgroundColor: COLORS.white, flexShrink: 0 }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#333', margin: 0, textAlign: 'center' }}>Создание теста</h2>
          <div style={{ marginTop: '16px' }}>
            <input type="text" value={testTitle} onChange={(e) => setTestTitle(e.target.value)} placeholder="Название теста..."
              style={{ width: '100%', padding: '14px 20px', borderRadius: '40px', border: `1.5px solid ${COLORS.borderGray}`, backgroundColor: COLORS.secondaryLight, fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', textAlign: 'center', color: '#333' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
            <button onClick={handleSaveTest}
              style={{ padding: '8px 24px', backgroundColor: COLORS.primary, color: COLORS.white, border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
              Сохранить тест
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '20px 24px' }}>
          {questions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: COLORS.textGray, border: `2px dashed ${COLORS.borderGray}`, borderRadius: '16px', backgroundColor: '#fafafa' }}>
              <p style={{ margin: 0, fontSize: '14px' }}>Нет добавленных вопросов</p>
              <p style={{ margin: '8px 0 0 0', fontSize: '12px' }}>Нажмите на вопрос слева, чтобы добавить его в тест</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {questions.map((question, index) => {
                const normalizedQuestion = normalizeQuestion(question);
                return (
                  <div key={question.id} style={{ backgroundColor: COLORS.white, borderRadius: '12px', border: `1px solid ${COLORS.borderGray}`, padding: '14px', flexShrink: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#333', margin: 0 }}>Вопрос {index + 1}</h3>
                      <button onClick={() => handleRemoveFromTest(question.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: COLORS.textGray, padding: '4px 8px', borderRadius: '4px' }}>✕</button>
                    </div>
                    <div style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: `1px solid ${COLORS.borderGray}`, fontSize: '13px', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: '8px', backgroundColor: COLORS.white }}>{normalizedQuestion.text}</div>
                    <div style={{ fontSize: '11px', color: COLORS.textGray, marginBottom: '8px' }}>
                      Тип: {normalizedQuestion.type === 'single' ? 'Одиночный выбор' : normalizedQuestion.type === 'multiple' ? 'Множественный выбор' : 'Текстовый ответ'}
                    </div>
                    {normalizedQuestion.type === 'text' && normalizedQuestion.correctAnswer ? (
                      <div>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#333', marginBottom: '4px' }}>Правильный ответ:</div>
                        <div style={{ padding: '8px 12px', borderRadius: '6px', border: `1px solid ${COLORS.correct}`, backgroundColor: COLORS.correctBg, fontSize: '13px', fontFamily: 'inherit', color: COLORS.correct }}>
                          {typeof normalizedQuestion.correctAnswer === 'string' ? normalizedQuestion.correctAnswer : Array.isArray(normalizedQuestion.correctAnswer) ? normalizedQuestion.correctAnswer.join(', ') : ''}
                        </div>
                      </div>
                    ) : normalizedQuestion.options && normalizedQuestion.options.length > 0 && (
                      <>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#333', marginBottom: '4px' }}>Варианты ответов:</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {normalizedQuestion.options.map((option, optIndex) => {
                            const isCorrect = Array.isArray(normalizedQuestion.correctAnswer) && normalizedQuestion.correctAnswer.includes(optIndex);
                            return (
                              <div key={optIndex} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                {normalizedQuestion.type === 'single' ? (
                                  <input type="radio" checked={isCorrect} readOnly style={{ width: '16px', height: '16px', accentColor: COLORS.correct, flexShrink: 0 }} />
                                ) : (
                                  <input type="checkbox" checked={isCorrect} readOnly style={{ width: '16px', height: '16px', accentColor: COLORS.correct, flexShrink: 0 }} />
                                )}
                                <div style={{ flex: 1, padding: '4px 10px', borderRadius: '6px', border: `1px solid ${isCorrect ? COLORS.correct : COLORS.borderGray}`, backgroundColor: isCorrect ? COLORS.correctBg : COLORS.white, fontSize: '12px', fontFamily: 'inherit', color: isCorrect ? COLORS.correct : '#333' }}>{option}</div>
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
        <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 10000, padding: '16px 24px', borderRadius: '8px', backgroundColor: '#fff', border: `2px solid ${notification.type === 'success' ? COLORS.success : COLORS.danger}`, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '16px', fontWeight: 500, color: '#333', maxWidth: '300px', fontFamily: 'sans-serif' }}>
          {notification.message}
        </div>
      )}
    </div>
  );
};

export default CreateTestPage;