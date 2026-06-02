const pdfParse = require('pdf-parse');

/**
 * Extracts raw text content from a PDF Buffer
 * @param {Buffer} pdfBuffer - The uploaded file binary buffer
 * @returns {Promise<Object>} - Contains parsed text and document stats
 */
const parsePdf = async (pdfBuffer) => {
  try {
    const data = await pdfParse(pdfBuffer);
    
    // Clean and trim the extracted text
    let cleanText = data.text
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s*\n/g, '\n\n')
      .trim();

    return {
      text: cleanText,
      pages: data.numpages,
      info: data.info,
      wordCount: cleanText ? cleanText.split(/\s+/).length : 0,
      charCount: cleanText.length
    };
  } catch (error) {
    console.error('Error parsing PDF buffer:', error);
    throw new Error('Failed to parse PDF document. Please check if the file is corrupted or scan-only.');
  }
};

module.exports = {
  parsePdf
};
