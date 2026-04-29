import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './Home';
import AdminTasks from './pages/adminPages/AdminTasks';
import UserTasks from './pages/userPages/UserTasks';
import Docs from './pages/userPages/Docs';
import PdfDocs from './pages/userPages/PdfDocs';
import PlayDocs from './pages/userPages/PlayDocs';
import TestPage from './pages/userPages/TestPage';
import TaskPage from './pages/userPages/TaskPage';
import { Notification } from './components/Notification';


let globalShowNotification: ((message: string, type?: 'success' | 'error') => void) | null = null;

export const showGlobalNotification = (message: string, type: 'success' | 'error' = 'success') => {
  console.log('showGlobalNotification called:', message, type);
  if (globalShowNotification) {
    globalShowNotification(message, type);
  } else {
    console.warn('globalShowNotification not initialized yet');
  }
};


const GlobalErrorHandler: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    globalShowNotification = (message: string, type: 'success' | 'error' = 'success') => {
      console.log('Setting notification:', message, type);
      setNotification({ message, type });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled Promise Rejection:', event.reason);
      let errorMessage = 'Произошла ошибка';
      
      if (event.reason instanceof Error) {
        errorMessage = event.reason.message;
      } else if (typeof event.reason === 'string') {
        errorMessage = event.reason;
      }
      
      setNotification({ message: errorMessage, type: 'error' });
    };

    const handleError = (event: ErrorEvent) => {
      console.error('Global Error:', event.error);
      let errorMessage = 'Произошла ошибка';
      
      if (event.error instanceof Error) {
        errorMessage = event.error.message;
      } else if (event.message) {
        errorMessage = event.message;
      }
      
      setNotification({ message: errorMessage, type: 'error' });
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
      globalShowNotification = null;
    };
  }, []);

  return (
    <>
      {children}
      {notification && (
        <Notification 
          message={notification.message} 
          type={notification.type}
        />
      )}
    </>
  );
};

function App() {
  useEffect(() => {
    const disableContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };
    
    document.addEventListener('contextmenu', disableContextMenu);
    
    return () => {
      document.removeEventListener('contextmenu', disableContextMenu);
    };
  }, []);
  return (
    <Router>
      <GlobalErrorHandler>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin/tasks" element={<AdminTasks />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/play-docs" element={<PlayDocs />} />
          <Route path="/pdf-docs" element={<PdfDocs />} /> 
          <Route path="/user/tasks" element={<UserTasks />} />
          <Route path="/user/tests" element={<TestPage />} />
          <Route path="/user/task-page" element={<TaskPage />} /> 
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </GlobalErrorHandler>
    </Router>
  );
   
}

export default App;