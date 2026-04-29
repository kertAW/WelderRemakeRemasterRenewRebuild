import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { showGlobalNotification } from '../../App';


export interface PDFDocument {
  id: number;
  title: string;
  pdfPath: string;
  type: string;
  date: string;
  fileName: string;
}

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
  danger: '#dc3545',
  success: '#28a745',
  warning: '#ffc107',
} as const;

interface DocsPdfProps {
  onBack?: () => void;
  isAdmin?: boolean;
}

const DocsPdf: React.FC<DocsPdfProps> = ({ onBack, isAdmin = false }) => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<PDFDocument[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<PDFDocument | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const handleAddDocument = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf';
    input.multiple = true;
    
    input.onchange = (event) => {
      const files = (event.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        console.log('Выбраны PDF файлы:', files);
        
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          
          const fullPath = (file as any).path || file.webkitRelativePath || file.name;
          
          showGlobalNotification(`Выбран файл: ${fullPath}`, 'success');
          console.log(`Файл ${i + 1}: ${fullPath}`);
          
          const fileUrl = URL.createObjectURL(file);
          
          const newDoc: PDFDocument = {
            id: documents.length + i + 1,
            title: file.name.replace(/\.pdf$/i, ''),
            pdfPath: fileUrl,
            type: 'PDF Документ',
            date: new Date().toLocaleDateString('ru-RU'),
            fileName: file.name
          };
          
          setDocuments(prev => [...prev, newDoc]);
          if (i === 0 && documents.length === 0) {
            setSelectedDocument(newDoc);
          }
        }
      }
    };
    
    input.click();
  };

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        setIsLoading(true);
        
        const pdfModules = import.meta.glob('/src/assets/theoryPdf/*.pdf', {
          eager: true,
          query: '?url',
          import: 'default'
        });
        
        const pdfPaths = Object.keys(pdfModules);
        
        if (pdfPaths.length === 0) {
          console.warn('No PDF files found in src/assets/theoryPdf');
          setIsLoading(false);
          return;
        }
        
        const loadedDocuments: PDFDocument[] = pdfPaths.map((path, index) => {
          const fileName = path.split('/').pop() || '';
          const pdfUrl = pdfModules[path] as string;
          
          const title = fileName
            .replace(/\.pdf$/i, '')
            .replace(/-/g, ' ')
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());
          
          return {
            id: index + 1,
            title: title,
            pdfPath: pdfUrl,
            type: 'PDF Документ',
            date: new Date().toLocaleDateString('ru-RU'),
            fileName: fileName
          };
        });
        
        setDocuments(loadedDocuments);
        if (loadedDocuments.length > 0) {
          setSelectedDocument(loadedDocuments[0]);
        }
      } catch (error) {
        console.error('Error loading PDF documents:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDocuments();
  }, []);

  const handleDocumentSelect = useCallback((doc: PDFDocument) => {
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
        <p>Загрузка PDF документов...</p>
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
              padding: '5px 10px',
              borderRadius: '5px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.documentHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            ←
          </button>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: COLORS.primary, margin: 0 }}>
            PDF Документы ({documents.length})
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
                transition: 'all 0.2s',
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
          padding: '12px 20px',
          borderBottom: `1px solid ${COLORS.borderGray}`,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          backgroundColor: COLORS.white,
          flexShrink: 0
        }}>
          {isAdmin && (
            <button
              onClick={handleAddDocument}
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
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(123, 97, 255, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = COLORS.white;
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
              </svg>
              Добавить PDF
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
                backgroundColor: '#f0f0f0',
                borderRadius: '12px'
              }}>
                <iframe
                  src={selectedDocument.pdfPath}
                  title={selectedDocument.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    borderRadius: '12px'
                  }}
                />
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
              <p>Выберите PDF документ из списка слева</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocsPdf;