import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';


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

  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const zoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 5));
  };

  const zoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  };

  const resetZoom = () => {
    setZoomLevel(1);
    setImagePosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - imagePosition.x,
        y: e.clientY - imagePosition.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging && zoomLevel > 1) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      setImagePosition({ x: newX, y: newY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      zoomIn();
    } else if (e.deltaY > 0) {
      zoomOut();
    }
  };

  useEffect(() => {
    resetZoom();
  }, [selectedDocument]);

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
        width: '100%',
        fontFamily: 'sans-serif',
        position: 'fixed',
        top: 0,
        left: 0,
        backgroundColor: '#f5f5f5'
      }}>
        <p>Загрузка изображений...</p>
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
          <p>Нет изображений</p>
          <p style={{ fontSize: '12px', marginTop: '8px' }}>
            Положите изображения в папку: <strong>src/assets/theoryImg</strong>
          </p>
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
            Изображения ({documents.length})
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
              display: 'flex',
              gap: '10px',
              padding: '10px 20px',
              backgroundColor: '#f0f0f0',
              alignItems: 'center',
              flexShrink: 0,
              justifyContent: 'center',
              borderBottom: `1px solid ${COLORS.borderGray}`
            }}>
              <button
                onClick={zoomOut}
                disabled={zoomLevel <= 0.5}
                style={{
                  padding: '8px 12px',
                  backgroundColor: zoomLevel <= 0.5 ? '#ccc' : COLORS.primary,
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: zoomLevel <= 0.5 ? 'not-allowed' : 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  transition: 'all 0.2s'
                }}
                title="Уменьшить"
              >
                −
              </button>

              <span style={{
                minWidth: '80px',
                textAlign: 'center',
                fontSize: '14px',
                fontWeight: '500',
                color: COLORS.textGray
              }}>
                {Math.round(zoomLevel * 100)}%
              </span>

              <button
                onClick={zoomIn}
                disabled={zoomLevel >= 5}
                style={{
                  padding: '8px 12px',
                  backgroundColor: zoomLevel >= 5 ? '#ccc' : COLORS.primary,
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: zoomLevel >= 5 ? 'not-allowed' : 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  transition: 'all 0.2s'
                }}
                title="Увеличить"
              >
                +
              </button>

              <button
                onClick={resetZoom}
                style={{
                  padding: '8px 12px',
                  backgroundColor: COLORS.secondary,
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  transition: 'all 0.2s'
                }}
                title="Сбросить масштаб"
              >
                Сброс
              </button>

              {zoomLevel > 1 && (
                <span style={{
                  fontSize: '11px',
                  color: COLORS.textGray,
                  marginLeft: '10px'
                }}>
                  🖱️ Зажмите для перемещения
                </span>
              )}
            </div>

            <div style={{
              width: '100%',
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'auto',
              minHeight: 0,
              backgroundColor: '#f0f0f0',
              cursor: zoomLevel > 1 ? 'grab' : 'default',
              position: 'relative'
            }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onWheel={handleWheel}
            >
              {!imageError[selectedDocument.id] ? (
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  <img
                    src={selectedDocument.imagePath}
                    alt={selectedDocument.title}
                    style={{
                      transform: `scale(${zoomLevel}) translate(${imagePosition.x / zoomLevel}px, ${imagePosition.y / zoomLevel}px)`,
                      transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                      maxWidth: '100%',
                      maxHeight: '100%',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      cursor: zoomLevel > 1 ? 'grab' : 'default'
                    }}
                    onError={() => handleImageError(selectedDocument.id)}
                    draggable={false}
                  />
                </div>
              ) : (
                <div style={{
                  textAlign: 'center',
                  padding: '40px',
                  backgroundColor: COLORS.backgroundLight,
                  borderRadius: '12px',
                  color: COLORS.textGray
                }}>
                  <p>Изображение не найдено</p>
                </div>
              )}
            </div>
            <div style={{
              padding: '10px',
              fontSize: '11px',
              color: COLORS.textGray,
              textAlign: 'center',
              flexShrink: 0,
              borderTop: `1px solid ${COLORS.borderGray}`,
              backgroundColor: '#fafafa'
            }}>
              💡 Колесико мыши для масштабирования | {zoomLevel > 1 ? '🖱️ Зажмите левую кнопку мыши для перемещения' : 'Увеличьте изображение для перемещения'}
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
  );
};

export default Docs;