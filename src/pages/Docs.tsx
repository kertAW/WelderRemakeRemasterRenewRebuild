import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CloseButton from '../components/CloseButton';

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

export interface Document {
  id: number;
  title: string;
  imagePath: string;
  type: string;
  date: string;
  fileName: string;
}

interface DocsProps {
  onBack?: () => void;
}

const Docs: React.FC<DocsProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [imageError, setImageError] = useState<Record<number, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        setIsLoading(true);
        
        const imageModules = import.meta.glob('/src/assets/theoryImg/*.{jpg,jpeg,png,gif,webp,svg}', {
          eager: true,
          import: 'default'
        });
        
        const imagePaths = Object.keys(imageModules);
        
        if (imagePaths.length === 0) {
          console.warn('No images found in src/assets/theoryImg');
          setIsLoading(false);
          return;
        }
        
        const loadedDocuments: Document[] = imagePaths.map((path, index) => {
          const fileName = path.split('/').pop() || '';
          const imageUrl = imageModules[path] as string;
          
          const title = fileName
            .replace(/\.(jpg|jpeg|png|gif|webp|svg)$/i, '')
            .replace(/-/g, ' ')
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());
          
          return {
            id: index + 1,
            title: title,
            imagePath: imageUrl,
            type: 'Изображение',
            date: new Date().toLocaleDateString('ru-RU'),
            fileName: fileName
          };
        });
        
        setDocuments(loadedDocuments);
        if (loadedDocuments.length > 0) {
          setSelectedDocument(loadedDocuments[0]);
        }
      } catch (error) {
        console.error('Error loading documents:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDocuments();
  }, []);

  const handleDocumentSelect = useCallback((doc: Document) => {
    setSelectedDocument(doc);
    setImageError(prev => ({ ...prev, [doc.id]: false }));
  }, []);

  const handleImageError = useCallback((docId: number) => {
    setImageError(prev => ({ ...prev, [docId]: true }));
  }, []);

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontFamily: 'sans-serif',
        position: 'relative'
      }}>
        <CloseButton />
        <p>Загрузка документов...</p>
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
        fontFamily: 'sans-serif',
        flexDirection: 'column',
        position: 'relative'
      }}>
        <CloseButton />
        <div style={{ 
          textAlign: 'center',
          padding: '40px',
          backgroundColor: COLORS.backgroundLight,
          borderRadius: '12px',
          color: COLORS.textGray
        }}>
          <p>Нет документов</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: COLORS.primary,
              color: 'white',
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
    <>
      <CloseButton />
      <div style={{ 
        display: 'flex', 
        height: '100vh', 
        width: '100%',
        fontFamily: 'sans-serif',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{
          width: '300px',
          minWidth: '300px',
          backgroundColor: COLORS.sidebarBg,
          borderRight: `1px solid ${COLORS.borderGray}`,
          display: 'flex',
          flexDirection: 'column',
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
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: COLORS.primary, margin: 0 }}>
              Изображения ({documents.length})
            </h2>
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
                
              </div>
            ))}
          </div>
        </div>

        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          padding: '20px',
          backgroundColor: COLORS.white,
          overflow: 'auto'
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
                minHeight: 0
              }}>
                {!imageError[selectedDocument.id] ? (
                  <img
                    src={selectedDocument.imagePath}
                    alt={selectedDocument.title}
                    style={{
                      width: '100%',
                      height: 'auto',
                      maxHeight: 'calc(100vh - 120px)',
                      objectFit: 'contain',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    onError={() => handleImageError(selectedDocument.id)}
                  />
                ) : (
                  <div style={{
                    textAlign: 'center',
                    padding: '40px',
                    backgroundColor: COLORS.backgroundLight,
                    borderRadius: '12px',
                    color: COLORS.textGray
                  }}>
                    <p>Изображение не найдено: {selectedDocument.fileName}</p>
                  </div>
                )}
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
              <p>Выберите изображение из списка слева</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Docs;