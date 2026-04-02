const fs = require('fs');
const path = require('path');

export function getDocumentsList() {
  const docsPath = path.join(process.cwd(), 'public', 'Итоговые отрисованные');
  
  try {
    const files = fs.readdirSync(docsPath);
    const imageFiles = files.filter(file => 
      /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
    );
    
    return imageFiles;
  } catch (error) {
    console.error('Ошибка при чтении папки:', error);
    return [];
  }
}