import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { showGlobalNotification } from '../../App';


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
  success: '#28a745',
  danger: '#dc3545',
  warning: '#ffc107',
} as const;

export interface VideoDocument {
  id: number;
  title: string;
  videoPath: string;
  type: string;
  date: string;
  fileName: string;
}

interface PlayDocsProps {
  onBack?: () => void;
  isAdmin?: boolean;
}

const PlayDocs: React.FC<PlayDocsProps> = ({ onBack, isAdmin = false }) => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<VideoDocument[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<VideoDocument | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const handleAddVideo = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.mp4,.webm,.ogg,.mov,.avi';
    input.multiple = true;

    input.onchange = (event) => {
      const files = (event.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        console.log('Выбраны видео файлы:', files);

        for (let i = 0; i < files.length; i++) {
          const file = files[i];

          const fullPath = (file as any).path || file.webkitRelativePath || file.name;

          showGlobalNotification(`Выбран файл: ${fullPath}`, 'success');
          console.log(`Файл ${i + 1}: ${fullPath}`);

          const videoUrl = URL.createObjectURL(file);

          const newVideo: VideoDocument = {
            id: documents.length + i + 1,
            title: file.name.replace(/\.(mp4|webm|ogg|mov|avi)$/i, ''),
            videoPath: videoUrl,
            type: 'Видео',
            date: new Date().toLocaleDateString('ru-RU'),
            fileName: file.name
          };

          setDocuments(prev => [...prev, newVideo]);
          if (i === 0 && documents.length === 0) {
            setSelectedDocument(newVideo);
          }
        }
      }
    };

    input.click();
  };

  useEffect(() => {
    const loadVideos = async () => {
      try {
        setIsLoading(true);

        const videoModules = import.meta.glob('/src/assets/theoryVideo/*.{mp4,webm,ogg}', {
          eager: true,
          query: '?url',
          import: 'default'
        });

        const videoPaths = Object.keys(videoModules);

        if (videoPaths.length === 0) {
          console.warn('No video files found in src/assets/theoryVideo');
          setIsLoading(false);
          return;
        }

        const loadedDocuments: VideoDocument[] = videoPaths.map((path, index) => {
          const fileName = path.split('/').pop() || '';
          const videoUrl = videoModules[path] as string;

          const title = fileName
            .replace(/\.(mp4|webm|ogg)$/i, '')
            .replace(/-/g, ' ')
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());

          return {
            id: index + 1,
            title: title,
            videoPath: videoUrl,
            type: 'Видео',
            date: new Date().toLocaleDateString('ru-RU'),
            fileName: fileName
          };
        });

        setDocuments(loadedDocuments);
        if (loadedDocuments.length > 0) {
          setSelectedDocument(loadedDocuments[0]);
        }
      } catch (error) {
        console.error('Error loading videos:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadVideos();
  }, []);

  const handleDocumentSelect = useCallback((doc: VideoDocument) => {
    setSelectedDocument(doc);
  }, []);

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100%',
        fontFamily: 'sans-serif',
        position: 'fixed',
        top: 0,
        left: 0,
        backgroundColor: '#f5f5f5'
      }}>
        <p>Загрузка видео...</p>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100%',
        fontFamily: 'sans-serif',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '40px',
          backgroundColor: COLORS.backgroundLight,
          borderRadius: '12px',
          color: COLORS.textGray
        }}>
          <p>Нет видео файлов</p>
          <p style={{ fontSize: '12px', marginTop: '8px' }}>
            Положите видео файлы в папку: <strong>src/assets/theoryVideo</strong>
          </p>
          {isAdmin && (
            <button
              onClick={handleAddVideo}
              style={{
                marginTop: '20px',
                padding: '10px 20px',
                backgroundColor: COLORS.white,
                color: COLORS.primary,
                border: `1.5px solid ${COLORS.primary}`,
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500',
                marginRight: '10px',
              }}
            >
              + Добавить видео
            </button>
          )}
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: COLORS.primary,
              color: COLORS.white,
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Обновить
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100%',
      fontFamily: 'sans-serif',
      backgroundColor: '#f5f5f5',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden'
    }}>
      <div style={{
        width: '300px',
        minWidth: '300px',
        backgroundColor: COLORS.sidebarBg,
        borderRight: `1px solid ${COLORS.borderGray}`,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '20px',
          borderBottom: `1px solid ${COLORS.borderGray}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexShrink: 0
        }}>
          <button
            onClick={handleBack}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: COLORS.textGray,
              padding: '5px',
              borderRadius: '5px',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.documentHover}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            ←
          </button>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: COLORS.primary, margin: 0 }}>
            Видео ({documents.length})
          </h2>
        </div>

        <div style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '10px'
        }}>
          {documents.map((doc) => (
            <div
              key={doc.id}
              onClick={() => handleDocumentSelect(doc)}
              style={{
                padding: '15px',
                marginBottom: '8px',
                borderRadius: '10px',
                backgroundColor: selectedDocument?.id === doc.id ? COLORS.backgroundLight : 'transparent',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
                borderLeft: selectedDocument?.id === doc.id ? `3px solid ${COLORS.primary}` : '3px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (selectedDocument?.id !== doc.id) {
                  e.currentTarget.style.backgroundColor = COLORS.documentHover;
                }
              }}
              onMouseLeave={(e) => {
                if (selectedDocument?.id !== doc.id) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <div style={{ fontWeight: '500', marginBottom: '5px', color: COLORS.primary }}>
                {doc.title}
              </div>
              <div style={{ fontSize: '11px', color: COLORS.textGray }}>
                {doc.type} • {doc.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: COLORS.white,
        height: '100%',
        overflow: 'hidden'
      }}>
        <div style={{
          width: '100%',
          display: 'flex',
          marginLeft: '86%',
          padding: '12px 20px',
          borderBottom: `1px solid ${COLORS.borderGray}`,
          backgroundColor: COLORS.white,
          flexShrink: 0
        }}>
          {isAdmin && (
            <button
              onClick={handleAddVideo}
              style={{
                padding: '6px 14px',
                backgroundColor: COLORS.white,
                color: COLORS.primary,
                border: `1.5px solid ${COLORS.primary}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: '500',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: 'inherit'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = COLORS.backgroundLight;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = COLORS.white;
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
              </svg>
              Добавить видео
            </button>
          )}
        </div>

        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'auto',
          padding: '20px',
          backgroundColor: '#f0f0f0',
          minHeight: 0
        }}>
          {selectedDocument ? (
            <div style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center'
            }}>
              <div style={{
                width: '100%',
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'auto',
                minHeight: 0,
                backgroundColor: '#000',
                borderRadius: '12px'
              }}>
                <video
                  key={selectedDocument.videoPath}
                  controls
                  autoPlay
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    borderRadius: '12px'
                  }}
                >
                  <source
                    src={selectedDocument.videoPath}
                    type={`video/${selectedDocument.fileName.split('.').pop()}`}
                  />
                  Ваш браузер не поддерживает видео тег.
                </video>
              </div>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              color: COLORS.textGray
            }}>
              <p>Выберите видео из списка слева</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlayDocs;