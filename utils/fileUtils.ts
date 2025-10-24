
// This is a global variable from the pdf.js CDN script in index.html
declare const pdfjsLib: any;

/**
 * Extracts text from a given file (PDF or TXT).
 * @param file The file to process.
 * @returns A promise that resolves with the extracted text content.
 */
export const extractTextFromFile = async (file: File): Promise<string> => {
  if (file.type === 'application/pdf') {
    return extractTextFromPdf(file);
  } else if (file.type.startsWith('text/')) {
    return extractTextFromTxt(file);
  } else {
    throw new Error(`Unsupported file type: ${file.type}`);
  }
};

const extractTextFromTxt = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      resolve(event.target?.result as string);
    };
    reader.onerror = (error) => {
      reject(error);
    };
    reader.readAsText(file);
  });
};

const extractTextFromPdf = async (file: File): Promise<string> => {
  const fileReader = new FileReader();

  return new Promise((resolve, reject) => {
    fileReader.onload = async function () {
      try {
        const typedarray = new Uint8Array(this.result as ArrayBuffer);
        const pdf = await pdfjsLib.getDocument(typedarray).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          fullText += textContent.items.map((item: any) => item.str).join(' ');
          fullText += '\n'; // Add a newline between pages
        }
        resolve(fullText);
      } catch (error) {
        reject(new Error('Failed to parse PDF file.'));
      }
    };
    
    fileReader.onerror = () => {
        reject(new Error('Failed to read the file.'));
    };

    fileReader.readAsArrayBuffer(file);
  });
};
