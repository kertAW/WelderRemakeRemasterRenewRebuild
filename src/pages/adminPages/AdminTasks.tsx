import React, { useState } from 'react';
import StudentModal from '../../components/StudentModal';
import AssignTaskModal, { AssignmentData } from '../../components/AssignTaskModal';

const COLORS = {
  primary: '#7b61ff',
  secondary: '#8a2be2',
  secondaryLight: 'rgba(138, 43, 226, 0.2)',
  textGray: '#666',
  borderGray: '#e0e0e0',
  backgroundLight: '#f5f0ff',
  white: '#ffffff',
  documentHover: '#f0eef9',
  danger: '#dc3545',
} as const;

interface Student {
  id: number;
  name: string;
  groupNumber: string;
  login?: string;
  password?: string;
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
}

// логины и пароли студентов
const studentsData: Student[] = [
  { id: 1, name: 'Тестов Тест Тестович', groupNumber: 'ehehe', login: 'testov', password: 'test123' },
  { id: 2, name: 'Иванов Иван Иванович', groupNumber: 'ПГ-01', login: 'ivanov', password: 'ivan123' },
  { id: 3, name: 'Петрова Анна Сергеевна', groupNumber: 'ПГ-02', login: 'petrova', password: 'anna456' },
  { id: 4, name: 'Сидоров Дмитрий Алексеевич', groupNumber: 'ПГ-01', login: 'sidorov', password: 'dmitry789' },
];

const worksData: Record<number, Work[]> = {
  1: [
    { id: 1, name: 'Кхе.', taskType: 'Тестирование', weldType: '-', workpiece: '-', date: 'Не начато', status: '-', grade: 'Прочитано', action: 'Прочитано' },
    { id: 2, name: 'Сварка (Практика)', taskType: 'Сварка (Практика)', weldType: 'Ручная дуговая сварка плавящимся электродом', workpiece: 'Угловое соединение', date: '-', status: 'Не начато', grade: '-', action: 'Прочитано' },
  ],
  2: [
    { id: 3, name: 'Контрольная работа', taskType: 'Тестирование', weldType: '-', workpiece: '-', date: '2024-03-15', status: 'В процессе', grade: '-', action: 'В процессе' },
    { id: 4, name: 'Лабораторная работа', taskType: 'Сварка (Практика)', weldType: 'Аргонодуговая сварка', workpiece: 'Стыковое соединение', date: '2024-03-20', status: 'Завершено', grade: '85', action: 'Проверено' },
  ],
  3: [
    { id: 5, name: 'Курсовая работа', taskType: 'Проект', weldType: '-', workpiece: '-', date: '2024-04-01', status: 'Не начато', grade: '-', action: 'Ожидает' },
  ],
  4: [
    { id: 6, name: 'Практическое задание', taskType: 'Сварка (Практика)', weldType: 'Ручная дуговая сварка', workpiece: 'Тавровое соединение', date: '2024-03-10', status: 'Завершено', grade: '92', action: 'Проверено' },
  ],
};

const StudentsTable: React.FC<{
  students: Student[];
  selectedStudent: Student | null;
  onStudentClick: (student: Student) => void;
  onInfoClick: (student: Student) => void;
}> = ({ students, selectedStudent, onStudentClick, onInfoClick }) => {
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
                  <path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm8.93 4.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM8 5.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2"/>
                </svg>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill={COLORS.danger} viewBox="0 0 16 16" style={{ cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    console.log(`Удалить студента: ${student.name}`);
                  }}
                >
                  <path d="M11 1.5v1h3.5a.5.5 0 0 1 0 1h-.538l-.853 10.66A2 2 0 0 1 11.115 16h-6.23a2 2 0 0 1-1.994-1.84L2.038 3.5H1.5a.5.5 0 0 1 0-1H5v-1A1.5 1.5 0 0 1 6.5 0h3A1.5 1.5 0 0 1 11 1.5m-5 0v1h4v-1a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5M4.5 5.029l.5 8.5a.5.5 0 1 0 .998-.06l-.5-8.5a.5.5 0 1 0-.998.06m6.53-.528a.5.5 0 0 0-.528.47l-.5 8.5a.5.5 0 0 0 .998.058l.5-8.5a.5.5 0 0 0-.47-.528M8 4.5a.5.5 0 0 0-.5.5v8.5a.5.5 0 0 0 1 0V5a.5.5 0 0 0-.5-.5"/>
                </svg>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const WorksTable: React.FC<{ works: Work[] }> = ({ works }) => {
  const getStatusStyle = (status: string) => {
    const styles: Record<string, { bg: string; color: string }> = {
      'Завершено': { bg: '#e8f5e9', color: '#388e3c' },
      'В процессе': { bg: '#f3e5f5', color: COLORS.primary },
      'Не начато': { bg: '#fff3e0', color: '#f57c00' },
    };
    const s = styles[status] || { bg: '#f5f5f5', color: '#666' };
    return { backgroundColor: s.bg, color: s.color, display: 'inline-block', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: '500' };
  };

  return (
    <div style={{ overflowX: 'auto', width: '100%' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', minWidth: '1000px' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Наименование</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Тип задания</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Тип сварки</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Заготовка</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Дата</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Статус</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, borderRight: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Оценка</th>
            <th style={{ textAlign: 'center', padding: '8px', backgroundColor: '#fafafa', color: COLORS.textGray, fontWeight: '600', borderBottom: `1px solid ${COLORS.borderGray}`, position: 'sticky', top: 0, zIndex: 10 }}>Действие</th>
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
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}` }}>{work.name}</td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}` }}>{work.taskType}</td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', maxWidth: '200px', wordWrap: 'break-word', borderRight: `1px solid ${COLORS.borderGray}` }}>{work.weldType}</td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}` }}>{work.workpiece}</td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}` }}>{work.date}</td>
              <td style={{ textAlign: 'center', padding: '8px', borderRight: `1px solid ${COLORS.borderGray}` }}>
                <span style={getStatusStyle(work.status)}>{work.status}</span>
              </td>
              <td style={{ textAlign: 'center', padding: '8px', color: '#333', borderRight: `1px solid ${COLORS.borderGray}` }}>{work.grade}</td>
              <td style={{ textAlign: 'center', padding: '8px' }}>
                <button
                  style={{ background: 'none', border: 'none', color: COLORS.primary, cursor: 'pointer', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', transition: 'all 0.2s ease' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.backgroundLight; e.currentTarget.style.transform = 'scale(1.05)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  {work.action === 'Прочитано' ? '[Прочитано]' : work.action}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const AdminTasks: React.FC = () => {
  const [students, setStudents] = useState<Student[]>(studentsData);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentWorks, setStudentWorks] = useState<Work[]>([]);
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const [isMaterialsOpen, setIsMaterialsOpen] = useState<boolean>(false);
  const [isTestsOpen, setIsTestsOpen] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalStudent, setModalStudent] = useState<Student | null>(null);
  const [isNewStudentMode, setIsNewStudentMode] = useState<boolean>(false);
  
  const [allGroups, setAllGroups] = useState<string[]>(() => {
    const groups = students.map(s => s.groupNumber);
    return Array.from(new Set(groups));
  });

  // Состояния для модального окна назначения задания
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);

  const handleStudentClick = (student: Student) => {
    setSelectedStudent(student);
    setStudentWorks(worksData[student.id] || []);
    setIsMaterialsOpen(false);
    setIsTestsOpen(false);
  };

  const handleInfoClick = (student: Student) => {
    setModalStudent(student);
    setIsNewStudentMode(false);
    setIsModalOpen(true);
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
      
      console.log('Создан новый студент:', newStudent);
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
      console.log('Обновлен студент:', updatedStudent);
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
    console.log('Назначено задание для студентов:', data.selectedStudents);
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
  };

  const handleTestAction = (action: string) => {
    console.log(`Действие с тестом: ${action}`);
    setIsTestsOpen(false);
  };

  const handleRefreshHistory = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', fontFamily: 'sans-serif', backgroundColor: '#f5f5f5', padding: '12px', gap: '12px' }}>
      <AssignTaskModal
        isOpen={isAssignModalOpen}
        onClose={handleCloseAssignModal}
        onSubmit={handleAssignTask}
        studentsList={students}
      />

      <div style={{ width: '450px', minWidth: '450px', backgroundColor: COLORS.white, borderRadius: '12px', boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px 0 16px', display: 'flex', gap: '6px', borderBottom: `1px solid ${COLORS.borderGray}`, paddingBottom: '8px' }}>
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
              <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z"/>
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
                <path d="M14.5 3a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5zm-13-1A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2z"/>
                <path d="M7 5.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 1 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0M7 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 0 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0"/>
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
                  <button onClick={() => handleTestAction('добавить тест')} style={{ padding: '6px 12px', backgroundColor: COLORS.white, color: COLORS.secondary, border: `1.5px solid ${COLORS.secondary}`, borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '500', transition: 'all 0.2s ease', fontFamily: 'inherit', textAlign: 'center' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondaryLight; e.currentTarget.style.transform = 'scale(1.02)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.white; e.currentTarget.style.transform = 'scale(1)'; }}>
                    Добавить тест
                  </button>
                  <button onClick={() => handleTestAction('посмотреть тест')} style={{ padding: '6px 12px', backgroundColor: COLORS.white, color: COLORS.secondary, border: `1.5px solid ${COLORS.secondary}`, borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '500', transition: 'all 0.2s ease', fontFamily: 'inherit', textAlign: 'center' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondaryLight; e.currentTarget.style.transform = 'scale(1.02)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.white; e.currentTarget.style.transform = 'scale(1)'; }}>
                    Посмотреть тест
                  </button>
                  <button onClick={() => handleTestAction('назначить тест')} style={{ padding: '6px 12px', backgroundColor: COLORS.white, color: COLORS.secondary, border: `1.5px solid ${COLORS.secondary}`, borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '500', transition: 'all 0.2s ease', fontFamily: 'inherit', textAlign: 'center' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLORS.secondaryLight; e.currentTarget.style.transform = 'scale(1.02)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.white; e.currentTarget.style.transform = 'scale(1)'; }}>
                    Назначить тест
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div style={{ padding: '12px 16px 0 16px', flexShrink: 0 }}>
          <h2 style={{ fontSize: '14px', fontWeight: '600', color: COLORS.textGray, margin: 0 }}>Студенты ({students.length})</h2>
        </div>
        
        <div style={{ flex: 1, overflow: 'auto', padding: '8px' }}>
          <StudentsTable 
            students={students} 
            selectedStudent={selectedStudent} 
            onStudentClick={handleStudentClick}
            onInfoClick={handleInfoClick}
          />
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: COLORS.white, borderRadius: '12px', boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: `1px solid ${COLORS.borderGray}`, backgroundColor: COLORS.white, flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '14px', fontWeight: '600', color: COLORS.textGray, margin: 0 }}>
            {selectedStudent ? `Работы: ${selectedStudent.name}` : 'Работы студента'}
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'center' }}>
            <button
              onClick={handleRefreshHistory}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'none',
                border: 'none',
                color: COLORS.secondary,
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '500',
                transition: 'all 0.2s ease',
                fontFamily: 'inherit'
              }}
              onMouseEnter={(e) => {
                if (!isRefreshing) {
                  e.currentTarget.style.backgroundColor = COLORS.secondaryLight;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="14" 
                height="14" 
                fill="currentColor" 
                viewBox="0 0 16 16"
                style={{ animation: isRefreshing ? 'spin 1s linear infinite' : 'none' }}
              >
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z"/>
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
              </svg>
              <span>Обновить список истории</span>
            </button>
            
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
              <WorksTable works={studentWorks} />
            ) : (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: COLORS.textGray, fontSize: '12px' }}>
                <p>Нет работ</p>
              </div>
            )
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: COLORS.textGray, fontSize: '12px' }}>
              <p>Выберите студента</p>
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

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default AdminTasks;