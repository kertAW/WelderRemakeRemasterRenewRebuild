import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import AdminTasks from './pages/AdminTasks';
import UserTasks from './pages/UserTasks';
import Docs from './pages/Docs';
import PlayDocs from './pages/PlayDocs';
import PdfDocs from './pages/PdfDocs'; // Импортируем компонент PDF

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin/tasks" element={<AdminTasks />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/pdf-docs" element={<PdfDocs />} /> {/* Маршрут для PDF */}
        <Route path="/play-docs" element={<PlayDocs />} />

        <Route path="/user/tasks" element={<UserTasks />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;