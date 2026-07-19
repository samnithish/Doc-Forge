import { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType } from 'docx';

/**
 * Generates a DOCX file as ArrayBuffer from HTML content (rich text).
 * Parses HTML from ReactQuill and converts to docx elements.
 */
export async function generateDocx(htmlContent) {
  const paragraphs = parseHtmlToDocx(htmlContent);

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const arrayBuffer = await blob.arrayBuffer();
  return arrayBuffer;
}

/**
 * Parse HTML string into docx Paragraph/TextRun elements.
 * Handles: bold, italic, underline, strike, headings, lists, images, alignment.
 */
function parseHtmlToDocx(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const body = doc.body;
  const paragraphs = [];

  for (const node of body.children) {
    const result = processNode(node);
    if (Array.isArray(result)) {
      paragraphs.push(...result);
    } else if (result) {
      paragraphs.push(result);
    }
  }

  return paragraphs.length > 0 ? paragraphs : [new Paragraph({})];
}

function processNode(node) {
  const tag = node.tagName?.toLowerCase();

  // Headings
  if (['h1', 'h2', 'h3'].includes(tag)) {
    const level = tag === 'h1' ? HeadingLevel.HEADING_1
      : tag === 'h2' ? HeadingLevel.HEADING_2
      : HeadingLevel.HEADING_3;
    return new Paragraph({
      heading: level,
      children: getTextRuns(node),
      spacing: { after: 200 },
    });
  }

  // Paragraphs
  if (tag === 'p') {
    const align = getAlignment(node);
    const runs = getTextRuns(node);
    if (runs.length === 0) {
      return new Paragraph({ spacing: { after: 100 } });
    }
    return new Paragraph({
      children: runs,
      alignment: align,
      spacing: { after: 120 },
    });
  }

  // Lists
  if (tag === 'ol' || tag === 'ul') {
    const items = [];
    for (const li of node.children) {
      if (li.tagName?.toLowerCase() === 'li') {
        items.push(new Paragraph({
          children: getTextRuns(li),
          bullet: tag === 'ul' ? { level: 0 } : undefined,
          numbering: tag === 'ol' ? { reference: 'default-numbering', level: 0 } : undefined,
          spacing: { after: 80 },
        }));
      }
    }
    return items;
  }

  // Blockquote
  if (tag === 'blockquote') {
    const runs = getTextRuns(node);
    return new Paragraph({
      children: runs,
      indent: { left: 720 },
      spacing: { after: 120 },
    });
  }

  // Fallback — treat as paragraph
  return new Paragraph({
    children: getTextRuns(node),
    spacing: { after: 120 },
  });
}

function getTextRuns(node) {
  const runs = [];

  function walkNode(n, styles = {}) {
    if (n.nodeType === Node.TEXT_NODE) {
      const text = n.textContent;
      if (text) {
        runs.push(new TextRun({
          text,
          bold: styles.bold || false,
          italics: styles.italic || false,
          underline: styles.underline ? {} : undefined,
          strike: styles.strike || false,
          color: styles.color || undefined,
          size: styles.size || 24,
          font: 'Calibri',
        }));
      }
      return;
    }

    if (n.nodeType !== Node.ELEMENT_NODE) return;

    const tag = n.tagName.toLowerCase();

    // Image
    if (tag === 'img') {
      // Skip images in docx for now (complex — needs base64 fetch)
      runs.push(new TextRun({ text: '[Image]', italics: true, color: '999999' }));
      return;
    }

    // Build new styles based on tag
    const newStyles = { ...styles };
    if (tag === 'strong' || tag === 'b') newStyles.bold = true;
    if (tag === 'em' || tag === 'i') newStyles.italic = true;
    if (tag === 'u') newStyles.underline = true;
    if (tag === 's' || tag === 'del') newStyles.strike = true;

    // Check inline styles
    const el = n;
    if (el.style?.color) {
      newStyles.color = el.style.color.replace('#', '').replace('rgb(', '').replace(')', '');
    }

    // Size from class
    if (el.classList?.contains('ql-size-huge')) newStyles.size = 36;
    else if (el.classList?.contains('ql-size-large')) newStyles.size = 30;
    else if (el.classList?.contains('ql-size-small')) newStyles.size = 20;

    for (const child of n.childNodes) {
      walkNode(child, newStyles);
    }
  }

  for (const child of node.childNodes) {
    walkNode(child);
  }

  return runs;
}

function getAlignment(node) {
  const align = node.classList?.contains('ql-align-center') ? AlignmentType.CENTER
    : node.classList?.contains('ql-align-right') ? AlignmentType.RIGHT
    : node.classList?.contains('ql-align-justify') ? AlignmentType.JUSTIFIED
    : AlignmentType.LEFT;
  // Also check style attribute
  const style = node.getAttribute('style') || '';
  if (style.includes('text-align: center')) return AlignmentType.CENTER;
  if (style.includes('text-align: right')) return AlignmentType.RIGHT;
  if (style.includes('text-align: justify')) return AlignmentType.JUSTIFIED;
  return align;
}
