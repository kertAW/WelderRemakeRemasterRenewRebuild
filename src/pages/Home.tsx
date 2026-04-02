import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Notification } from '../components/Notification.jsx';
import CloseButton from '../components/CloseButton';

export default function Home() {
  const navigate = useNavigate();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [language, setLanguage] = useState('ru'); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    if (!login || !password) {
      setError('Заполните все поля');
      setIsLoading(false);
      return;
    }

    const testCredentials = {
      'admin': { password: 'admin', role: 'admin', name: 'Администратор' },
      'test': { password: 'test', role: 'user', name: 'Обычный пользователь' },
    };

    await new Promise(resolve => setTimeout(resolve, 1000));

    const user = testCredentials[login];
    if (user && user.password === password) {
      localStorage.setItem('user', JSON.stringify({
        email: login,
        role: user.role,
        name: user.name
      }));
      setSuccessMessage(`Вы вошли в систему`);
      setTimeout(() => {
        if (user.role === 'admin') {
          navigate('/admin/tasks');
        } else {
          navigate('/user/tasks');
        }
      }, 1500);
    } else {
      setError('Неверный логин или пароль');
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: 'calc(100vh - 80px)',
      backgroundColor: '#fafafa',
      position: 'relative'
    }}>
      {/* CloseButton с указанием, чтобы не блокировал взаимодействие с формой */}
      <div style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 1000 }}>
        <CloseButton />
      </div>
      
      <Notification message={successMessage} type="success" />
      <Notification message={error} type="error" />

      <div style={{
        position: 'relative', 
        background: 'white',
        padding: '40px',
        borderRadius: '20px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        width: '100%',
        maxWidth: '360px'
      }}>
        <div style={{
          position: 'absolute',
          top: '-60px',
          right: '20px',
          zIndex: 10
        }}>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              width: '120px',
              background: 'none',
              padding: '10px 12px',
              height: '40px',
              borderRadius: '12px',
              border: 'none',
              fontSize: '16px',
              cursor: 'pointer',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          >
            <option value="ru">Russian</option>
            <option value="en">English</option>
          </select>
        </div>

        <h1 style={{
          textAlign: 'start',
          marginBottom: '8px',
          color: '#111',
          fontSize: '28px',
          fontWeight: '300',
          fontFamily: 'sans-serif'
        }}>Вход</h1>

        <div style={{
          height: '3px',
          backgroundColor: '#9d00ff',
          marginBottom: '32px',
          borderRadius: '2px',
          width: '20%'
        }} />

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '24px' }}>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              style={{
                width: '100%',
                padding: '14px',
                height: '50px',
                border: `1px solid #d9d9d9`,
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
              placeholder="Логин"
              required
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '14px',
                height: '50px',
                border: `1px solid #d9d9d9`,
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
              placeholder="Пароль"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: '#9d00ff',
              color: '#fff',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              borderColor: '#9d00ff',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1,
              height: '50px'
            }}
          >
            Войти
          </button>
        </form>
      </div>
    </div>
  );
}