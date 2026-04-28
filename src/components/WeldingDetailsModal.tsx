import React, { useState } from 'react';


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
} as const;

interface ChartDataPoint {
  time: number;
  value: number;
}

interface WeldingData {
  WeldingTaskId: number;
  AngleOX: number;
  AngleOZ: number;
  ArcLength: number;
  ArcTearing: number;
  WeldingVelocity: number;
  OutOffStitch: number;
  OutOffStitchTime: number;
  StitchFilled: boolean;
  Duration: string;
  Date: string;
  Status: number;
  WeldType?: string;
  Workpiece?: string;
  AngleOXMin?: number;
  AngleOXMax?: number;
  AngleOZMin?: number;
  AngleOZMax?: number;
  ArcLengthMin?: number;
  ArcLengthMax?: number;
  WeldingVelocityMin?: number;
  WeldingVelocityMax?: number;
  AngleOXChart?: ChartDataPoint[];
  AngleOZChart?: ChartDataPoint[];
  ArcLengthChart?: ChartDataPoint[];
  WeldingVelocityChart?: ChartDataPoint[];
}

interface WeldingDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: WeldingData | null;
  studentName?: string;
  workName?: string;
  currentGrade?: string;
  onGradeChange?: (grade: string) => void;
  onApprove?: (taskId: number, grade: string) => void;
}

const WeldingDetailsModal: React.FC<WeldingDetailsModalProps> = ({
  isOpen,
  onClose,
  data,
  studentName,
  workName,
  currentGrade = '5',
  onGradeChange,
  onApprove,
}) => {
  const [activeTab, setActiveTab] = useState<'params' | 'charts'>('params');
  const [chartType, setChartType] = useState<'angleOX' | 'angleOZ' | 'arcLength' | 'velocity'>('angleOX');
  const [inputGrade, setInputGrade] = useState<string>(currentGrade);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  if (!isOpen || !data) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^[0-9]*$/.test(value)) {
      if (value === '' || (parseInt(value) >= 1 && parseInt(value) <= 5)) {
        setInputGrade(value);
      }
    }
  };

  const handleApprove = () => {
    if (!inputGrade || inputGrade.trim() === '') {
      showNotification('Пожалуйста, укажите оценку', 'error');
      return;
    }
    
    const gradeNum = parseInt(inputGrade);
    if (gradeNum < 1 || gradeNum > 5) {
      showNotification('Оценка должна быть от 1 до 5', 'error');
      return;
    }
    
    if (onGradeChange) {
      onGradeChange(inputGrade);
    }
    
    if (onApprove) {
      onApprove(data.WeldingTaskId, inputGrade);
    }
    
    showNotification(`Работа утверждена! Оценка: ${inputGrade}`, 'success');
    
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const getStatusText = (status: number): string => {
    switch (status) {
      case 0: return 'Не начато';
      case 1: return 'В процессе';
      case 2: return 'Завершено';
      default: return 'Неизвестно';
    }
  };

  const getStatusColor = (status: number): string => {
    switch (status) {
      case 0: return COLORS.warning;
      case 1: return COLORS.primary;
      case 2: return COLORS.success;
      default: return COLORS.textGray;
    }
  };

  const formatNumber = (value: number, decimals: number = 1): string => {
    return value?.toFixed(decimals) ?? '—';
  };

  const getWeldType = (): string => {
    if (data.WeldType) return data.WeldType;
    return 'Полуавтоматическая сварка в среде защитных газов MIG';
  };

  const getWorkpiece = (): string => {
    if (data.Workpiece) return data.Workpiece;
    return 'Стыковое соединение';
  };

  const formatRange = (min?: number, max?: number, unit: string = ''): string => {
    if (min !== undefined && max !== undefined) {
      return `диапазон: ${min} ${unit} x ${max} ${unit}`;
    }
    return '';
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (duration: string): string => {
    if (!duration || duration === '00:00:00') return '—';
    const parts = duration.split(':');
    if (parts.length === 3) {
      const hours = parseInt(parts[0]);
      const minutes = parseInt(parts[1]);
      const seconds = parseInt(parts[2].split('.')[0]);
      const roundedSeconds = Math.round(seconds / 10) * 10;
      if (roundedSeconds >= 60) {
        return `${hours.toString().padStart(2, '0')}:${(minutes + 1).toString().padStart(2, '0')}:00`;
      }
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${roundedSeconds.toString().padStart(2, '0')}`;
    }
    return duration;
  };

  const getChartData = (): ChartDataPoint[] => {
    switch (chartType) {
      case 'angleOX': return data.AngleOXChart || [];
      case 'angleOZ': return data.AngleOZChart || [];
      case 'arcLength': return data.ArcLengthChart || [];
      case 'velocity': return data.WeldingVelocityChart || [];
      default: return [];
    }
  };

  const getChartTitle = (): string => {
    switch (chartType) {
      case 'angleOX': return 'Горизонтальный угол наклона электрода';
      case 'angleOZ': return 'Вертикальный угол наклона электрода';
      case 'arcLength': return 'Длина дуги';
      case 'velocity': return 'Скорость сварки';
      default: return '';
    }
  };

  const getChartColor = (): string => {
    switch (chartType) {
      case 'angleOX': return COLORS.primary;
      case 'angleOZ': return COLORS.secondary;
      case 'arcLength': return COLORS.warning;
      case 'velocity': return COLORS.success;
      default: return COLORS.primary;
    }
  };

  const getMaxValue = (): number => {
    const chartData = getChartData();
    if (chartData.length === 0) return 100;
    const maxVal = Math.max(...chartData.map(p => p.value));
    if (chartType === 'angleOX' || chartType === 'angleOZ') return Math.ceil(maxVal / 10) * 10;
    if (chartType === 'arcLength') return Math.ceil(maxVal);
    return Math.ceil(maxVal / 2) * 2;
  };

  const chartData = getChartData();
  const maxValue = getMaxValue();

  const yLabels: number[] = [];
  const step = maxValue <= 10 ? 1 : maxValue <= 20 ? 2 : maxValue <= 50 ? 5 : 10;
  for (let i = 0; i <= maxValue; i += step) {
    yLabels.push(i);
  }
  if (yLabels[yLabels.length - 1] !== maxValue) {
    yLabels.push(maxValue);
  }

  const xLabels = [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200];

  const getHeightPercent = (value: number) => {
    const percent = (value / maxValue) * 100;
    return Math.min(percent, 100);
  };

  const chartWidth = Math.max(300, chartData.length * 3);

  const paramsItems = [
    { label: 'Тип сварки', value: getWeldType() },
    { label: 'Заготовка', value: getWorkpiece() },
    { label: 'Горизонтальный угол', value: `${formatNumber(data.AngleOX)}°`, range: formatRange(data.AngleOXMin, data.AngleOXMax, '°') || '45° x 90°' },
    { label: 'Вертикальный угол', value: `${formatNumber(data.AngleOZ)}°`, range: formatRange(data.AngleOZMin, data.AngleOZMax, '°') || '45° x 90°' },
    { label: 'Длина дуги', value: `${formatNumber(Math.abs(data.ArcLength))} мм`, range: formatRange(data.ArcLengthMin, data.ArcLengthMax, 'мм') || '0 мм x 4 мм', isWarning: data.ArcLength < 0 },
    { label: 'Скорость сварки', value: `${formatNumber(data.WeldingVelocity)} мм/с`, range: formatRange(data.WeldingVelocityMin, data.WeldingVelocityMax, 'мм/с') || '0 мм/с x 15 мм/с' },
    { label: 'Выход за пределы шва', value: formatNumber(data.OutOffStitch, 0) },
    { label: 'Время за пределами шва', value: `${formatNumber(data.OutOffStitchTime, 1)} с` },
    { label: 'Шов заполнен', value: data.StitchFilled ? 'Да' : 'Нет' },
  ];

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            backgroundColor: COLORS.white,
            borderRadius: '16px',
            width: 'auto',
            minWidth: '420px',
            maxWidth: '460px',
            maxHeight: '85vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            animation: 'modalFadeIn 0.2s ease',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '16px 20px',
              borderBottom: `1px solid ${COLORS.borderGray}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: COLORS.white,
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#333' }}>
                Детали работы
              </h2>
              {workName && (
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: COLORS.textGray }}>
                  {workName}
                </p>
              )}
              {studentName && (
                <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: COLORS.textGray }}>
                  Обучающийся: {studentName}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '22px',
                cursor: 'pointer',
                color: COLORS.textGray,
                padding: '0 6px',
                lineHeight: 1,
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#333')}
              onMouseLeave={(e) => (e.currentTarget.style.color = COLORS.textGray)}
            >
              ×
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              borderBottom: `1px solid ${COLORS.borderGray}`,
              padding: '0 20px',
              gap: '24px',
              backgroundColor: '#fafafa',
            }}
          >
            <button
              onClick={() => setActiveTab('params')}
              style={{
                padding: '10px 0',
                background: 'none',
                border: 'none',
                fontSize: '13px',
                fontWeight: activeTab === 'params' ? '600' : '500',
                color: activeTab === 'params' ? COLORS.primary : COLORS.textGray,
                cursor: 'pointer',
                borderBottom: activeTab === 'params' ? `2px solid ${COLORS.primary}` : '2px solid transparent',
                transition: 'all 0.2s ease',
              }}
            >
              Параметры сварки
            </button>
            <button
              onClick={() => setActiveTab('charts')}
              style={{
                padding: '10px 0',
                background: 'none',
                border: 'none',
                fontSize: '13px',
                fontWeight: activeTab === 'charts' ? '600' : '500',
                color: activeTab === 'charts' ? COLORS.primary : COLORS.textGray,
                cursor: 'pointer',
                borderBottom: activeTab === 'charts' ? `2px solid ${COLORS.primary}` : '2px solid transparent',
                transition: 'all 0.2s ease',
              }}
            >
              Графики
            </button>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'hidden',
              padding: '20px',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
            className="hide-scrollbar"
          >
            {activeTab === 'params' && (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    marginBottom: '20px',
                  }}
                >
                  <div
                    style={{
                      border: `1px solid ${COLORS.primary}`,
                      borderRadius: '10px',
                      padding: '8px 12px',
                      textAlign: 'center',
                      backgroundColor: COLORS.white,
                      flex: '1',
                      minWidth: '100px',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: COLORS.textGray, marginBottom: '4px' }}>Дата выполнения</div>
                    <div style={{ fontSize: '13px', color: '#333' }}>{formatDate(data.Date)}</div>
                  </div>
                  <div
                    style={{
                      border: `1px solid ${COLORS.primary}`,
                      borderRadius: '10px',
                      padding: '8px 12px',
                      textAlign: 'center',
                      backgroundColor: COLORS.white,
                      flex: '1',
                      minWidth: '100px',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: COLORS.textGray, marginBottom: '4px' }}>Длительность</div>
                    <div style={{ fontSize: '13px', color: '#333' }}>{formatDuration(data.Duration)}</div>
                  </div>
                  <div
                    style={{
                      border: `1px solid ${COLORS.primary}`,
                      borderRadius: '10px',
                      padding: '8px 12px',
                      textAlign: 'center',
                      backgroundColor: COLORS.white,
                      flex: '1',
                      minWidth: '100px',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: COLORS.textGray, marginBottom: '4px' }}>Статус</div>
                    <div style={{ fontSize: '13px', color: getStatusColor(data.Status) }}>
                      {getStatusText(data.Status)}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {paramsItems.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        border: `1px solid ${COLORS.primary}`,
                        borderRadius: '10px',
                        padding: '10px 14px',
                        backgroundColor: COLORS.white,
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.white; }}
                    >
                      <div style={{ fontSize: '12px', color: COLORS.textGray, marginBottom: '6px' }}>
                        {item.label}
                      </div>
                      <div>
                        <span style={{ 
                          fontSize: '14px', 
                          color: item.isWarning ? COLORS.danger : COLORS.primary,
                          userSelect: 'text',
                          WebkitUserSelect: 'text',
                          MozUserSelect: 'text',
                          msUserSelect: 'text',
                        }}>
                          {item.value}
                        </span>
                        {item.range && (
                          <span style={{ fontSize: '11px', color: COLORS.textGray, marginLeft: '8px' }}>
                            {item.range}
                          </span>
                        )}
                      </div>
                      {item.isWarning && (
                        <div style={{ marginTop: '4px' }}>
                          <span style={{ fontSize: '10px', color: COLORS.danger }}>⚠️ Выход за пределы</span>
                        </div>
                      )}
                    </div>
                  ))}

                  <div
                    style={{
                      border: `1px solid ${COLORS.primary}`,
                      borderRadius: '16px',
                      padding: '10px 14px',
                      backgroundColor: '#f0ebff',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#f0ebff'; }}
                  >
                    <div style={{ fontSize: '12px', color: COLORS.textGray, marginBottom: '6px', textAlign: 'center' }}>
                      Оценка
                    </div>
                    <input
                      type="text"
                      value={inputGrade}
                      onChange={handleInputChange}
                      maxLength={1}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        border: `1px solid ${COLORS.primary}`,
                        backgroundColor: COLORS.white,
                        color: COLORS.primary,
                        fontSize: '14px',
                        fontWeight: '500',
                        fontFamily: 'inherit',
                        outline: 'none',
                        boxSizing: 'border-box',
                        textAlign: 'center',
                        userSelect: 'text',
                        WebkitUserSelect: 'text',
                        MozUserSelect: 'text',
                        msUserSelect: 'text',
                      }}
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'charts' && (
              <div style={{ width: '100%' }}>
                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    marginBottom: '20px',
                    paddingBottom: '10px',
                    borderBottom: `1px solid ${COLORS.borderGray}`,
                    flexWrap: 'wrap',
                    justifyContent: 'flex-start',
                  }}
                >
                  {(['angleOX', 'angleOZ', 'arcLength', 'velocity'] as const).map((type) => {
                    const labels: Record<string, string> = {
                      angleOX: 'Горизонтальный угол',
                      angleOZ: 'Вертикальный угол',
                      arcLength: 'Длина дуги',
                      velocity: 'Скорость сварки',
                    };
                    return (
                      <button
                        key={type}
                        onClick={() => setChartType(type)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: chartType === type ? COLORS.primary : COLORS.white,
                          color: chartType === type ? COLORS.white : COLORS.primary,
                          border: `1px solid ${COLORS.primary}`,
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '11px',
                          fontWeight: '500',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {labels[type]}
                      </button>
                    );
                  })}
                </div>

                <h3
                  style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#333',
                    margin: '0 0 16px 0',
                    textAlign: 'center',
                  }}
                >
                  {getChartTitle()}
                </h3>

                {chartData.length > 0 ? (
                  <>
                    <div style={{ display: 'flex', marginBottom: '16px' }}>
                      <div
                        style={{
                          width: '36px',
                          flexShrink: 0,
                          height: '200px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          fontSize: '10px',
                          color: COLORS.textGray,
                          textAlign: 'right',
                          paddingRight: '6px',
                          boxSizing: 'border-box',
                        }}
                      >
                        {yLabels.slice().reverse().map((label) => (
                          <div key={label} style={{ lineHeight: '1.2' }}>
                            {label}
                          </div>
                        ))}
                      </div>

                      <div
                        style={{
                          flex: 1,
                          overflowX: 'auto',
                          overflowY: 'hidden',
                          scrollbarWidth: 'thin',
                          scrollbarColor: `${COLORS.primary} ${COLORS.secondaryLight}`,
                        }}
                        className="horizontal-scroll"
                      >
                        <div style={{ minWidth: `${chartWidth}px` }}>
                          <div
                            style={{
                              position: 'relative',
                              height: '200px',
                              borderLeft: `1px solid ${COLORS.borderGray}`,
                              borderBottom: `1px solid ${COLORS.borderGray}`,
                              backgroundColor: COLORS.white,
                            }}
                          >
                            <svg
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                pointerEvents: 'none',
                              }}
                              viewBox="0 0 100 100"
                              preserveAspectRatio="none"
                            >
                              <polyline
                                points={chartData.map((point, idx) => {
                                  const x = (idx / (chartData.length - 1)) * 100;
                                  const y = 100 - getHeightPercent(point.value);
                                  return `${x},${y}`;
                                }).join(' ')}
                                fill="none"
                                stroke={getChartColor()}
                                strokeWidth="2"
                                vectorEffect="non-scaling-stroke"
                              />
                            </svg>
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              marginTop: '8px',
                              fontSize: '9px',
                              color: COLORS.textGray,
                            }}
                          >
                            {xLabels.map((label) => (
                              <span key={label}>{label}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        textAlign: 'center',
                        marginTop: '10px',
                        fontSize: '10px',
                        color: COLORS.textGray,
                      }}
                    >
                      <span>Время, с</span>
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '40px',
                      color: COLORS.textGray,
                      fontSize: '13px',
                    }}
                  >
                    Нет данных для построения графика
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            style={{
              padding: '16px 20px',
              borderTop: `1px solid ${COLORS.borderGray}`,
              textAlign: 'center',
              backgroundColor: COLORS.white,
            }}
          >
            <button
              onClick={handleApprove}
              style={{
                padding: '8px 24px',
                backgroundColor: COLORS.primary,
                color: COLORS.white,
                border: 'none',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                width: '100%',
                maxWidth: '200px',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondary; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.primary; }}
            >
              Утвердить
            </button>
          </div>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>
              {notification.type === 'success' ? '✓' : '✕'}
            </span>
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes modalFadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to   { opacity: 1; transform: scale(1); }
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
          .hide-scrollbar::-webkit-scrollbar { width: 0; background: transparent; }
          .hide-scrollbar { scrollbar-width: none; }
          .horizontal-scroll::-webkit-scrollbar { height: 6px; width: 6px; }
          .horizontal-scroll::-webkit-scrollbar-track { background: ${COLORS.secondaryLight}; border-radius: 10px; }
          .horizontal-scroll::-webkit-scrollbar-thumb { background: ${COLORS.primary}; border-radius: 10px; }
          .horizontal-scroll::-webkit-scrollbar-thumb:hover { background: ${COLORS.secondary}; }
          .horizontal-scroll { scrollbar-width: thin; scrollbar-color: ${COLORS.primary} ${COLORS.secondaryLight}; }
          
          * {
            user-select: none;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
          }
        `}
      </style>
    </>
  );
};

export default WeldingDetailsModal;