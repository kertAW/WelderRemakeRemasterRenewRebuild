import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import AdminTasks from './pages/AdminTasks';
import UserTasks from './pages/UserTasks';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/admin/tasks" element={<AdminTasks />} />

        <Route path="/user/tasks" element={<UserTasks />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;