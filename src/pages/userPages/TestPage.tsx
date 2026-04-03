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

interface TestData {
  id: number;
  testName: string;
  status?: string;
  action?: React.ReactNode;
  correctAnswers?: string;
  errors?: string;
  grade?: string;
}

const worksData: TestData[] = [
  { 
    id: 1, 
    testName: 'Основы сварки', 
    status: 'Не начат', 
    action: (
      <button
        onClick={() => console.log('Начать тест: Основы сварки')}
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
        Начать
      </button>
    )
  },
];

const historyData: TestData[] = [
  { 
    id: 1, 
    testName: 'Введение в сварку', 
    correctAnswers: '8/10', 
    errors: '2', 
    grade: '80%' 
  },
];

interface TestPageProps {
  onBack?: () => void;
}

const TestPage: React.FC<TestPageProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('works');

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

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
                    <td style={{ padding: '12px', color: COLORS.textGray }}>{test.testName}</td>
                    <td style={{ padding: '12px', color: COLORS.textGray }}>{test.status}</td>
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
};

export default TestPage;