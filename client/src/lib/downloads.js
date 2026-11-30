/**
 * Shared client-side artifact helpers for valid PDF 1.4 generation,
 * structured wallet pass downloads, and deterministic rotating QR bit matrices.
 */

const toPrintableAscii = (value = '') =>
  String(value)
    .replace(/[^\x20-\x7E\r\n]/g, (ch) => {
      if (ch === '•' || ch === '·') return '-';
      if (ch === '×') return 'x';
      if (ch === '→') return '->';
      if (ch === '–' || ch === '—') return '-';
      return ' ';
    })
    .trim();

const escapePdfLiteral = (text) =>
  text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

const wrapPdfLine = (text, maxChars = 84) => {
  const clean = toPrintableAscii(text);
  if (!clean) return [''];
  const words = clean.split(/\s+/);
  const wrapped = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) wrapped.push(current);
      current = word.slice(0, maxChars);
    }
  }
  if (current) wrapped.push(current);
  return wrapped;
};

/**
 * Generates a valid single-page PDF 1.4 binary buffer (`Uint8Array`) with exact xref offsets.
 */
export function buildValidPdfBytes({ title = 'EventSphere Document', subtitle = '', lines = [] }) {
  const ops = ['BT'];
  let y = 744;

  const pushTextOp = (font, size, text, x = 50, stepY = 16) => {
    if (y < 52) return;
    ops.push(`/${font} ${size} Tf`);
    ops.push(`1 0 0 1 ${x} ${y} Tm`);
    ops.push(`(${escapePdfLiteral(text)}) Tj`);
    y -= stepY;
  };

  pushTextOp('F2', 16, toPrintableAscii(title).slice(0, 72), 50, 22);
  if (subtitle) {
    pushTextOp('F1', 10, toPrintableAscii(subtitle).slice(0, 92), 50, 18);
  }
  pushTextOp('F1', 9, `Generated: ${new Date().toISOString()}`, 50, 20);

  for (const rawLine of lines) {
    const wrapped = wrapPdfLine(rawLine, 84);
    for (const segment of wrapped) {
      if (y < 52) break;
      pushTextOp('F1', 10, segment, 50, 14);
    }
    if (y < 52) break;
  }
  ops.push('ET');

  const streamContent = ops.join('\n');
  const encoder = new TextEncoder();
  const streamLen = encoder.encode(streamContent).length;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  const header = '%PDF-1.4\n';
  let body = '';
  const offsets = [0];
  let cursor = encoder.encode(header).length;

  for (const obj of objects) {
    offsets.push(cursor);
    body += obj;
    cursor += encoder.encode(obj).length;
  }

  const xrefOffset = cursor;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return encoder.encode(header + body + xref + trailer);
}

function triggerBlobDownload(blob, filename) {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadPdfDocument({ filename, title, subtitle, lines }) {
  const bytes = buildValidPdfBytes({ title, subtitle, lines });
  const safeName = String(filename || 'EventSphere-Document.pdf').replace(/\.txt$/i, '.pdf');
  const finalName = safeName.toLowerCase().endsWith('.pdf') ? safeName : `${safeName}.pdf`;
  const blob = new Blob([bytes], { type: 'application/pdf' });
  triggerBlobDownload(blob, finalName);
}

export function downloadJsonDocument(filename, payload) {
  const finalName = String(filename || 'eventsphere-pass.json').toLowerCase().endsWith('.json')
    ? filename
    : `${filename}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerBlobDownload(blob, finalName);
}

/**
 * Computes a deterministic square bit-matrix for visual revolving QR badges from a token string.
 */
export function buildQrMatrix(token = '0x9E7F4A2B', size = 7) {
  const str = String(token || '0x9E7F4A2B');
  let seed = 2166136261;
  for (let i = 0; i < str.length; i++) {
    seed ^= str.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }

  const isFinderCell = (r, c) =>
    (r < 2 && c < 2) ||
    (r < 2 && c >= size - 2) ||
    (r >= size - 2 && c < 2);

  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinderCell(r, c)) {
        cells.push(true);
        continue;
      }
      seed = (Math.imul(seed ^ (r * 31 + c * 17), 1664525) + 1013904223) >>> 0;
      cells.push((seed & 1) === 1);
    }
  }
  return cells;
}
