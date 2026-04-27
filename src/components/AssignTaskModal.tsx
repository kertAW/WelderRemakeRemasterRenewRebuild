import React, { useState, useRef, useEffect } from 'react';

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

interface Student {
  id: number;
  name: string;
  groupNumber: string;
  login?: string;
  password?: string;
}

interface AssignTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AssignmentData) => void;
  studentsList: Student[];
}

export interface AssignmentData {
  weldType: string;
  weldMode: string;
  workpiece: string;
  weldBeyondLimit?: boolean;
  selectedParams: {
    horizontalAngle: boolean;
    verticalAngle: boolean;
    arcLength: boolean;
    speed: boolean;
  };
  horizontalAngleMin?: number;
  horizontalAngleMax?: number;
  verticalAngleMin?: number;
  verticalAngleMax?: number;
  arcLengthMin?: number;
  arcLengthMax?: number;
  speedMin?: number;
  speedMax?: number;
  selectedStudents: Student[];
}

const DualRangeSlider: React.FC<{
  label: string;
  minValue: number;
  maxValue: number;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
  overallMin: number;
  overallMax: number;
  step?: number;
  disabled?: boolean;
}> = ({ label, minValue, maxValue, onMinChange, onMaxChange, overallMin, overallMax, step = 1, disabled = false }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<'min' | 'max' | null>(null);

  // Функция для расчета процента с учетом отступов (левый и правый отступы по 8px)
  const getPercent = (value: number) => {
    return ((value - overallMin) / (overallMax - overallMin)) * 100;
  };

  const minPercent = getPercent(minValue);
  const maxPercent = getPercent(maxValue);

  const handleMouseDown = (handle: 'min' | 'max') => (e: React.MouseEvent) => {
    if (disabled) return;
    e.preventDefault();
    setDragging(handle);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!dragging || !trackRef.current || disabled) return;

    const rect = trackRef.current.getBoundingClientRect();
    // Вычисляем позицию относительно трека (без учета отступов)
    let x = e.clientX - rect.left;
    // Ограничиваем x границами трека
    x = Math.max(0, Math.min(x, rect.width));
    // Процент от 0 до 1
    const percent = x / rect.width;
    let rawValue = overallMin + percent * (overallMax - overallMin);
    let steppedValue = Math.round(rawValue / step) * step;
    let finalValue = Math.min(overallMax, Math.max(overallMin, steppedValue));

    if (dragging === 'min') {
      if (finalValue < maxValue) {
        onMinChange(finalValue);
      }
    } else if (dragging === 'max') {
      if (finalValue > minValue) {
        onMaxChange(finalValue);
      }
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragging, minValue, maxValue, disabled]);

  const handleTouchStart = (handle: 'min' | 'max') => (e: React.TouchEvent) => {
    if (disabled) return;
    e.preventDefault();
    setDragging(handle);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!dragging || !trackRef.current || !e.touches[0] || disabled) return;

    const rect = trackRef.current.getBoundingClientRect();
    let x = e.touches[0].clientX - rect.left;
    x = Math.max(0, Math.min(x, rect.width));
    const percent = x / rect.width;
    let rawValue = overallMin + percent * (overallMax - overallMin);
    let steppedValue = Math.round(rawValue / step) * step;
    let finalValue = Math.min(overallMax, Math.max(overallMin, steppedValue));

    if (dragging === 'min') {
      if (finalValue < maxValue) {
        onMinChange(finalValue);
      }
    } else if (dragging === 'max') {
      if (finalValue > minValue) {
        onMaxChange(finalValue);
      }
    }
  };

  const handleTouchEnd = () => {
    setDragging(null);
  };

  useEffect(() => {
    if (dragging) {
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd);
      return () => {
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleTouchEnd);
      };
    }
  }, [dragging, minValue, maxValue, disabled]);

  // Обработчик клика по треку
  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.target === trackRef.current) {
      const rect = trackRef.current.getBoundingClientRect();
      let x = e.clientX - rect.left;
      x = Math.max(0, Math.min(x, rect.width));
      const percent = x / rect.width;
      let rawValue = overallMin + percent * (overallMax - overallMin);
      let steppedValue = Math.round(rawValue / step) * step;
      let finalValue = Math.min(overallMax, Math.max(overallMin, steppedValue));
      
      const distToMin = Math.abs(finalValue - minValue);
      const distToMax = Math.abs(finalValue - maxValue);
      
      if (distToMin <= distToMax) {
        if (finalValue < maxValue) {
          onMinChange(finalValue);
        }
      } else {
        if (finalValue > minValue) {
          onMaxChange(finalValue);
        }
      }
    }
  };

  return (
    <div style={{ 
      marginBottom: '24px',
      opacity: disabled ? 0.5 : 1,
      transition: 'opacity 0.2s ease'
    }}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '20px',
      }}>
        <div style={{ 
          minWidth: '200px',
          color: disabled ? '#999' : '#666', 
          fontSize: '14px', 
          fontWeight: '500',
          flexShrink: 0
        }}>
          {label}
        </div>
        
        <div style={{ flex: 1 }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '8px',
            padding: '0 8px'
          }}>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              gap: '2px'
            }}>
              <span style={{ fontSize: '11px', color: '#999', fontWeight: '500' }}>Мин</span>
              <span style={{ 
                fontSize: '14px', 
                fontWeight: '700', 
                color: disabled ? '#999' : COLORS.primary,
                background: disabled ? '#f0f0f0' : COLORS.backgroundLight,
                padding: '2px 8px',
                borderRadius: '6px',
                minWidth: '40px',
                textAlign: 'center'
              }}>
                {minValue}
              </span>
            </div>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              gap: '2px'
            }}>
              <span style={{ fontSize: '11px', color: '#999', fontWeight: '500' }}>Макс</span>
              <span style={{ 
                fontSize: '14px', 
                fontWeight: '700', 
                color: disabled ? '#999' : COLORS.primary,
                background: disabled ? '#f0f0f0' : COLORS.backgroundLight,
                padding: '2px 8px',
                borderRadius: '6px',
                minWidth: '40px',
                textAlign: 'center'
              }}>
                {maxValue}
              </span>
            </div>
          </div>

          <div
            ref={trackRef}
            style={{
              position: 'relative',
              height: '32px',
              cursor: disabled ? 'not-allowed' : 'pointer',
            }}
            onMouseDown={handleTrackClick}
          >
            {/* Фоновый трек */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '0',
              right: '0',
              height: '6px',
              backgroundColor: disabled ? '#e8e8e8' : '#e0e0e0',
              borderRadius: '3px',
              transform: 'translateY(-50%)',
            }} />
            
            {/* Выделенный участок между ползунками */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: `${minPercent}%`,
              width: `${maxPercent - minPercent}%`,
              height: '6px',
              backgroundColor: disabled ? '#ccc' : COLORS.primary,
              borderRadius: '3px',
              transform: 'translateY(-50%)',
              transition: dragging ? 'none' : 'left 0.1s ease, width 0.1s ease',
            }} />
            
            {/* Левый ползунок (мин) */}
            <div
              onMouseDown={handleMouseDown('min')}
              onTouchStart={handleTouchStart('min')}
              style={{
                position: 'absolute',
                top: '50%',
                left: `${minPercent}%`,
                transform: 'translate(-50%, -50%)',
                width: '24px',
                height: '24px',
                backgroundColor: disabled ? '#e0e0e0' : (dragging === 'min' ? COLORS.primaryHover : COLORS.white),
                border: `3px solid ${disabled ? '#ccc' : COLORS.primary}`,
                borderRadius: '50%',
                cursor: disabled ? 'not-allowed' : 'grab',
                boxShadow: disabled ? 'none' : '0 2px 6px rgba(0,0,0,0.15)',
                transition: dragging ? 'none' : 'left 0.1s ease, transform 0.1s ease, box-shadow 0.1s ease',
                zIndex: dragging === 'min' ? 3 : 2,
              }}
              onMouseEnter={(e) => {
                if (!dragging && !disabled) {
                  e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.15)';
                  e.currentTarget.style.boxShadow = '0 3px 8px rgba(0,0,0,0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (!dragging && !disabled) {
                  e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.15)';
                }
              }}
            />
            
            {/* Правый ползунок (макс) */}
            <div
              onMouseDown={handleMouseDown('max')}
              onTouchStart={handleTouchStart('max')}
              style={{
                position: 'absolute',
                top: '50%',
                left: `${maxPercent}%`,
                transform: 'translate(-50%, -50%)',
                width: '24px',
                height: '24px',
                backgroundColor: disabled ? '#e0e0e0' : (dragging === 'max' ? COLORS.primaryHover : COLORS.white),
                border: `3px solid ${disabled ? '#ccc' : COLORS.primary}`,
                borderRadius: '50%',
                cursor: disabled ? 'not-allowed' : 'grab',
                boxShadow: disabled ? 'none' : '0 2px 6px rgba(0,0,0,0.15)',
                transition: dragging ? 'none' : 'left 0.1s ease, transform 0.1s ease, box-shadow 0.1s ease',
                zIndex: dragging === 'max' ? 3 : 2,
              }}
              onMouseEnter={(e) => {
                if (!dragging && !disabled) {
                  e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.15)';
                  e.currentTarget.style.boxShadow = '0 3px 8px rgba(0,0,0,0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (!dragging && !disabled) {
                  e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.15)';
                }
              }}
            />
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginTop: '4px',
            padding: '0 8px'
          }}>
            <span style={{ fontSize: '10px', color: disabled ? '#bbb' : '#999' }}>{overallMin}</span>
            <span style={{ fontSize: '10px', color: disabled ? '#bbb' : '#999' }}>{overallMax}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const AssignTaskModal: React.FC<AssignTaskModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  studentsList = []
}) => {
  const [selectedWeldType, setSelectedWeldType] = useState<string>('');
  const [selectedWeldMode, setSelectedWeldMode] = useState<string>('');
  const [selectedWorkpiece, setSelectedWorkpiece] = useState<string>('');
  
  const [weldBeyondLimit, setWeldBeyondLimit] = useState<boolean>(false);
  
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  const [selectedParams, setSelectedParams] = useState({
    horizontalAngle: false,
    verticalAngle: false,
    arcLength: false,
    speed: false,
  });
  
  const [horizontalAngleMin, setHorizontalAngleMin] = useState<number>(0);
  const [horizontalAngleMax, setHorizontalAngleMax] = useState<number>(100);
  
  const [verticalAngleMin, setVerticalAngleMin] = useState<number>(0);
  const [verticalAngleMax, setVerticalAngleMax] = useState<number>(100);
  
  const [arcLengthMin, setArcLengthMin] = useState<number>(0);
  const [arcLengthMax, setArcLengthMax] = useState<number>(5);
  
  const [speedMin, setSpeedMin] = useState<number>(0);
  const [speedMax, setSpeedMax] = useState<number>(20);

  const normalizeString = (str: string) => str.toLowerCase().trim();
  
  const getSuggestions = () => {
    if (!searchQuery.trim()) return [];
    const normalizedQuery = normalizeString(searchQuery);
    const suggestionsSet = new Set<string>();
    
    const selectedIds = new Set(selectedStudents.map(s => s.id));
    const availableStudents = studentsList.filter(s => !selectedIds.has(s.id));
    
    availableStudents.forEach(student => {
      const name = student.name;
      const group = student.groupNumber;
      
      if (normalizeString(name).includes(normalizedQuery) && !suggestionsSet.has(name)) {
        suggestionsSet.add(name);
      }
      if (normalizeString(group).includes(normalizedQuery) && !suggestionsSet.has(group)) {
        suggestionsSet.add(group);
      }
    });
    
    return Array.from(suggestionsSet).slice(0, 5);
  };

  const getStudentsBySuggestion = (suggestion: string) => {
    const normalizedSuggestion = normalizeString(suggestion);
    const selectedIds = new Set(selectedStudents.map(s => s.id));
    
    return studentsList.filter(student => 
      !selectedIds.has(student.id) && (
        normalizeString(student.name).includes(normalizedSuggestion) ||
        normalizeString(student.groupNumber).includes(normalizedSuggestion)
      )
    );
  };

  const handleRemoveStudent = (studentId: number) => {
    setSelectedStudents(prev => prev.filter(s => s.id !== studentId));
  };

  const handleSelectSuggestion = (suggestion: string) => {
    const studentsToAdd = getStudentsBySuggestion(suggestion);
    if (studentsToAdd.length > 0) {
      setSelectedStudents(prev => [...prev, ...studentsToAdd]);
    }
    setSearchQuery('');
    setShowSuggestions(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node) &&
          searchInputRef.current && !searchInputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = getSuggestions();

  const handleHorizontalMinChange = (value: number) => {
    if (value < horizontalAngleMax) {
      setHorizontalAngleMin(value);
    }
  };

  const handleHorizontalMaxChange = (value: number) => {
    if (value > horizontalAngleMin) {
      setHorizontalAngleMax(value);
    }
  };

  const handleVerticalMinChange = (value: number) => {
    if (value < verticalAngleMax) {
      setVerticalAngleMin(value);
    }
  };

  const handleVerticalMaxChange = (value: number) => {
    if (value > verticalAngleMin) {
      setVerticalAngleMax(value);
    }
  };

  const handleArcLengthMinChange = (value: number) => {
    if (value < arcLengthMax) {
      setArcLengthMin(value);
    }
  };

  const handleArcLengthMaxChange = (value: number) => {
    if (value > arcLengthMin) {
      setArcLengthMax(value);
    }
  };

  const handleSpeedMinChange = (value: number) => {
    if (value < speedMax) {
      setSpeedMin(value);
    }
  };

  const handleSpeedMaxChange = (value: number) => {
    if (value > speedMin) {
      setSpeedMax(value);
    }
  };

  const handleParamToggle = (param: keyof typeof selectedParams) => {
    setSelectedParams(prev => ({
      ...prev,
      [param]: !prev[param]
    }));
  };

  // Функция для выбора всех параметров
  const handleSelectAllParams = () => {
    const allSelected = Object.values(selectedParams).every(v => v);
    setSelectedParams({
      horizontalAngle: !allSelected,
      verticalAngle: !allSelected,
      arcLength: !allSelected,
      speed: !allSelected,
    });
  };

  const areAllParamsSelected = Object.values(selectedParams).every(v => v);

  const handleSubmit = () => {
    if (selectedWeldType && selectedWeldMode && selectedWorkpiece && selectedStudents.length > 0) {
      const assignmentData: AssignmentData = {
        weldType: selectedWeldType,
        weldMode: selectedWeldMode,
        workpiece: selectedWorkpiece,
        weldBeyondLimit,
        selectedParams,
        horizontalAngleMin,
        horizontalAngleMax,
        verticalAngleMin,
        verticalAngleMax,
        arcLengthMin,
        arcLengthMax,
        speedMin,
        speedMax,
        selectedStudents,
      };
      
      console.log('✅ ЗАДАНИЕ СОЗДАНО ✅');
      console.log('Объект задания:', JSON.stringify(assignmentData, null, 2));
      console.log('Студенты:', assignmentData.selectedStudents.map(s => `${s.name} (${s.groupNumber})`).join(', '));
      
      // showGlobalNotification(`Задание успешно создано для ${selectedStudents.length} обучающегося(ихся)!`, 'success');
      
      onSubmit(assignmentData);
      
      setSelectedWeldType('');
      setSelectedWeldMode('');
      setSelectedWorkpiece('');
      setWeldBeyondLimit(false);
      setSelectedParams({
        horizontalAngle: false,
        verticalAngle: false,
        arcLength: false,
        speed: false,
      });
      setHorizontalAngleMin(0);
      setHorizontalAngleMax(100);
      setVerticalAngleMin(0);
      setVerticalAngleMax(100);
      setArcLengthMin(0);
      setArcLengthMax(5);
      setSpeedMin(0);
      setSpeedMax(20);
      setSearchQuery('');
      setSelectedStudents([]);
      
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedWeldType('');
    setSelectedWeldMode('');
    setSelectedWorkpiece('');
    setWeldBeyondLimit(false);
    setSelectedParams({
      horizontalAngle: false,
      verticalAngle: false,
      arcLength: false,
      speed: false,
    });
    setHorizontalAngleMin(0);
    setHorizontalAngleMax(100);
    setVerticalAngleMin(0);
    setVerticalAngleMax(100);
    setArcLengthMin(0);
    setArcLengthMax(5);
    setSpeedMin(0);
    setSpeedMax(20);
    setSearchQuery('');
    setSelectedStudents([]);
    setShowSuggestions(false);
    onClose();
  };

  if (!isOpen) return null;

  const isFormValid = selectedWeldType && selectedWeldMode && selectedWorkpiece && selectedStudents.length > 0;

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const normalizedText = normalizeString(text);
    const normalizedQuery = normalizeString(query);
    const index = normalizedText.indexOf(normalizedQuery);
    if (index === -1) return text;
    
    return (
      <>
        {text.slice(0, index)}
        <span style={{ backgroundColor: '#ffeb3b', fontWeight: 'bold' }}>
          {text.slice(index, index + query.length)}
        </span>
        {text.slice(index + query.length)}
      </>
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
          backgroundColor: COLORS.primary,
          opacity: 0.3,
          backdropFilter: 'blur(3px)',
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
          height: '85vh',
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
          onMouseEnter={(e) => {
            e.currentTarget.style.color = COLORS.primary;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#999';
          }}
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
            color: '#666', 
            fontSize: '18px', 
            fontWeight: '400',
            textAlign: 'center'
          }}>
            Назначить задание
          </h2>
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

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
              Выберите тип сварки <span style={{ color: COLORS.danger }}>*</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'row', gap: '10px', flexWrap: 'wrap' }}>
              {[
                'Полуавтоматическая сварка в среде защитных газов MIG (инертные газы)',
                'Ручная дуговая сварка плавящимся электродом',
                'Аргонодуговая сварка TIG'
              ].map((type) => {
                const isSelected = selectedWeldType === type;
                return (
                  <div
                    key={type}
                    onClick={() => setSelectedWeldType(type)}
                    style={{
                      flex: '1 1 0',
                      minWidth: '0',
                      padding: '12px',
                      backgroundColor: isSelected ? COLORS.backgroundLight : '#f9f9f9',
                      border: `2px solid ${isSelected ? COLORS.primary : COLORS.borderGray}`,
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ 
                      fontSize: '12px', 
                      color: isSelected ? COLORS.primary : '#333',
                      fontWeight: isSelected ? '600' : '400',
                      lineHeight: '1.4',
                      transition: 'all 0.2s ease',
                    }}>
                      {type}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
              Выберите режим сварки <span style={{ color: COLORS.danger }}>*</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'row', gap: '10px', flexWrap: 'wrap' }}>
              {['Сварка (Обучение)', 'Сварка (Практика)'].map((mode) => {
                const isSelected = selectedWeldMode === mode;
                return (
                  <div
                    key={mode}
                    onClick={() => setSelectedWeldMode(mode)}
                    style={{
                      flex: '1 1 0',
                      minWidth: '0',
                      padding: '12px',
                      backgroundColor: isSelected ? COLORS.backgroundLight : '#f9f9f9',
                      border: `2px solid ${isSelected ? COLORS.primary : COLORS.borderGray}`,
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ 
                      fontSize: '13px', 
                      color: isSelected ? COLORS.primary : '#333',
                      fontWeight: isSelected ? '600' : '400',
                      transition: 'all 0.2s ease',
                    }}>
                      {mode}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'block', marginBottom: '8px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
              Выберите заготовку <span style={{ color: COLORS.danger }}>*</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'row', gap: '10px', flexWrap: 'wrap' }}>
              {[
                'Стыковое соединение',
                'Угловое соединение',
                'Стыковое соединение трубы (неповоротный стык)',
                'Угловой стык трубы'
              ].map((workpiece) => {
                const isSelected = selectedWorkpiece === workpiece;
                return (
                  <div
                    key={workpiece}
                    onClick={() => setSelectedWorkpiece(workpiece)}
                    style={{
                      flex: '1 1 0',
                      minWidth: '0',
                      padding: '12px',
                      backgroundColor: isSelected ? COLORS.backgroundLight : '#f9f9f9',
                      border: `2px solid ${isSelected ? COLORS.primary : COLORS.borderGray}`,
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ 
                      fontSize: '12px', 
                      color: isSelected ? COLORS.primary : '#333',
                      fontWeight: isSelected ? '600' : '400',
                      lineHeight: '1.4',
                      transition: 'all 0.2s ease',
                    }}>
                      {workpiece}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'block', marginBottom: '12px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
              Выбор контролируемых параметров сварки
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
              {/* Галочка "Выбрать все" */}
              <label style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px', 
                cursor: 'pointer',
                padding: '8px 0',
                borderBottom: `1px solid ${COLORS.borderGray}`,
                marginBottom: '4px'
              }}>
                <input
                  type="checkbox"
                  checked={areAllParamsSelected}
                  onChange={handleSelectAllParams}
                  style={{ 
                    width: '18px', 
                    height: '18px', 
                    cursor: 'pointer', 
                    accentColor: COLORS.primary 
                  }}
                />
                <span style={{ 
                  fontSize: '14px', 
                  fontWeight: '600', 
                  color: COLORS.primary 
                }}>
                  Выбрать все
                </span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selectedParams.horizontalAngle}
                  onChange={() => handleParamToggle('horizontalAngle')}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: COLORS.primary }}
                />
                <span style={{ fontSize: '14px', color: '#333' }}>Горизонтальный угол наклона электрода</span>
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selectedParams.verticalAngle}
                  onChange={() => handleParamToggle('verticalAngle')}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: COLORS.primary }}
                />
                <span style={{ fontSize: '14px', color: '#333' }}>Вертикальный угол наклона электрода</span>
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selectedParams.arcLength}
                  onChange={() => handleParamToggle('arcLength')}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: COLORS.primary }}
                />
                <span style={{ fontSize: '14px', color: '#333' }}>Длина дуги</span>
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selectedParams.speed}
                  onChange={() => handleParamToggle('speed')}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: COLORS.primary }}
                />
                <span style={{ fontSize: '14px', color: '#333' }}>Скорость сварки</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginTop: '4px' }}>
                <input
                  type="checkbox"
                  checked={weldBeyondLimit}
                  onChange={(e) => setWeldBeyondLimit(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: COLORS.primary }}
                />
                <span style={{ fontSize: '14px', fontWeight: '500', color: '#666' }}>
                  Вывод за пределы шва
                </span>
              </label>
            </div>

            <DualRangeSlider
              label="Горизонтальный градус угла"
              minValue={horizontalAngleMin}
              maxValue={horizontalAngleMax}
              onMinChange={handleHorizontalMinChange}
              onMaxChange={handleHorizontalMaxChange}
              overallMin={0}
              overallMax={100}
              step={1}
              disabled={!selectedParams.horizontalAngle}
            />

            <DualRangeSlider
              label="Вертикальный градус угла"
              minValue={verticalAngleMin}
              maxValue={verticalAngleMax}
              onMinChange={handleVerticalMinChange}
              onMaxChange={handleVerticalMaxChange}
              overallMin={0}
              overallMax={100}
              step={1}
              disabled={!selectedParams.verticalAngle}
            />

            <DualRangeSlider
              label="Длина дуги"
              minValue={arcLengthMin}
              maxValue={arcLengthMax}
              onMinChange={handleArcLengthMinChange}
              onMaxChange={handleArcLengthMaxChange}
              overallMin={0}
              overallMax={5}
              step={0.5}
              disabled={!selectedParams.arcLength}
            />

            <DualRangeSlider
              label="Скорость сварки"
              minValue={speedMin}
              maxValue={speedMax}
              onMinChange={handleSpeedMinChange}
              onMaxChange={handleSpeedMaxChange}
              overallMin={0}
              overallMax={20}
              step={1}
              disabled={!selectedParams.speed}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'block', marginBottom: '12px', color: '#666', fontSize: '14px', fontWeight: '500' }}>
              Выберите обущающего для назначения задания <span style={{ color: COLORS.danger }}>*</span>
            </div>
            
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: `1px solid ${COLORS.borderGray}`,
                borderRadius: '10px',
                padding: '8px 12px',
                backgroundColor: COLORS.white,
                transition: 'border-color 0.2s ease',
              }}>
                <svg 
                  width="18" 
                  height="18" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke={COLORS.textGray} 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  style={{ marginRight: '8px' }}
                >
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Поиск по имени или группе..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    fontSize: '14px',
                    color: '#333',
                    background: 'transparent',
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setShowSuggestions(false);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '16px',
                      color: '#999',
                      padding: '0 4px',
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
              
              {showSuggestions && suggestions.length > 0 && (
                <div
                  ref={suggestionsRef}
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    marginTop: '4px',
                    backgroundColor: COLORS.white,
                    borderRadius: '10px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    border: `1px solid ${COLORS.borderGray}`,
                    zIndex: 1000,
                    maxHeight: '200px',
                    overflowY: 'auto',
                  }}
                >
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      onClick={() => handleSelectSuggestion(suggestion)}
                      style={{
                        padding: '10px 12px',
                        cursor: 'pointer',
                        borderBottom: index !== suggestions.length - 1 ? `1px solid ${COLORS.borderGray}` : 'none',
                        transition: 'background-color 0.2s ease',
                        fontSize: '13px',
                        color: '#333',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      {highlightMatch(suggestion, searchQuery)}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedStudents.length > 0 && (
              <div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                  Выбрано: {selectedStudents.length}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {selectedStudents.map((student) => (
                    <div
                      key={student.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 10px',
                        backgroundColor: COLORS.backgroundLight,
                        borderRadius: '8px',
                        border: `1px solid ${COLORS.primary}`,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13px', color: '#333', fontWeight: '500' }}>{student.name}</div>
                        <div style={{ fontSize: '11px', color: '#999' }}>Группа: {student.groupNumber}</div>
                      </div>
                      <button
                        onClick={() => handleRemoveStudent(student.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '16px',
                          color: COLORS.primary,
                          padding: '0 4px',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div style={{ height: '10px' }} />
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
              disabled={!isFormValid}
              style={{
                padding: '12px 32px',
                minWidth: '220px',
                backgroundColor: isFormValid ? COLORS.primaryDark : COLORS.primaryLight,
                color: COLORS.white,
                border: 'none',
                borderRadius: '10px',
                cursor: isFormValid ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                fontFamily: 'inherit',
                boxShadow: isFormValid ? '0 2px 8px rgba(90, 61, 176, 0.3)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (isFormValid) {
                  e.currentTarget.style.backgroundColor = '#4a3090';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(90, 61, 176, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (isFormValid) {
                  e.currentTarget.style.backgroundColor = COLORS.primaryDark;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(90, 61, 176, 0.3)';
                }
              }}
            >
              Создать задание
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

export default AssignTaskModal;