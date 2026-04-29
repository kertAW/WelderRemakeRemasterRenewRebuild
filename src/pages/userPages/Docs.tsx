import React, { useState, useCallback, useEffect, useRef } from 'react';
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
  const [zoom, setZoom] = useState(100);
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setZoom(100);
    setImagePosition({ x: 0, y: 0 });
  }, [selectedDocument?.id]);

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


  const handleZoomIn = () => {
    setZoom(prev => {
      const newZoom = Math.min(prev + 10, 300);
      if (newZoom <= 100) {
        setImagePosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  };

  const handleZoomOut = () => {
    setZoom(prev => {
      const newZoom = Math.max(prev - 10, 10);
      if (newZoom <= 100) {
        setImagePosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  };

  const handleZoomReset = () => {
    setZoom(100);
    setImagePosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 100) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - imagePosition.x,
        y: e.clientY - imagePosition.y
      });
      e.preventDefault();
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 100) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      setImagePosition({ x: newX, y: newY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };


  useEffect(() => {
    if (zoom <= 100) {
      setImagePosition({ x: 0, y: 0 });
    }
  }, [zoom]);


  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const delta = e.deltaY > 0 ? -10 : 10;
    setZoom(prev => {
      const newZoom = Math.max(10, Math.min(300, prev + delta));
      if (newZoom <= 100) {
        setImagePosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  }, []);


  useEffect(() => {
    const container = imageContainerRef.current;
    if (!container) return;

    const preventScroll = (e: WheelEvent) => {
      e.preventDefault();
    };

    container.addEventListener('wheel', preventScroll, { passive: false });

    return () => {
      container.removeEventListener('wheel', preventScroll);
    };
  }, []);

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontFamily: 'sans-serif'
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
        fontFamily: 'sans-serif',
        flexDirection: 'column'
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
      overflow: 'hidden'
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
        overflow: 'hidden'
      }}>

        {selectedDocument && (
          <div style={{
            padding: '10px 20px',
            borderBottom: `1px solid ${COLORS.borderGray}`,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: '#fafafa',
            flexShrink: 0
          }}>
            <button
              onClick={handleZoomOut}
              style={{
                padding: '6px 12px',
                backgroundColor: COLORS.white,
                color: COLORS.primary,
                border: `1px solid ${COLORS.primary}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'all 0.2s',
                minWidth: '36px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.backgroundLight}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = COLORS.white}
            >
              −
            </button>
            
            <span style={{ 
              fontSize: '14px', 
              fontWeight: '500', 
              color: COLORS.primary,
              minWidth: '60px',
              textAlign: 'center'
            }}>
              {zoom}%
            </span>
            
            <button
              onClick={handleZoomIn}
              style={{
                padding: '6px 12px',
                backgroundColor: COLORS.white,
                color: COLORS.primary,
                border: `1px solid ${COLORS.primary}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'all 0.2s',
                minWidth: '36px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.backgroundLight}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = COLORS.white}
            >
              +
            </button>
            
            <button
              onClick={handleZoomReset}
              style={{
                padding: '6px 12px',
                backgroundColor: COLORS.white,
                color: COLORS.textGray,
                border: `1px solid ${COLORS.borderGray}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                transition: 'all 0.2s',
                marginLeft: '8px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.backgroundLight}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = COLORS.white}
            >
              Сбросить
            </button>

            <span style={{ 
              fontSize: '11px', 
              color: COLORS.textGray,
              marginLeft: '8px'
            }}>
              (колесико мыши для зума)
            </span>
          </div>
        )}


        <div
          ref={imageContainerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            minHeight: 0,
            backgroundColor: '#e8e8e8',
            cursor: zoom > 100 ? (isDragging ? 'grabbing' : 'grab') : 'default',
            position: 'relative',
            touchAction: 'none'
          }}
        >
          {selectedDocument ? (
            !imageError[selectedDocument.id] ? (
              <div
                style={{
                  transform: `translate(${imagePosition.x}px, ${imagePosition.y}px) scale(${zoom / 100})`,
                  transformOrigin: 'center center',
                  transition: zoom <= 100 ? 'transform 0.3s ease' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  maxWidth: zoom <= 100 ? '100%' : 'none',
                  maxHeight: zoom <= 100 ? '100%' : 'none',
                  width: '100%',
                  height: '100%'
                }}
              >
                <img
                  ref={imageRef}
                  src={selectedDocument.imagePath}
                  alt={selectedDocument.title}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    pointerEvents: 'none',
                    userSelect: 'none',
                    WebkitUserSelect: 'none'
                  }}
                  draggable={false}
                  onError={() => handleImageError(selectedDocument.id)}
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
            )
          ) : (
            <div style={{
              color: COLORS.textGray,
              textAlign: 'center'
            }}>
              <p>Выберите изображение из списка слева</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        body {
          overflow: hidden;
          margin: 0;
          padding: 0;
        }
        
        .docs-container {
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default Docs;