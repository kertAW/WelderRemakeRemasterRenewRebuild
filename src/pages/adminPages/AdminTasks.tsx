import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentModal from '../../components/StudentModal';
import AssignTaskModal, { AssignmentData } from '../../components/AssignTaskModal';
import AssignTestModal, { AssignTestData } from '../../components/AssignTestModal';
import WeldingDetailsModal from '../../components/WeldingDetailsModal';
import CreateTestPage from '../../components/CreateTestPage';
import ViewTestPage from './ViewTestPage';
import Docs from '../userPages/Docs';
import PdfDocs from '../userPages/PdfDocs';
import PlayDocs from '../userPages/PlayDocs';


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
  documentHover: '#f0eef9',
  danger: '#dc3545',
  success: '#28a745',
  warning: '#ffc107',
  modalOverlay: 'rgb(193, 196, 255)',
} as const;

interface Student {
  id: number;
  name: string;
  groupNumber: string;
  login?: string;
  password?: string;
}

interface Test {
  id: string;
  title: string;
  questions: any[];
  createdAt: Date;
  description?: string;
}

interface Work {
  id: number;
  name: string;
  taskType: string;
  weldType: string;
  workpiece: string;
  date: string;
  status: string;
  grade: string;
  action: string;
  weldingTaskId?: number;
}

interface ChartDataPoint {
  time: number;
  value: number;
}

interface WeldingTaskData {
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

const generateChartData = (baseValue: number, amplitude: number, duration: number = 200): ChartDataPoint[] => {
  const points: ChartDataPoint[] = [];
  for (let time = 0; time <= duration; time += 5) {
    const variation = Math.sin(time / 20) * amplitude + Math.cos(time / 35) * (amplitude * 0.5);
    let value = baseValue + variation;

    if (value < 0) value = 0;
    if (baseValue <= 100 && value > 100) value = 100;

    points.push({ time, value: Number(value.toFixed(2)) });
  }
  return points;
};

const weldingTasksData: Record<number, WeldingTaskData> = {
  101: {
    WeldingTaskId: 32,
    AngleOX: 83.90931,
    AngleOZ: 12.8504505,
    ArcLength: 0.131771773,
    ArcTearing: 64.0,
    WeldingVelocity: 2.56597,
    OutOffStitch: 65.0,
    OutOffStitchTime: 83.95555,
    StitchFilled: false,
    Duration: "00:02:05.0706554",
    Date: "2025-07-19T13:57:12.3724861+03:00",
    Status: 2,
    WeldType: "Полуавтоматическая сварка в среде защитных газов MIG (инертные газы)",
    Workpiece: "Стыковое соединение",
    AngleOXMin: 45,
    AngleOXMax: 90,
    AngleOZMin: 45,
    AngleOZMax: 90,
    ArcLengthMin: 0,
    ArcLengthMax: 4,
    WeldingVelocityMin: 0,
    WeldingVelocityMax: 15,
    AngleOXChart: generateChartData(83.9, 8, 200),
    AngleOZChart: generateChartData(12.85, 6, 200),
    ArcLengthChart: generateChartData(0.13, 0.5, 200),
    WeldingVelocityChart: generateChartData(2.57, 1.2, 200),
  },

  102: {
    WeldingTaskId: 33,
    AngleOX: 75.23456,
    AngleOZ: 28.56789,
    ArcLength: 2.345678,
    ArcTearing: 45.0,
    WeldingVelocity: 4.12345,
    OutOffStitch: 23.0,
    OutOffStitchTime: 45.6789,
    StitchFilled: true,
    Duration: "00:03:15.1234567",
    Date: "2025-07-20T10:30:00.0000000+03:00",
    Status: 2,
    WeldType: "Ручная дуговая сварка (ММА)",
    Workpiece: "Угловое соединение",
    AngleOXMin: 30,
    AngleOXMax: 80,
    AngleOZMin: 30,
    AngleOZMax: 80,
    ArcLengthMin: 0,
    ArcLengthMax: 5,
    WeldingVelocityMin: 1,
    WeldingVelocityMax: 12,
    AngleOXChart: generateChartData(75.23, 10, 195),
    AngleOZChart: generateChartData(28.57, 12, 195),
    ArcLengthChart: generateChartData(2.35, 0.8, 195),
    WeldingVelocityChart: generateChartData(4.12, 1.5, 195),
  },

  103: {
    WeldingTaskId: 34,
    AngleOX: 88.12345,
    AngleOZ: 15.67890,
    ArcLength: 1.234567,
    ArcTearing: 52.0,
    WeldingVelocity: 3.45678,
    OutOffStitch: 12.0,
    OutOffStitchTime: 23.4567,
    StitchFilled: true,
    Duration: "00:01:45.9876543",
    Date: "2025-07-18T14:20:00.0000000+03:00",
    Status: 2,
    WeldType: "Аргонодуговая сварка (TIG)",
    Workpiece: "Тавровое соединение",
    AngleOXMin: 40,
    AngleOXMax: 85,
    AngleOZMin: 40,
    AngleOZMax: 85,
    ArcLengthMin: 0.5,
    ArcLengthMax: 3.5,
    WeldingVelocityMin: 0.5,
    WeldingVelocityMax: 10,
    AngleOXChart: generateChartData(88.12, 5, 185),
    AngleOZChart: generateChartData(15.68, 7, 185),
    ArcLengthChart: generateChartData(1.23, 0.4, 185),
    WeldingVelocityChart: generateChartData(3.46, 1.0, 185),
  },

  104: {
    WeldingTaskId: 35,
    AngleOX: 45.67890,
    AngleOZ: 89.12345,
    ArcLength: 3.456789,
    ArcTearing: 78.0,
    WeldingVelocity: 8.76543,
    OutOffStitch: 95.0,
    OutOffStitchTime: 120.5678,
    StitchFilled: false,
    Duration: "00:05:30.5555555",
    Date: "2025-07-21T09:15:00.0000000+03:00",
    Status: 2,
    WeldType: "Полуавтоматическая сварка в среде защитных газов MIG (инертные газы)",
    Workpiece: "Стыковое соединение",
    AngleOXMin: 45,
    AngleOXMax: 90,
    AngleOZMin: 45,
    AngleOZMax: 90,
    ArcLengthMin: 0,
    ArcLengthMax: 4,
    WeldingVelocityMin: 0,
    WeldingVelocityMax: 15,
    AngleOXChart: generateChartData(45.68, 12, 210),
    AngleOZChart: generateChartData(89.12, 6, 210),
    ArcLengthChart: generateChartData(3.46, 0.7, 210),
    WeldingVelocityChart: generateChartData(8.77, 2.0, 210),
  },

  105: {
    WeldingTaskId: 36,
    AngleOX: 0,
    AngleOZ: 0,
    ArcLength: 0,
    ArcTearing: 0,
    WeldingVelocity: 0,
    OutOffStitch: 0,
    OutOffStitchTime: 0,
    StitchFilled: false,
    Duration: "00:00:00",
    Date: "2025-07-22T00:00:00.0000000+03:00",
    Status: 0,
    WeldType: "Не назначено",
    Workpiece: "Не назначено",
    AngleOXMin: 45,
    AngleOXMax: 90,
    AngleOZMin: 45,
    AngleOZMax: 90,
    ArcLengthMin: 0,
    ArcLengthMax: 4,
    WeldingVelocityMin: 0,
    WeldingVelocityMax: 15,
    AngleOXChart: [],
    AngleOZChart: [],
    ArcLengthChart: [],
    WeldingVelocityChart: [],
  },
};

const studentsData: Student[] = [
  { id: 1, name: 'Тестов Тест Тестович', groupNumber: 'ehehe', login: 'testov', password: 'test123' },
  { id: 2, name: 'Иванов Иван Иванович', groupNumber: 'ПГ-01', login: 'ivanov', password: 'ivan123' },
  { id: 3, name: 'Петрова Анна Сергеевна', groupNumber: 'ПГ-02', login: 'petrova', password: 'anna456' },
  { id: 4, name: 'Сидоров Дмитрий Алексеевич', groupNumber: 'ПГ-01', login: 'sidorov', password: 'dmitry789' },
];

const worksData: Record<number, Work[]> = {
  1: [
    { id: 1, name: 'Кхе.', taskType: 'Тестирование', weldType: '-', workpiece: '-', date: 'Не начато', status: '-', grade: 'Прочитано', action: 'Прочитано' },
    { id: 2, name: 'Сварка (Практика)', taskType: 'Сварка (Практика)', weldType: 'Ручная дуговая сварка плавящимся электродом', workpiece: 'Угловое соединение', date: '2025-07-19', status: 'Завершено', grade: '4', action: 'Проверено', weldingTaskId: 101 },
  ],
  2: [
    { id: 3, name: 'Контрольная работа', taskType: 'Тестирование', weldType: '-', workpiece: '-', date: '2024-03-15', status: 'В процессе', grade: '-', action: 'В процессе' },
    { id: 4, name: 'Лабораторная работа', taskType: 'Сварка (Практика)', weldType: 'Аргонодуговая сварка', workpiece: 'Стыковое соединение', date: '2024-03-20', status: 'Завершено', grade: '5', action: 'Проверено', weldingTaskId: 102 },
  ],
  3: [
    { id: 5, name: 'Курсовая работа', taskType: 'Проект', weldType: '-', workpiece: '-', date: '2024-04-01', status: 'Не начато', grade: '-', action: 'Ожидает' },
  ],
  4: [
    { id: 6, name: 'Практическое задание', taskType: 'Сварка (Практика)', weldType: 'Ручная дуговая сварка', workpiece: 'Тавровое соединение', date: '2024-03-10', status: 'Завершено', grade: '3', action: 'Проверено', weldingTaskId: 103 },
  ],
};

interface NotificationItem {
  id: number;
  message: string;
  type: 'success' | 'error';
}

const loadTestsFromStorage = (): Test[] => {
  try {
    const saved = localStorage.getItem('welding_tests');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((test: any) => ({
        ...test,
        createdAt: new Date(test.createdAt)
      }));
    }
  } catch (error) {
    console.error('Ошибка загрузки тестов:', error);
  }
  return [];
};

const NotificationStack: React.FC<{
  notifications: NotificationItem[];
  gap?: number;
  topOffset?: number;
}> = ({ notifications, gap = 80, topOffset = 20 }) => {
  const [exitingIds, setExitingIds] = useState<Set<number>>(new Set());
  const prevNotificationsRef = useRef<NotificationItem[]>([]);

  useEffect(() => {
    const prevIds = new Set(prevNotificationsRef.current.map(n => n.id));
    const currentIds = new Set(notifications.map(n => n.id));

    prevIds.forEach(id => {
      if (!currentIds.has(id)) {
        setExitingIds(prev => new Set(prev).add(id));
        setTimeout(() => {
          setExitingIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(id);
            return newSet;
          });
        }, 300);
      }
    });

    prevNotificationsRef.current = notifications;
  }, [notifications]);

  const visibleNotifications = notifications.filter(n => !exitingIds.has(n.id));
  const notificationStyle = {
    marginTop: '49px',
  };

  return (
    <>
      {notifications.map((notification, index) => {
        const isExiting = exitingIds.has(notification.id);
        const visibleIndex = visibleNotifications.indexOf(notification);

        return (
          <div
            key={notification.id}
            style={{
              position: 'fixed',
              top: `${topOffset + (isExiting ? index : visibleIndex) * gap}px`,
              right: '20px',
              zIndex: 10000 - index,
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
              animation: isExiting ? 'slideOut 0.3s ease forwards' : 'slideIn 0.3s ease',
              transition: 'top 0.3s ease',
              opacity: isExiting ? 0 : 1,
              ...notificationStyle,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <span>{notification.message}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

const StudentsTable: React.FC<{
  students: Student[];
  selectedStudent: Student | null;
  onStudentClick: (student: Student) => void;
  onInfoClick: (student: Student) => void;
  onDeleteStudent: (studentId: number) => void;
}> = ({ students, selectedStudent, onStudentClick, onInfoClick, onDeleteStudent }) => {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
      <thead>
        <tr>
          <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>ФИО</th>
          <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Группа</th>
          <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Действия</th>
        </tr>
      </thead>
      <tbody>
        {students.map((student) => (
          <tr
            key={student.id}
            onClick={() => onStudentClick(student)}
            style={{
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backgroundColor: selectedStudent?.id === student.id ? COLORS.backgroundLight : 'transparent',
              borderLeft: selectedStudent?.id === student.id ? `3px solid ${COLORS.primary}` : '3px solid transparent'
            }}
            onMouseEnter={(e) => {
              if (selectedStudent?.id !== student.id) {
                e.currentTarget.style.backgroundColor = COLORS.documentHover;
              }
            }}
            onMouseLeave={(e) => {
              if (selectedStudent?.id !== student.id) {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderBottom: `1px solid ${COLORS.borderGray}` }}>{student.name}</td>
            <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderBottom: `1px solid ${COLORS.borderGray}` }}>{student.groupNumber}</td>
            <td style={{ textAlign: 'center', padding: '8px', borderBottom: `1px solid ${COLORS.borderGray}` }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  fill={COLORS.primary}
                  viewBox="0 0 16 16"
                  style={{ cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onInfoClick(student);
                  }}
                >
                  <path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm8.93 4.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM8 5.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2" />
                </svg>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill={COLORS.danger} viewBox="0 0 16 16" style={{ cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteStudent(student.id);
                  }}
                >
                  <path d="M11 1.5v1h3.5a.5.5 0 0 1 0 1h-.538l-.853 10.66A2 2 0 0 1 11.115 16h-6.23a2 2 0 0 1-1.994-1.84L2.038 3.5H1.5a.5.5 0 0 1 0-1H5v-1A1.5 1.5 0 0 1 6.5 0h3A1.5 1.5 0 0 1 11 1.5m-5 0v1h4v-1a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5M4.5 5.029l.5 8.5a.5.5 0 1 0 .998-.06l-.5-8.5a.5.5 0 1 0-.998.06m6.53-.528a.5.5 0 0 0-.528.47l-.5 8.5a.5.5 0 0 0 .998.058l.5-8.5a.5.5 0 0 0-.47-.528M8 4.5a.5.5 0 0 0-.5.5v8.5a.5.5 0 0 0 1 0V5a.5.5 0 0 0-.5-.5" />
                </svg>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const WorksTable: React.FC<{
  works: Work[];
  onViewWork: (work: Work) => void;
  onDeleteWork: (workId: number) => void;
}> = ({ works, onViewWork, onDeleteWork }) => {
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const getStatusStyle = (status: string) => {
    const styles: Record<string, { bg: string; color: string }> = {
      'Завершено': { bg: '#e8f5e9', color: COLORS.success },
      'В процессе': { bg: '#f3e5f5', color: COLORS.primary },
      'Не начато': { bg: '#fff3e0', color: '#e65100' },
    };
    const s = styles[status] || { bg: '#f5f5f5', color: '#666' };
    return { backgroundColor: s.bg, color: s.color, display: 'inline-block', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: '500' };
  };

  const handleDelete = (workId: number) => {
    if (deleteConfirm === workId) {
      onDeleteWork(workId);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(workId);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  return (
    <div style={{ overflowX: 'auto', width: '100%' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', minWidth: '1100px', userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10, userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>Наименование</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10, userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>Тип задания</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10, userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>Тип сварки</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10, userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>Заготовка</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10, userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>Дата</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10, userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>Статус</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10, userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>Оценка</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10, userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>Действия</th>
          </tr>
        </thead>
        <tbody>
          {works.map((work) => (
            <tr
              key={work.id}
              style={{ borderBottom: `1px solid ${COLORS.borderGray}`, transition: 'all 0.2s ease' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.documentHover; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}`, userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{work.name}</td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}`, userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{work.taskType}</td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', maxWidth: '200px', wordWrap: 'break-word', borderRight: `1px solid ${COLORS.borderGray}`, userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{work.weldType}</td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}`, userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{work.workpiece}</td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}`, userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>{work.date}</td>
              <td style={{ textAlign: 'center', padding: '8px', borderRight: `1px solid ${COLORS.borderGray}`, userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>
                <span style={getStatusStyle(work.status)}>{work.status}</span>
              </td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}`, userSelect: 'text', WebkitUserSelect: 'text', MozUserSelect: 'text', msUserSelect: 'text' }}>
                {work.grade}
              </td>
              <td style={{ textAlign: 'center', padding: '8px', userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}>
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', alignItems: 'center' }}>
                  <button
                    onClick={() => onViewWork(work)}
                    disabled={!work.weldingTaskId}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: work.weldingTaskId ? COLORS.primary : COLORS.textGray,
                      cursor: work.weldingTaskId ? 'pointer' : 'not-allowed',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: '500',
                      transition: 'all 0.2s ease',
                      opacity: work.weldingTaskId ? 1 : 0.5,
                      userSelect: 'none',
                      WebkitUserSelect: 'none',
                      MozUserSelect: 'none',
                      msUserSelect: 'none'
                    }}
                    onMouseEnter={(e) => {
                      if (work.weldingTaskId) {
                        e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    Посмотреть
                  </button>
                  <button
                    onClick={() => handleDelete(work.id)}
                    style={{
                      background: deleteConfirm === work.id ? COLORS.danger : 'none',
                      border: `1px solid ${COLORS.danger}`,
                      color: deleteConfirm === work.id ? COLORS.white : COLORS.danger,
                      cursor: 'pointer',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: '500',
                      transition: 'all 0.2s ease',
                      userSelect: 'none',
                      WebkitUserSelect: 'none',
                      MozUserSelect: 'none',
                      msUserSelect: 'none'
                    }}
                    onMouseEnter={(e) => {
                      if (deleteConfirm !== work.id) {
                        e.currentTarget.style.backgroundColor = '#fce4ec';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (deleteConfirm !== work.id) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    {deleteConfirm === work.id ? 'Подтвердить' : 'Удалить'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const AdminTasks: React.FC = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>(studentsData);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentWorks, setStudentWorks] = useState<Work[]>([]);
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const [isMaterialsOpen, setIsMaterialsOpen] = useState<boolean>(false);
  const [isTestsOpen, setIsTestsOpen] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<'tasks' | 'createTest' | 'viewTests' | 'docs' | 'pdfDocs' | 'videoDocs'>('tasks');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const nextNotificationId = { current: 0 };
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalStudent, setModalStudent] = useState<Student | null>(null);
  const [isNewStudentMode, setIsNewStudentMode] = useState<boolean>(false);

  const [allGroups, setAllGroups] = useState<string[]>(() => {
    const groups = students.map(s => s.groupNumber);
    return Array.from(new Set(groups));
  });

  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [isAssignTestModalOpen, setIsAssignTestModalOpen] = useState<boolean>(false);
  const [isWeldingModalOpen, setIsWeldingModalOpen] = useState<boolean>(false);
  const [selectedWeldingData, setSelectedWeldingData] = useState<WeldingTaskData | null>(null);
  const [selectedWorkForModal, setSelectedWorkForModal] = useState<Work | null>(null);
  const [currentGradeForWork, setCurrentGradeForWork] = useState<string>('');
  const [testsList, setTestsList] = useState<Test[]>([]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('completed_tests');
    localStorage.removeItem('test_history');
    navigate('/');
  };
  const handleInfoClick = (student: Student) => {
    setModalStudent(student);
    setIsNewStudentMode(false);
    setIsModalOpen(true);
  };
  const handleDeleteStudent = (studentId: number) => {
    setStudents(prevStudents => prevStudents.filter(s => s.id !== studentId));
    if (selectedStudent?.id === studentId) {
      setSelectedStudent(null);
      setStudentWorks([]);
    }
    showNotification('Обучающийся удален', 'success');
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
    const id = nextNotificationId.current;
    nextNotificationId.current = nextNotificationId.current + 1;
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  useEffect(() => {
    const tests = loadTestsFromStorage();
    setTestsList(tests);
  }, []);

  const handleStudentClick = (student: Student) => {
    setSelectedStudent(student);
    setStudentWorks(worksData[student.id] || []);
    setIsMaterialsOpen(false);
    setIsTestsOpen(false);
  };


  const handleAddStudent = () => {
    setModalStudent(null);
    setIsNewStudentMode(true);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalStudent(null);
    setIsNewStudentMode(false);
  };

  const sendToServer = (studentData: Student) => {
    console.log('📤 Отправка данных на сервер:', JSON.stringify(studentData, null, 2));

    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('✅ Данные успешно отправлены на сервер');
        resolve(true);
      }, 500);
    });
  };

  const handleSaveStudent = async (updatedStudent: Student) => {
    let savedStudent: Student;

    if (isNewStudentMode) {
      const newId = Math.max(...students.map(s => s.id), 0) + 1;
      const newStudent = { ...updatedStudent, id: newId };

      setStudents(prev => [...prev, newStudent]);
      savedStudent = newStudent;

      const updatedGroups = [...students.map(s => s.groupNumber), newStudent.groupNumber];
      setAllGroups(Array.from(new Set(updatedGroups)));

      console.log('Создан новый обучающийся:', newStudent);
    } else {
      setStudents(prevStudents =>
        prevStudents.map(student =>
          student.id === updatedStudent.id ? updatedStudent : student
        )
      );

      if (selectedStudent?.id === updatedStudent.id) {
        setSelectedStudent(updatedStudent);
      }

      savedStudent = updatedStudent;
      console.log('Обновлен обучающийся:', updatedStudent);
    }

    await sendToServer(savedStudent);

    console.log('Объект для отправки на бэкенд:', {
      student: savedStudent,
      timestamp: new Date().toISOString(),
      action: isNewStudentMode ? 'create' : 'update'
    });

    handleCloseModal();
  };

  const handleAddNewGroup = (newGroup: string) => {
    setAllGroups(prev => {
      if (!prev.includes(newGroup)) {
        console.log('📁 Добавлена новая группа:', newGroup);
        return [...prev, newGroup];
      }
      return prev;
    });
  };

  const handleButtonClick = (buttonName: string) => {
    if (buttonName === 'assignTask') {
      setIsAssignModalOpen(true);
    } else {
      setActiveButton(buttonName);
      console.log(`Нажата кнопка: ${buttonName}`);
      setTimeout(() => {
        setActiveButton(null);
      }, 2000);
    }
  };

  const handleAssignTask = (data: AssignmentData) => {
    console.log('Назначено задание для обучающихся:', data.selectedStudents);
    console.log('Параметры задания:', {
      weldType: data.weldType,
      weldMode: data.weldMode,
      workpiece: data.workpiece,
      selectedParams: data.selectedParams,
      weldBeyondLimit: data.weldBeyondLimit,
    });

    data.selectedStudents.forEach(student => {
      const newWork: Work = {
        id: Date.now() + student.id,
        name: `${data.weldMode} (${data.weldType})`,
        taskType: data.weldMode === 'Сварка (Обучение)' ? 'Обучение' : 'Практика',
        weldType: data.weldType,
        workpiece: data.workpiece,
        date: new Date().toLocaleDateString('ru-RU'),
        status: 'Не начато',
        grade: '-',
        action: 'Ожидает',
      };

      if (!worksData[student.id]) {
        worksData[student.id] = [];
      }
      worksData[student.id] = [...worksData[student.id], newWork];

      if (selectedStudent?.id === student.id) {
        setStudentWorks(prev => [...prev, newWork]);
      }
    });

    showNotification(`Задание назначено ${data.selectedStudents.length} обучающимся`, 'success');
  };

  const handleDeleteWork = (workId: number) => {
    if (selectedStudent) {
      const updatedWorks = studentWorks.filter(work => work.id !== workId);
      setStudentWorks(updatedWorks);

      if (worksData[selectedStudent.id]) {
        worksData[selectedStudent.id] = worksData[selectedStudent.id].filter(work => work.id !== workId);
      }

      showNotification('Работа удалена', 'success');
    }
  };

  const handleCloseAssignModal = () => {
    setIsAssignModalOpen(false);
  };

  const handleMaterialsToggle = () => {
    setIsMaterialsOpen(!isMaterialsOpen);
    setIsTestsOpen(false);
  };

  const handleTestsToggle = () => {
    setIsTestsOpen(!isTestsOpen);
    setIsMaterialsOpen(false);
  };

  const handleMaterialSelect = (materialType: string) => {
    console.log(`Выбран материал: ${materialType}`);
    setIsMaterialsOpen(false);

    if (materialType === 'Теоретические материалы') {
      setCurrentPage('pdfDocs');
    } else if (materialType === 'Видео материалы') {
      setCurrentPage('videoDocs');
    } else if (materialType === 'Изображения') {
      setCurrentPage('docs');
    }
  };

  const handleAddTest = () => {
    setCurrentPage('createTest');
    setIsTestsOpen(false);
  };

  const handleBackToTasks = () => {
    setCurrentPage('tasks');
    const updatedTests = loadTestsFromStorage();
    setTestsList(updatedTests);
  };

  const handleBackFromDocs = () => {
    setCurrentPage('tasks');
  };

  const handleBackFromPdfDocs = () => {
    setCurrentPage('tasks');
  };

  const handleBackFromVideoDocs = () => {
    setCurrentPage('tasks');
  };

  const handleViewTest = () => {
    setCurrentPage('viewTests');
    setIsTestsOpen(false);
  };

  const handleAssignTest = () => {
    setIsAssignTestModalOpen(true);
    setIsTestsOpen(false);
  };

  const handleCloseAssignTestModal = () => {
    setIsAssignTestModalOpen(false);
  };

  const handleAssignTestSubmit = (data: AssignTestData) => {
    console.log('📋 НАЗНАЧЕНИЕ ТЕСТА');
    console.log('Выбранный тест:', data.test);
    console.log('Выбранные группы:', data.groups);
    console.log('Выбранные обучающиеся:', data.students);

    const totalRecipients = data.students.length + data.groups.reduce((acc, g) => acc + 1, 0);
    showNotification(`Тест "${data.test?.title}" назначен ${totalRecipients} получателям`, 'success');

    setIsAssignTestModalOpen(false);
  };

  const handleRefreshHistory = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showNotification('Список истории обновлен', 'success');
    }, 1000);
  };

  const handleGradeChange = (workId: number, newGrade: string) => {
    if (selectedStudent) {
      const updatedWorks = studentWorks.map(work =>
        work.id === workId ? { ...work, grade: newGrade } : work
      );
      setStudentWorks(updatedWorks);

      if (worksData[selectedStudent.id]) {
        worksData[selectedStudent.id] = worksData[selectedStudent.id].map(work =>
          work.id === workId ? { ...work, grade: newGrade } : work
        );
      }

      console.log(`Оценка для работы ${workId} изменена на ${newGrade}`);
    }
  };

  const handleViewWorkDetails = (work: Work) => {
    setSelectedWorkForModal(work);
    setCurrentGradeForWork(work.grade);

    if (!work.weldingTaskId) {
      console.log('Для этой работы нет данных о сварке');
      alert('Данные о параметрах сварки пока не доступны');
      return;
    }

    const weldingData = weldingTasksData[work.weldingTaskId];

    if (weldingData) {
      setSelectedWeldingData(weldingData);
      setIsWeldingModalOpen(true);
    } else {
      console.error('Данные сварки не найдены для задачи:', work.weldingTaskId);
      alert('Данные о параметрах сварки не найдены');
    }
  };

  const handleApproveWork = (taskId: number, grade: string) => {
    console.log(`Утверждена работа ${taskId} с оценкой ${grade}`);
    if (selectedWorkForModal && selectedStudent) {
      handleGradeChange(selectedWorkForModal.id, grade);
    }
  };

  if (currentPage === 'createTest') {
    return <CreateTestPage onBack={handleBackToTasks} />;
  }

  if (currentPage === 'viewTests') {
    return <ViewTestPage onBack={handleBackToTasks} />;
  }

  if (currentPage === 'docs') {
    return <Docs onBack={handleBackFromDocs} />;
  }

  if (currentPage === 'pdfDocs') {
    return <PdfDocs onBack={handleBackFromPdfDocs} isAdmin={true} />;
  }

  if (currentPage === 'videoDocs') {
    return <PlayDocs onBack={handleBackFromVideoDocs} isAdmin={true} />;
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 24px)', width: '100%', fontFamily: 'sans-serif', backgroundColor: '#f5f5f5', padding: '12px', gap: '12px', position: 'relative', overflow: 'hidden' }}>
      <AssignTaskModal
        isOpen={isAssignModalOpen}
        onClose={handleCloseAssignModal}
        onSubmit={handleAssignTask}
        studentsList={students}
      />

      <AssignTestModal
        isOpen={isAssignTestModalOpen}
        onClose={handleCloseAssignTestModal}
        onSubmit={handleAssignTestSubmit}
        groups={allGroups.map((group, index) => ({ id: String(index + 1), name: group }))}
        students={students}
        tests={testsList}
      />

      <div style={{ width: '30%', minWidth: '280px', maxWidth: '450px', backgroundColor: COLORS.white, borderRadius: '12px', boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px 0 16px', display: 'flex', gap: '6px', borderBottom: `1px solid ${COLORS.borderGray}`, paddingBottom: '8px', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button
              onClick={handleAddStudent}
              style={{
                padding: '4px 10px',
                backgroundColor: activeButton === 'addStudent' ? COLORS.primary : COLORS.white,
                color: activeButton === 'addStudent' ? COLORS.white : COLORS.primary,
                border: `1.5px solid ${COLORS.primary}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: '500',
                transition: 'all 0.3s ease',
                fontFamily: 'inherit',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
              onMouseEnter={(e) => {
                if (activeButton !== 'addStudent') {
                  e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                }
              }}
              onMouseLeave={(e) => {
                if (activeButton !== 'addStudent') {
                  e.currentTarget.style.backgroundColor = COLORS.white;
                }
              }}
            >
              <span style={{ fontSize: '12px' }}>+</span> Добавить
            </button>

            <button
              onClick={() => handleButtonClick('assignTask')}
              style={{
                padding: '4px 10px',
                backgroundColor: activeButton === 'assignTask' ? COLORS.primary : COLORS.white,
                color: activeButton === 'assignTask' ? COLORS.white : COLORS.primary,
                border: `1.5px solid ${COLORS.primary}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: '500',
                transition: 'all 0.3s ease',
                fontFamily: 'inherit',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
              onMouseEnter={(e) => {
                if (activeButton !== 'assignTask') {
                  e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                }
              }}
              onMouseLeave={(e) => {
                if (activeButton !== 'assignTask') {
                  e.currentTarget.style.backgroundColor = COLORS.white;
                }
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
                <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z" />
              </svg>
              Назначить
            </button>

            <div style={{ position: 'relative' }}>
              <button
                onClick={handleTestsToggle}
                style={{
                  padding: '4px 10px',
                  backgroundColor: activeButton === 'testing' || isTestsOpen ? COLORS.primary : COLORS.white,
                  color: activeButton === 'testing' || isTestsOpen ? COLORS.white : COLORS.primary,
                  border: `1.5px solid ${COLORS.primary}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  fontFamily: 'inherit',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                onMouseEnter={(e) => {
                  if (activeButton !== 'testing' && !isTestsOpen) {
                    e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeButton !== 'testing' && !isTestsOpen) {
                    e.currentTarget.style.backgroundColor = COLORS.white;
                  }
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
                  <path d="M14.5 3a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5zm-13-1A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2z" />
                  <path d="M7 5.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 1 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0M7 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 0 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0" />
                </svg>
                Тесты
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    transform: isTestsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease'
                  }}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>

              {isTestsOpen && (
                <>
                  <div onClick={() => setIsTestsOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }} />
                  <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: '4px', backgroundColor: COLORS.white, borderRadius: '8px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)', border: `1px solid ${COLORS.borderGray}`, minWidth: '150px', zIndex: 1000, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px' }}>
                    <button onClick={handleAddTest} style={{ padding: '6px 12px', backgroundColor: COLORS.white, color: COLORS.secondary, border: `1.5px solid ${COLORS.secondary}`, borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '500', transition: 'all 0.2s ease', fontFamily: 'inherit', textAlign: 'center' }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondaryLight; e.currentTarget.style.transform = 'scale(1.02)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.white; e.currentTarget.style.transform = 'scale(1)'; }}>
                      Добавить тест
                    </button>
                    <button onClick={handleViewTest} style={{ padding: '6px 12px', backgroundColor: COLORS.white, color: COLORS.secondary, border: `1.5px solid ${COLORS.secondary}`, borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '500', transition: 'all 0.2s ease', fontFamily: 'inherit', textAlign: 'center' }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondaryLight; e.currentTarget.style.transform = 'scale(1.02)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.white; e.currentTarget.style.transform = 'scale(1)'; }}>
                      Посмотреть тест
                    </button>
                    <button onClick={handleAssignTest} style={{ padding: '6px 12px', backgroundColor: COLORS.white, color: COLORS.secondary, border: `1.5px solid ${COLORS.secondary}`, borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '500', transition: 'all 0.2s ease', fontFamily: 'inherit', textAlign: 'center' }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondaryLight; e.currentTarget.style.transform = 'scale(1.02)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.white; e.currentTarget.style.transform = 'scale(1)'; }}>
                      Назначить тест
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <button
            onClick={handleLogout}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              transition: 'all 0.2s',
              color: COLORS.primary,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.documentHover;
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.transform = 'scale(1)';
            }}
            title="Выйти"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              fill="currentColor"
              viewBox="0 0 16 16"
            >
              <path fillRule="evenodd" d="M6 12.5a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-8a.5.5 0 0 0-.5.5v2a.5.5 0 0 1-1 0v-2A1.5 1.5 0 0 1 6.5 2h8A1.5 1.5 0 0 1 16 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 5 12.5v-2a.5.5 0 0 1 1 0z" />
              <path fillRule="evenodd" d="M.146 8.354a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L1.707 7.5H10.5a.5.5 0 0 1 0 1H1.707l2.147 2.146a.5.5 0 0 1-.708.708z" />
            </svg>
          </button>
        </div>

        <div style={{ padding: '12px 16px 0 16px', flexShrink: 0 }}>
          <h2 style={{ fontSize: '14px', fontWeight: '600', color: COLORS.textGray, margin: 0 }}>Обучающиеся ({students.length})</h2>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '8px' }}>
          <StudentsTable
            students={students}
            selectedStudent={selectedStudent}
            onStudentClick={handleStudentClick}
            onInfoClick={handleInfoClick}
            onDeleteStudent={handleDeleteStudent}
          />
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: COLORS.white, borderRadius: '12px', boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)', overflow: 'hidden', minWidth: 0 }}>
        <div style={{ padding: '12px 16px', borderBottom: `1px solid ${COLORS.borderGray}`, backgroundColor: COLORS.white, flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <h2 style={{ fontSize: '14px', fontWeight: '600', color: COLORS.textGray, margin: 0 }}>
            {selectedStudent ? `Работы: ${selectedStudent.name}` : 'Работы обучающегося'}
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'center' }}>
            <div style={{ position: 'relative' }}>
              <div
                onClick={handleMaterialsToggle}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  transition: 'background-color 0.2s ease',
                  color: COLORS.secondary,
                  fontWeight: '500',
                  fontSize: '13px'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondaryLight; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <span>Учебные материалы</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    transform: isMaterialsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease'
                  }}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>

              {isMaterialsOpen && (
                <>
                  <div onClick={() => setIsMaterialsOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }} />
                  <div style={{ position: 'absolute', top: '100%', right: 0, left: 'auto', marginTop: '4px', backgroundColor: COLORS.white, borderRadius: '8px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)', border: `1px solid ${COLORS.borderGray}`, minWidth: '200px', zIndex: 1000, overflow: 'hidden' }}>
                    <div onClick={() => handleMaterialSelect('Теоретические материалы')} style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '13px', color: '#333', transition: 'all 0.2s ease', borderBottom: `1px solid ${COLORS.borderGray}` }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; e.currentTarget.style.transform = 'translateX(4px)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.transform = 'translateX(0)'; }}>
                      Теоретические материалы
                    </div>
                    <div onClick={() => handleMaterialSelect('Видео материалы')} style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '13px', color: '#333', transition: 'all 0.2s ease', borderBottom: `1px solid ${COLORS.borderGray}` }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; e.currentTarget.style.transform = 'translateX(4px)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.transform = 'translateX(0)'; }}>
                      Видео материалы
                    </div>
                    <div onClick={() => handleMaterialSelect('Изображения')} style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '13px', color: '#333', transition: 'all 0.2s ease' }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; e.currentTarget.style.transform = 'translateX(4px)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.transform = 'translateX(0)'; }}>
                      Изображения
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
          {selectedStudent ? (
            studentWorks.length > 0 ? (
              <WorksTable
                works={studentWorks}
                onViewWork={handleViewWorkDetails}
                onDeleteWork={handleDeleteWork}
              />
            ) : (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: COLORS.textGray, fontSize: '12px' }}>
                <p>Нет работ</p>
              </div>
            )
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: COLORS.textGray, fontSize: '12px' }}>
              <p>Выберите обучающегося</p>
            </div>
          )}
        </div>
      </div>

      <StudentModal
        student={modalStudent}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveStudent}
        existingGroups={allGroups}
        onAddNewGroup={handleAddNewGroup}
        isNewStudent={isNewStudentMode}
      />

      <WeldingDetailsModal
        isOpen={isWeldingModalOpen}
        onClose={() => {
          setIsWeldingModalOpen(false);
          setSelectedWeldingData(null);
          setSelectedWorkForModal(null);
        }}
        data={selectedWeldingData}
        studentName={selectedStudent?.name}
        workName={selectedWorkForModal?.name}
        currentGrade={currentGradeForWork}
        onGradeChange={(newGrade) => {
          if (selectedWorkForModal && selectedStudent) {
            handleGradeChange(selectedWorkForModal.id, newGrade);
            setCurrentGradeForWork(newGrade);
          }
        }}
        onApprove={(taskId, grade) => {
          handleApproveWork(taskId, grade);
        }}
      />

      <NotificationStack notifications={notifications} topOffset={70} />

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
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
        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(100%);
            opacity: 0;
          }
        }
        body {
          overflow: hidden;
          margin: 0;
          padding: 0;
        }
        * {
          box-sizing: border-box;
        }
      `}</style>
    </div>
  );
};

export default AdminTasks;