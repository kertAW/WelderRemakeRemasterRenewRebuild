import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import AdminTasks from './pages/AdminTasks';
import UserTasks from './pages/UserTasks';
import Docs from './pages/Docs';
import PdfDocs from './pages/PdfDocs';
import PlayDocs from './pages/PlayDocs';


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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;