import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

// Register fonts
if (pdfFonts && pdfFonts.pdfMake && pdfFonts.pdfMake.vfs) {
  pdfMake.vfs = pdfFonts.pdfMake.vfs;
} else if (pdfFonts && pdfFonts.vfs) {
  pdfMake.vfs = pdfFonts.vfs;
}

/**
 * Generates a PDF as ArrayBuffer from HTML content (rich text).
 * Parses HTML from ReactQuill and converts to pdfmake document definition.
 */
export async function generatePdf(htmlContent) {
  const content = parseHtmlToPdfMake(htmlContent);

  const docDefinition = {
    pageSize: 'A4',
    pageMargins: [72, 72, 72, 72],
    content: content,
    defaultStyle: {
      font: 'Roboto',
      fontSize: 12,
      lineHeight: 1.4,
    },
    styles: {
      heading1: { fontSize: 22, bold: true, margin: [0, 0, 0, 10] },
      heading2: { fontSize: 18, bold: true, margin: [0, 0, 0, 8] },
      heading3: { fontSize: 15, bold: true, margin: [0, 0, 0, 6] },
    },
  };

  return new Promise((resolve, reject) => {
    try {
      const pdfDoc = pdfMake.createPdf(docDefinition);
      pdfDoc.getBlob((blob) => {
        blob.arrayBuffer().then(resolve).catch(reject);
      });
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Parse HTML to pdfmake content array.
 * Handles: bold, italic, underline, headings, lists, alignment, images.
 */
function parseHtmlToPdfMake(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const body = doc.body;
  const content = [];

  for (const node of body.children) {
    const result = processNode(node);
    if (Array.isArray(result)) {
      content.push(...result);
    } else if (result) {
      content.push(result);
    }
  }

  return content.length > 0 ? content : [{ text: '' }];
}

function processNode(node) {
  const tag = node.tagName?.toLowerCase();

  // Headings
  if (tag === 'h1') {
    return { text: getInlineContent(node), style: 'heading1' };
  }
  if (tag === 'h2') {
    return { text: getInlineContent(node), style: 'heading2' };
  }
  if (tag === 'h3') {
    return { text: getInlineContent(node), style: 'heading3' };
  }

  // Paragraph
  if (tag === 'p') {
    const inlineContent = getInlineContent(node);
    if (inlineContent.length === 0 || (inlineContent.length === 1 && inlineContent[0].text === '')) {
      return { text: ' ', margin: [0, 4, 0, 4] };
    }
    const align = getAlignment(node);
    return { text: inlineContent, alignment: align, margin: [0, 2, 0, 4] };
  }

  // Lists
  if (tag === 'ol' || tag === 'ul') {
    const items = [];
    for (const li of node.children) {
      if (li.tagName?.toLowerCase() === 'li') {
        items.push({ text: getInlineContent(li) });
      }
    }
    if (tag === 'ul') {
      return { ul: items, margin: [0, 4, 0, 8] };
    }
    return { ol: items, margin: [0, 4, 0, 8] };
  }

  // Blockquote
  if (tag === 'blockquote') {
    return {
      text: getInlineContent(node),
      margin: [20, 4, 0, 8],
      italics: true,
      color: '#555555',
    };
  }

  // Fallback
  return { text: getInlineContent(node), margin: [0, 2, 0, 4] };
}

function getInlineContent(node) {
  const parts = [];

  function walkNode(n, styles = {}) {
    if (n.nodeType === Node.TEXT_NODE) {
      const text = n.textContent;
      if (text) {
        const part = { text };
        if (styles.bold) part.bold = true;
        if (styles.italic) part.italics = true;
        if (styles.underline) part.decoration = 'underline';
        if (styles.strike) part.decoration = 'lineThrough';
        if (styles.color) part.color = styles.color;
        if (styles.fontSize) part.fontSize = styles.fontSize;
        parts.push(part);
      }
      return;
    }

    if (n.nodeType !== Node.ELEMENT_NODE) return;

    const tag = n.tagName.toLowerCase();

    // Image — embed as base64 if possible
    if (tag === 'img') {
      const src = n.getAttribute('src');
      if (src && src.startsWith('data:')) {
        parts.push({
          image: src,
          width: Math.min(parseInt(n.getAttribute('width') || '400'), 450),
          margin: [0, 8, 0, 8],
        });
      } else {
        parts.push({ text: '[Image]', italics: true, color: '#999999' });
      }
      return;
    }

    const newStyles = { ...styles };
    if (tag === 'strong' || tag === 'b') newStyles.bold = true;
    if (tag === 'em' || tag === 'i') newStyles.italic = true;
    if (tag === 'u') newStyles.underline = true;
    if (tag === 's' || tag === 'del') newStyles.strike = true;

    // Check for color style
    if (n.style?.color) {
      newStyles.color = n.style.color;
    }

    // Size classes
    if (n.classList?.contains('ql-size-huge')) newStyles.fontSize = 20;
    else if (n.classList?.contains('ql-size-large')) newStyles.fontSize = 16;
    else if (n.classList?.contains('ql-size-small')) newStyles.fontSize = 9;

    for (const child of n.childNodes) {
      walkNode(child, newStyles);
    }
  }

  for (const child of node.childNodes) {
    walkNode(child);
  }

  return parts;
}

function getAlignment(node) {
  const style = node.getAttribute('style') || '';
  if (style.includes('text-align: center') || node.classList?.contains('ql-align-center')) return 'center';
  if (style.includes('text-align: right') || node.classList?.contains('ql-align-right')) return 'right';
  if (style.includes('text-align: justify') || node.classList?.contains('ql-align-justify')) return 'justify';
  return 'left';
}
