import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const COLORS = {
  primary: '#7b61ff',
  primaryHover: '#6b50e0',
  secondary: '#8a2be2',
  secondaryLight: 'rgba(138, 43, 226, 0.2)',
  textGray: '#666',
  borderGray: '#e0e0e0',
  backgroundLight: '#f5f0ff',
  white: '#ffffff',
  sidebarBg: '#f8f9ff',
  documentHover: '#f0eef9',
} as const;

type TabType = 'works' | 'history';

interface TableRow {
  id: number;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  col5: string;
  col6: string | React.ReactNode;
}

// Данные для вкладки "Работы студента" - только одна строка
const worksData: TableRow[] = [
  { 
    id: 1, 
    col1: '15.03.2025', 
    col2: 'Лабораторная работа', 
    col3: 'Пластина 100x50x5 мм', 
    col4: 'Ручная дуговая сварка (ММА)', 
    col5: 'На проверке', 
    col6: (
      <button
        onClick={() => console.log('Редактировать задание')}
        style={{
          padding: '6px 12px',
          backgroundColor: COLORS.primary,
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px',
          transition: 'background-color 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.primaryHover}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = COLORS.primary}
      >
        Редактировать
      </button>
    )
  },
];

// Данные для вкладки "История" - только одна строка
const historyData: TableRow[] = [
  { 
    id: 1, 
    col1: '10.02.2025', 
    col2: 'Лабораторная работа', 
    col3: 'Пластина 80x40x4 мм', 
    col4: 'Ручная дуговая сварка', 
    col5: 'Проверено', 
    col6: '85%' 
  },
];

interface StudentWorksHistoryProps {
  onBack?: () => void;
}

const StudentWorksHistory: React.FC<StudentWorksHistoryProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('works');

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const worksColumns = ['Дата', 'Тип задания', 'Заготовка', 'Вид сварки', 'Статус', 'Действие'];
  const historyColumns = ['Дата', 'Тип задания', 'Заготовка', 'Вид сварки', 'Статус', 'Оценка'];

  const currentData = activeTab === 'works' ? worksData : historyData;
  const currentColumns = activeTab === 'works' ? worksColumns : historyColumns;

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
      {/* Верхняя панель: стрелка назад + вкладки */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        marginBottom: '24px',
        flexShrink: 0
      }}>
        {/* Кнопка назад */}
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

        {/* Вкладки, расположенные горизонтально рядом */}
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

      {/* Таблица с 6 колонками */}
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
          minWidth: '800px'
        }}>
          <thead>
            <tr style={{
              backgroundColor: COLORS.backgroundLight,
              borderBottom: `2px solid ${COLORS.borderGray}`
            }}>
              {currentColumns.map((col, index) => (
                <th
                  key={index}
                  style={{
                    padding: '16px 12px',
                    textAlign: 'left',
                    fontWeight: '600',
                    color: COLORS.primary,
                    borderBottom: `1px solid ${COLORS.borderGray}`,
                    fontSize: '14px'
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.map((row) => (
              <tr
                key={row.id}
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
                <td style={{ padding: '12px', color: COLORS.textGray }}>{row.col1}</td>
                <td style={{ padding: '12px', color: COLORS.textGray }}>{row.col2}</td>
                <td style={{ padding: '12px', color: COLORS.textGray }}>{row.col3}</td>
                <td style={{ padding: '12px', color: COLORS.textGray }}>{row.col4}</td>
                <td style={{ padding: '12px', color: COLORS.textGray }}>{row.col5}</td>
                <td style={{ padding: '12px', color: COLORS.textGray }}>{row.col6}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentWorksHistory;