import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/userPages/Home';
import AdminTasks from './pages/adminPages/AdminTasks';
import UserTasks from './pages/userPages/UserTasks';
import Docs from './pages/userPages/Docs';
import PdfDocs from './pages/userPages/PdfDocs';
import PlayDocs from './pages/userPages/PlayDocs';

import TestPage from './pages/userPages/TestPage';
// TODO: добавить страницу
// import TaskPage from './pages/userPages/TaskPage';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin/tasks" element={<AdminTasks />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/play-docs" element={<PlayDocs />} />
        <Route path="/pdf-docs" element={<PdfDocs />} /> 
        <Route path="/user/tasks" element={<UserTasks />} />

        <Route path="/user/tests" element={<TestPage />} />
        
        // TODO: добавить маршрут
        {/* <Route path="/user/task-page" element={<TaskPage />} /> Добавляем маршрут для TaskPage */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;