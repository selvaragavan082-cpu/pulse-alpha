import Tesseract from 'tesseract.js';

const MONTH_MAP = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  sept: '09',
  oct: '10',
  nov: '11',
  dec: '12',
};

const isValidIsoDate = (isoStr) => {
  const [y, m, d] = isoStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
};

const extractDatesFromText = (text) => {
  const found = new Set();

  // 1. DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  const dmyRegex = /\b(0?[1-9]|[12][0-9]|3[01])[\/\-.](0?[1-9]|1[0-2])[\/\-.]((?:19|20)\d{2})\b/g;
  let match;
  while ((match = dmyRegex.exec(text)) !== null) {
    const iso = `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
    if (isValidIsoDate(iso)) found.add(iso);
  }

  // 2. YYYY-MM-DD or YYYY/MM/DD
  const ymdRegex = /\b((?:19|20)\d{2})[\/\-.](0?[1-9]|1[0-2])[\/\-.](0?[1-9]|[12][0-9]|3[01])\b/g;
  while ((match = ymdRegex.exec(text)) !== null) {
    const iso = `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
    if (isValidIsoDate(iso)) found.add(iso);
  }

  // 3. DD MMM YYYY (e.g., 15 AUG 2032, 04-Jan-2029)
  const textMonthRegex =
    /\b(0?[1-9]|[12][0-9]|3[01])[\s\-\/.]+(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s\-\/.,]+((?:19|20)\d{2})\b/gi;
  while ((match = textMonthRegex.exec(text)) !== null) {
    const monthNum = MONTH_MAP[match[2].toLowerCase()];
    if (monthNum) {
      const iso = `${match[3]}-${monthNum}-${match[1].padStart(2, '0')}`;
      if (isValidIsoDate(iso)) found.add(iso);
    }
  }

  return Array.from(found).sort();
};

const detectDocumentTitle = (upperText) => {
  if (upperText.includes('DRIVING') || upperText.includes('LICENCE') || upperText.includes('LICENSE')) {
    return 'Driving License';
  }
  if (upperText.includes('PASSPORT')) return 'Passport';
  if (upperText.includes('INSURANCE') || upperText.includes('POLICY')) return 'Insurance Policy';
  if (upperText.includes('REGISTRATION') || upperText.includes('VEHICLE')) return 'Vehicle RC';
  if (upperText.includes('CERTIFICATE')) return 'Certificate';
  return '';
};

export const scanDocumentImage = async (imageDataUrl, onProgress) => {
  const result = await Tesseract.recognize(imageDataUrl, 'eng', {
    logger: (info) => {
      if (info.status === 'recognizing text' && onProgress) {
        onProgress(Math.round(info.progress * 100));
      }
    },
  });

  const rawText = result.data.text || '';
  const lines = rawText.split(/\r?\n/);

  // Priority 1: Check lines containing validity / expiry keywords
  const expiryKeywordRegex = /(valid|validity|upto|till|exp|expiry|expires|thru|due)/i;
  const keywordDates = [];

  lines.forEach((line, idx) => {
    if (expiryKeywordRegex.test(line)) {
      const combined = `${line} ${lines[idx + 1] || ''}`;
      keywordDates.push(...extractDatesFromText(combined));
    }
  });

  // Priority 2: Fallback to the latest date found on the document (ignores DOB & past issue dates)
  const allDates = extractDatesFromText(rawText);
  const pickedDates = keywordDates.length > 0 ? keywordDates.sort() : allDates;
  const detectedExpiryDate = pickedDates.length > 0 ? pickedDates[pickedDates.length - 1] : '';

  const suggestedTitle = detectDocumentTitle(rawText.toUpperCase());

  return {
    expiryDate: detectedExpiryDate,
    suggestedTitle,
    allDates,
  };
};