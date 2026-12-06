const THEME = {
  pageBg: '#171a12', // Deep EventSphere carbon backdrop (--bg-sidebar / darker frame)
  bannerBg: '#1f2319', // --bg-sidebar
  surface: '#282c20', // --bg-app card surface
  surfaceAlt: '#343a26', // --bg-surface elevated header / odd rows
  trackBg: '#1b1e15', // --bg-input track & inset
  border: '#3b3c38', // --border-subtle
  lime: '#d2ff00', // --color-primary electric lime
  sage: '#b2c73a', // --color-sage
  amber: '#ff6b00', // --color-camel
  bronze: '#ff8a33', // --color-bronze-ink
  coral: '#ff6b4a', // --status-danger
  textPrimary: '#f4f4ed', // --text-primary
  textSecondary: '#dde1d2', // --text-secondary
  textMuted: '#b9bbad', // --text-muted
  textOnBrand: '#1f2319', // dark ink on lime
};

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN_X = 36;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 540pt
const BOTTOM_SAFE_Y = 48;

function toPrintableAscii(value) {
  return String(value ?? '')
    .replace(/[\u2022\u00b7]/g, '|')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2192/g, '->')
    .replace(/\u00a9/g, '(c)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfText(value) {
  return toPrintableAscii(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function hexToRgbTuple(hex) {
  const clean = String(hex || '#d2ff00').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
}

function resolveAccentColor(accent) {
  if (!accent) return THEME.lime;
  const key = String(accent).toLowerCase();
  if (key === 'lime' || key === 'brand' || key === 'primary') return THEME.lime;
  if (key === 'sage' || key === 'green') return THEME.sage;
  if (key === 'amber' || key === 'camel' || key === 'orange') return THEME.amber;
  if (key === 'bronze') return THEME.bronze;
  if (key === 'coral' || key === 'danger' || key === 'red') return THEME.coral;
  if (key === 'ivory' || key === 'white') return THEME.textPrimary;
  if (key.startsWith('#')) return key;
  return THEME.lime;
}

function resolveCellHighlight(text) {
  const val = String(text ?? '').trim().toLowerCase();
  if (['approved', 'active', 'booked', 'hot', 'cleared', 'verified', 'online', 'vip'].includes(val)) {
    return THEME.lime;
  }
  if (['available', 'confirmed', 'warm', 'resolved', 'low'].includes(val)) {
    return THEME.sage;
  }
  if (['pending', 'held', 'in progress', 'requested'].includes(val)) {
    return THEME.bronze;
  }
  if (['flagged', 'rejected', 'cold', 'open', 'blocked', 'locked'].includes(val)) {
    return THEME.coral;
  }
  return null;
}

function estimateTextWidth(text, fontSize = 10, bold = false) {
  const ascii = toPrintableAscii(text);
  let width = 0;
  for (let i = 0; i < ascii.length; i += 1) {
    const ch = ascii[i];
    if ('ilI.,:;!|\' '.includes(ch)) width += 0.28;
    else if ('MWmw@%#&'.includes(ch)) width += 0.82;
    else if (ch >= 'A' && ch <= 'Z') width += 0.67;
    else width += 0.53;
  }
  return width * fontSize * (bold ? 1.05 : 1.0);
}

function truncateToWidth(text, maxWidth, fontSize = 9, bold = false) {
  const ascii = toPrintableAscii(text).trim();
  if (estimateTextWidth(ascii, fontSize, bold) <= maxWidth) return ascii;
  let end = ascii.length;
  while (end > 3 && estimateTextWidth(`${ascii.slice(0, end)}...`, fontSize, bold) > maxWidth) {
    end -= 1;
  }
  return end <= 3 ? ascii.slice(0, Math.max(1, end)) : `${ascii.slice(0, end).trimEnd()}...`;
}

function wrapText(text, maxWidth, fontSize = 9.5, bold = false) {
  const ascii = toPrintableAscii(text);
  if (!ascii.trim()) return [''];
  const words = ascii.trim().split(/\s+/);
  const out = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, bold) <= maxWidth) {
      line = candidate;
    } else {
      if (line) out.push(line);
      if (estimateTextWidth(word, fontSize, bold) <= maxWidth) {
        line = word;
      } else {
        out.push(truncateToWidth(word, maxWidth, fontSize, bold));
        line = '';
      }
    }
  }
  if (line) out.push(line);
  return out;
}

/**
 * Deterministic square QR-style matrix generator for dynamic rotating tokens.
 */
export function buildQrMatrix(token = '0x9E7F4A2B', size = 9) {
  const seedStr = String(token || '0x9E7F4A2B');
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const cells = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 2 && c < 2;
      const inTopRight = r < 2 && c >= size - 2;
      const inBottomLeft = r >= size - 2 && c < 2;
      if (inTopLeft || inTopRight || inBottomLeft) {
        cells.push(true);
      } else {
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        cells.push((hash >>> 0) % 2 === 0);
      }
    }
  }
  return cells;
}

function createPdfPageComposer({ title, category, footerNote }) {
  const pages = [];
  let cmds = [];
  let cursorY = PAGE_H - MARGIN_X;
  const generatedStamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

  const pushRect = (x, yTop, w, h, fillHex, strokeHex = null, lineWidth = 0.75) => {
    const yBottom = yTop - h;
    if (fillHex && strokeHex) {
      cmds.push(
        `${lineWidth.toFixed(2)} w ${hexToRgbTuple(fillHex)} rg ${hexToRgbTuple(strokeHex)} RG ${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`
      );
    } else if (fillHex) {
      cmds.push(
        `${hexToRgbTuple(fillHex)} rg ${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`
      );
    } else if (strokeHex) {
      cmds.push(
        `${lineWidth.toFixed(2)} w ${hexToRgbTuple(strokeHex)} RG ${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`
      );
    }
  };

  const pushLine = (x1, y1, x2, y2, strokeHex, lineWidth = 0.75) => {
    cmds.push(
      `${lineWidth.toFixed(2)} w ${hexToRgbTuple(strokeHex)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
  };

  const pushText = (text, x, yBaseline, { size = 10, bold = false, color = THEME.textPrimary } = {}) => {
    const fontKey = bold ? '/F2' : '/F1';
    cmds.push(
      `BT ${fontKey} ${size.toFixed(1)} Tf ${hexToRgbTuple(color)} rg ${x.toFixed(2)} ${yBaseline.toFixed(2)} Td (${escapePdfText(text)}) Tj ET`
    );
  };

  const drawQrBlock = (token, x, yTop, boxSize = 62) => {
    pushRect(x, yTop, boxSize, boxSize, THEME.textPrimary, THEME.lime, 1.0);
    const pad = 6;
    const size = 9;
    const matrix = buildQrMatrix(token, size);
    const cell = (boxSize - pad * 2) / size;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (matrix[r * size + c]) {
          const cx = x + pad + c * cell;
          const cyTop = yTop - pad - r * cell;
          pushRect(cx, cyTop, cell + 0.15, cell + 0.15, THEME.bannerBg);
        }
      }
    }
    const label = truncateToWidth(token, boxSize + 14, 6.5, true);
    const lx = x + (boxSize - estimateTextWidth(label, 6.5, true)) / 2;
    pushText(label, lx, yTop - boxSize - 9, { size: 6.5, bold: true, color: THEME.lime });
  };

  const drawEventSphereMark = (x, yTop) => {
    pushRect(x, yTop, 22, 22, THEME.surface, THEME.lime, 0.9);
    pushRect(x + 7, yTop - 7, 8, 8, THEME.lime);
    pushLine(x + 3, yTop - 11, x + 6, yTop - 11, THEME.lime, 0.9);
    pushLine(x + 16, yTop - 11, x + 19, yTop - 11, THEME.lime, 0.9);
    pushLine(x + 11, yTop - 3, x + 11, yTop - 6, THEME.lime, 0.9);
    pushLine(x + 11, yTop - 16, x + 11, yTop - 19, THEME.lime, 0.9);
  };

  const startNewPage = (isFirstPage = false, docTitle = title, docSubtitle = '', qrToken = '') => {
    if (cmds.length > 0) {
      pages.push(cmds);
    }
    cmds = [];
    // Full dark EventSphere page background
    pushRect(0, PAGE_H, PAGE_W, PAGE_H, THEME.pageBg);
    // Top electric-lime accent bar across page top
    pushRect(0, PAGE_H, PAGE_W, 4, THEME.lime);

    if (isFirstPage) {
      const hasQr = Boolean(qrToken);
      const textAreaW = hasQr ? CONTENT_W - 96 : CONTENT_W - 28;
      const titleLines = wrapText(docTitle, textAreaW, 16.5, true).slice(0, 2);
      const subLines = docSubtitle ? wrapText(docSubtitle, textAreaW, 9.5, false).slice(0, 2) : [];
      const bannerH = Math.max(hasQr ? 104 : 84, 54 + titleLines.length * 19 + subLines.length * 13);

      const bannerTop = PAGE_H - 18;
      pushRect(MARGIN_X, bannerTop, CONTENT_W, bannerH, THEME.bannerBg, THEME.border, 0.9);
      pushRect(MARGIN_X, bannerTop, 4, bannerH, THEME.lime);

      const innerX = MARGIN_X + 16;
      drawEventSphereMark(innerX, bannerTop - 14);
      pushText('EVENTSPHERE OS', innerX + 29, bannerTop - 24, {
        size: 8.5,
        bold: true,
        color: THEME.textPrimary,
      });

      const badgeLabel = toPrintableAscii(category || 'OFFICIAL DOCUMENT').toUpperCase();
      const pillW = Math.min(200, estimateTextWidth(badgeLabel, 7, true) + 16);
      pushRect(innerX + 122, bannerTop - 15, pillW, 15, THEME.surfaceAlt, THEME.lime, 0.6);
      pushText(truncateToWidth(badgeLabel, pillW - 10, 7, true), innerX + 129, bannerTop - 25, {
        size: 7,
        bold: true,
        color: THEME.lime,
      });

      let ty = bannerTop - 52;
      for (const tl of titleLines) {
        pushText(tl, innerX, ty, { size: 16.5, bold: true, color: THEME.textPrimary });
        ty -= 19;
      }
      for (const sl of subLines) {
        pushText(sl, innerX, ty, { size: 9.2, bold: false, color: THEME.textSecondary });
        ty -= 12.5;
      }

      if (hasQr) {
        drawQrBlock(qrToken, MARGIN_X + CONTENT_W - 78, bannerTop - 14, 62);
      }

      cursorY = bannerTop - bannerH - 16;
    } else {
      const miniH = 34;
      const miniTop = PAGE_H - 18;
      pushRect(MARGIN_X, miniTop, CONTENT_W, miniH, THEME.bannerBg, THEME.border, 0.75);
      pushRect(MARGIN_X, miniTop, 3, miniH, THEME.lime);
      pushText('EVENTSPHERE OS', MARGIN_X + 12, miniTop - 21, {
        size: 8,
        bold: true,
        color: THEME.lime,
      });
      pushText(truncateToWidth(docTitle, 380, 9.5, true), MARGIN_X + 104, miniTop - 21, {
        size: 9.5,
        bold: true,
        color: THEME.textPrimary,
      });
      cursorY = miniTop - miniH - 14;
    }
  };

  const ensureSpace = (neededH) => {
    if (cursorY - neededH < BOTTOM_SAFE_Y) {
      startNewPage(false);
    }
  };

  const finalizeFooters = () => {
    if (cmds.length > 0) {
      pages.push(cmds);
      cmds = [];
    }
    const total = pages.length;
    const footerBrand = toPrintableAscii(
      footerNote || 'EventSphere Management OS | Verified Export'
    );
    return pages.map((pageCmds, idx) => {
      const yLine = 34;
      const yText = 19;
      const extra = [
        `0.75 w ${hexToRgbTuple(THEME.border)} RG ${MARGIN_X.toFixed(2)} ${yLine.toFixed(2)} m ${(PAGE_W - MARGIN_X).toFixed(2)} ${yLine.toFixed(2)} l S`,
        `BT /F1 7.5 Tf ${hexToRgbTuple(THEME.textMuted)} rg ${MARGIN_X.toFixed(2)} ${yText.toFixed(2)} Td (${escapePdfText(footerBrand)}) Tj ET`,
      ];
      const rightLabel = `${generatedStamp}  |  Page ${idx + 1} of ${total}`;
      const rw = estimateTextWidth(rightLabel, 7.5, false);
      extra.push(
        `BT /F1 7.5 Tf ${hexToRgbTuple(THEME.lime)} rg ${(PAGE_W - MARGIN_X - rw).toFixed(2)} ${yText.toFixed(2)} Td (${escapePdfText(rightLabel)}) Tj ET`
      );
      return `${pageCmds.join('\n')}\n${extra.join('\n')}\n`;
    });
  };

  const drawStatsGrid = (stats = []) => {
    if (!Array.isArray(stats) || stats.length === 0) return;
    const cols = Math.min(4, stats.length);
    const gap = 10;
    const cardW = (CONTENT_W - gap * (cols - 1)) / cols;
    const cardH = 56;
    ensureSpace(cardH + 14);

    for (let i = 0; i < stats.length; i += cols) {
      const row = stats.slice(i, i + cols);
      if (i > 0) ensureSpace(cardH + 12);
      row.forEach((stat, cIdx) => {
        const x = MARGIN_X + cIdx * (cardW + gap);
        const accent = resolveAccentColor(stat.accent);
        pushRect(x, cursorY, cardW, cardH, THEME.surface, THEME.border, 0.75);
        pushRect(x, cursorY, cardW, 2.5, accent);
        pushText(truncateToWidth(String(stat.label || '').toUpperCase(), cardW - 18, 7, true), x + 9, cursorY - 15, {
          size: 7,
          bold: true,
          color: THEME.textMuted,
        });
        pushText(truncateToWidth(String(stat.value ?? '0'), cardW - 18, 15, true), x + 9, cursorY - 35, {
          size: 15,
          bold: true,
          color: THEME.textPrimary,
        });
        if (stat.sub) {
          pushText(truncateToWidth(String(stat.sub), cardW - 18, 7.2, false), x + 9, cursorY - 48, {
            size: 7.2,
            bold: false,
            color: accent,
          });
        }
      });
      cursorY -= cardH + 12;
    }
  };

  const drawChart = (chart) => {
    const items = Array.isArray(chart?.items) ? chart.items.filter(Boolean) : [];
    if (items.length === 0) return;

    const palette = [THEME.lime, THEME.sage, THEME.amber, THEME.bronze, THEME.coral];
    const isStacked = chart.type === 'stacked';
    const headerH = chart.subtitle ? 40 : 28;

    if (isStacked) {
      const total = items.reduce((acc, it) => acc + Math.max(0, Number(it.value) || 0), 0) || 1;
      const legendRows = Math.ceil(items.length / 2);
      const panelH = headerH + 30 + legendRows * 16 + 14;
      ensureSpace(panelH + 12);

      pushRect(MARGIN_X, cursorY, CONTENT_W, panelH, THEME.surface, THEME.border, 0.8);
      pushText(truncateToWidth(chart.title || 'Distribution', CONTENT_W - 24, 10.5, true), MARGIN_X + 12, cursorY - 17, {
        size: 10.5,
        bold: true,
        color: THEME.textPrimary,
      });
      if (chart.subtitle) {
        pushText(truncateToWidth(chart.subtitle, CONTENT_W - 24, 8, false), MARGIN_X + 12, cursorY - 29, {
          size: 8,
          color: THEME.textMuted,
        });
      }

      const barX = MARGIN_X + 12;
      const barW = CONTENT_W - 24;
      const barTop = cursorY - headerH;
      const barH = 14;
      pushRect(barX, barTop, barW, barH, THEME.trackBg, THEME.border, 0.5);

      let segX = barX;
      items.forEach((it, idx) => {
        const val = Math.max(0, Number(it.value) || 0);
        const segW = idx === items.length - 1 ? Math.max(0, barX + barW - segX) : (val / total) * barW;
        if (segW > 0.5) {
          pushRect(segX, barTop, segW, barH, it.color || palette[idx % palette.length]);
          segX += segW;
        }
      });

      let ly = barTop - barH - 16;
      const colW = barW / 2;
      items.forEach((it, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const lx = barX + col * colW;
        const ry = ly - row * 16;
        const swatch = it.color || palette[idx % palette.length];
        pushRect(lx, ry + 7, 8, 8, swatch);
        const pct = Math.round(((Number(it.value) || 0) / total) * 100);
        const label = `${it.label}: ${it.displayValue ?? it.value} (${pct}%)`;
        pushText(truncateToWidth(label, colW - 18, 8.2, false), lx + 13, ry, {
          size: 8.2,
          color: THEME.textSecondary,
        });
      });

      cursorY -= panelH + 12;
      return;
    }

    // Horizontal Bar Chart
    const rowH = 22;
    const panelH = headerH + items.length * rowH + 16;
    ensureSpace(panelH + 12);

    pushRect(MARGIN_X, cursorY, CONTENT_W, panelH, THEME.surface, THEME.border, 0.8);
    pushText(truncateToWidth(chart.title || 'Analytics Breakdown', CONTENT_W - 24, 10.5, true), MARGIN_X + 12, cursorY - 17, {
      size: 10.5,
      bold: true,
      color: THEME.textPrimary,
    });
    if (chart.subtitle) {
      pushText(truncateToWidth(chart.subtitle, CONTENT_W - 24, 8, false), MARGIN_X + 12, cursorY - 29, {
        size: 8,
        color: THEME.textMuted,
      });
    }

    const maxVal =
      Number(chart.maxValue) ||
      Math.max(1, ...items.map((it) => Math.max(Number(it.max) || 0, Number(it.value) || 0)));

    const labelW = 148;
    const metricW = 86;
    const barX = MARGIN_X + 12 + labelW;
    const barW = CONTENT_W - 24 - labelW - metricW;

    items.forEach((it, idx) => {
      const ry = cursorY - headerH - idx * rowH;
      const val = Math.max(0, Number(it.value) || 0);
      const denom = Math.max(1, Number(it.max) || maxVal);
      const ratio = Math.min(1, val / denom);
      const fillHex = it.color || palette[idx % palette.length];

      pushText(truncateToWidth(it.label || `Item ${idx + 1}`, labelW - 8, 8.2, true), MARGIN_X + 12, ry - 11, {
        size: 8.2,
        bold: true,
        color: THEME.textPrimary,
      });

      pushRect(barX, ry - 4, barW, 9, THEME.trackBg, THEME.border, 0.45);
      if (ratio > 0) {
        pushRect(barX, ry - 4, Math.max(4, barW * ratio), 9, fillHex);
      }

      const metricStr = truncateToWidth(
        String(it.displayValue ?? `${val} (${Math.round(ratio * 100)}%)`),
        metricW - 4,
        8,
        false
      );
      const mw = estimateTextWidth(metricStr, 8, false);
      pushText(metricStr, MARGIN_X + CONTENT_W - 12 - mw, ry - 11, {
        size: 8,
        color: fillHex === THEME.lime ? THEME.lime : THEME.textSecondary,
      });
    });

    cursorY -= panelH + 12;
  };

  const drawTable = (table) => {
    const headers = Array.isArray(table?.headers) ? table.headers : [];
    const rows = Array.isArray(table?.rows) ? table.rows : [];
    if (headers.length === 0) return;

    const colCount = headers.length;
    const fractions =
      Array.isArray(table.colFractions) && table.colFractions.length === colCount
        ? table.colFractions
        : Array(colCount).fill(1 / colCount);
    const fracSum = fractions.reduce((a, b) => a + b, 0) || 1;
    const colWidths = fractions.map((f) => (f / fracSum) * CONTENT_W);

    const rowH = 20;
    const headH = 22;
    const titleH = table.title ? 24 : 0;

    const drawTableHeader = (includeTitle) => {
      if (includeTitle && table.title) {
        pushText(truncateToWidth(table.title, CONTENT_W, 10.5, true), MARGIN_X, cursorY - 12, {
          size: 10.5,
          bold: true,
          color: THEME.lime,
        });
        cursorY -= 20;
      }
      pushRect(MARGIN_X, cursorY, CONTENT_W, headH, THEME.surfaceAlt, THEME.border, 0.75);
      let cx = MARGIN_X;
      headers.forEach((h, idx) => {
        pushText(truncateToWidth(String(h).toUpperCase(), colWidths[idx] - 12, 7.5, true), cx + 6, cursorY - 14, {
          size: 7.5,
          bold: true,
          color: THEME.lime,
        });
        cx += colWidths[idx];
      });
      cursorY -= headH;
    };

    ensureSpace(titleH + headH + rowH + 10);
    drawTableHeader(true);

    if (rows.length === 0) {
      pushRect(MARGIN_X, cursorY, CONTENT_W, rowH, THEME.surface, THEME.border, 0.5);
      pushText('No records available for this section.', MARGIN_X + 8, cursorY - 13, {
        size: 8.2,
        color: THEME.textMuted,
      });
      cursorY -= rowH + 12;
      return;
    }

    rows.forEach((row, rIdx) => {
      if (cursorY - rowH < BOTTOM_SAFE_Y) {
        startNewPage(false);
        drawTableHeader(false);
      }
      const bg = rIdx % 2 === 0 ? THEME.surface : THEME.bannerBg;
      pushRect(MARGIN_X, cursorY, CONTENT_W, rowH, bg, THEME.border, 0.45);
      let cx = MARGIN_X;
      headers.forEach((_, cIdx) => {
        const rawCell = row[cIdx] ?? '-';
        const cellText = truncateToWidth(String(rawCell), colWidths[cIdx] - 12, 8.0, cIdx === 0);
        const hi = resolveCellHighlight(rawCell);
        pushText(cellText, cx + 6, cursorY - 13, {
          size: 8.0,
          bold: Boolean(hi) || cIdx === 0,
          color: hi || (cIdx === 0 ? THEME.textPrimary : THEME.textSecondary),
        });
        cx += colWidths[cIdx];
      });
      cursorY -= rowH;
    });

    cursorY -= 12;
  };

  const drawLinesCard = (lines = []) => {
    if (!Array.isArray(lines) || lines.length === 0) return;

    const prepared = [];
    for (const raw of lines) {
      const str = toPrintableAscii(raw);
      if (!str.trim()) {
        prepared.push({ type: 'spacer', h: 7 });
        continue;
      }
      const trimmed = str.trim();
      const isHeading =
        /^[0-9]*\.?\s*[A-Z0-9 &/+()-]{4,}:?$/.test(trimmed) &&
        !trimmed.startsWith('-') &&
        trimmed.length <= 58;
      if (isHeading) {
        prepared.push({ type: 'heading', text: trimmed, h: 17 });
      } else {
        const wrapped = wrapText(trimmed, CONTENT_W - 28, 9.0, false);
        wrapped.forEach((wl) => {
          prepared.push({ type: 'body', text: wl, h: 13.5 });
        });
      }
    }

    // Emit in contiguous blocks that fit on each page inside a framed dark surface box
    let idx = 0;
    while (idx < prepared.length) {
      const avail = cursorY - BOTTOM_SAFE_Y - 22;
      if (avail < 36) {
        startNewPage(false);
        continue;
      }
      let blockH = 18;
      const chunk = [];
      while (idx < prepared.length && blockH + prepared[idx].h <= avail) {
        chunk.push(prepared[idx]);
        blockH += prepared[idx].h;
        idx += 1;
      }
      if (chunk.length === 0) {
        chunk.push(prepared[idx]);
        blockH += prepared[idx].h;
        idx += 1;
      }

      pushRect(MARGIN_X, cursorY, CONTENT_W, blockH, THEME.surface, THEME.border, 0.75);
      let y = cursorY - 14;
      for (const entry of chunk) {
        if (entry.type === 'spacer') {
          y -= entry.h;
          continue;
        }
        if (entry.type === 'heading') {
          pushText(entry.text, MARGIN_X + 12, y - 3, {
            size: 9.5,
            bold: true,
            color: THEME.lime,
          });
          y -= entry.h;
          continue;
        }
        const colonIdx = entry.text.indexOf(': ');
        const isKv =
          colonIdx > 1 &&
          colonIdx < 28 &&
          !entry.text.startsWith('- ') &&
          !/^\d+\.\s/.test(entry.text);
        if (isKv) {
          const label = entry.text.slice(0, colonIdx + 1);
          const val = entry.text.slice(colonIdx + 2);
          const lw = estimateTextWidth(label, 9, true);
          pushText(label, MARGIN_X + 12, y, { size: 9, bold: true, color: THEME.textPrimary });
          pushText(truncateToWidth(val, CONTENT_W - 28 - lw - 6, 9, false), MARGIN_X + 16 + lw, y, {
            size: 9,
            color: THEME.textSecondary,
          });
        } else {
          pushText(entry.text, MARGIN_X + 12, y, {
            size: 9,
            color: entry.text.startsWith('- ') ? THEME.textPrimary : THEME.textSecondary,
          });
        }
        y -= entry.h;
      }
      cursorY -= blockH + 12;
    }
  };

  return {
    startNewPage,
    drawStatsGrid,
    drawChart,
    drawTable,
    drawLinesCard,
    finalizeFooters,
  };
}

/**
 * Generates a styled, theme-matched, valid PDF 1.4 binary (Uint8Array)
 * supporting KPI cards, vector bar/stacked charts, data tables, QR badges,
 * and formatted text across automatic page breaks.
 */
export function buildValidPdfBytes({
  title = 'EventSphere Document',
  subtitle = '',
  category = 'EVENTSPHERE EXPORT',
  qrToken = '',
  stats = [],
  charts = [],
  tables = [],
  lines = [],
  footerNote = '',
} = {}) {
  const composer = createPdfPageComposer({ title, category, footerNote });
  composer.startNewPage(true, title, subtitle, qrToken);

  composer.drawStatsGrid(stats);

  if (Array.isArray(charts)) {
    for (const chart of charts) {
      composer.drawChart(chart);
    }
  }

  if (Array.isArray(tables)) {
    for (const table of tables) {
      composer.drawTable(table);
    }
  }

  composer.drawLinesCard(lines);

  const pageStreams = composer.finalizeFooters();
  const encoder = new TextEncoder();

  const pageObjectIds = pageStreams.map((_, idx) => 5 + idx * 2);
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageStreams.length} >>\nendobj\n`,
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  pageStreams.forEach((streamContent, idx) => {
    const pageObjId = 5 + idx * 2;
    const streamObjId = 6 + idx * 2;
    const streamLen = encoder.encode(streamContent).length;
    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${streamObjId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${streamObjId} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`
    );
  });

  const chunks = ['%PDF-1.4\n'];
  const offsets = [0];
  let bytePos = encoder.encode(chunks[0]).length;

  for (const obj of objects) {
    offsets.push(bytePos);
    chunks.push(obj);
    bytePos += encoder.encode(obj).length;
  }

  const xrefOffset = bytePos;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(xref, trailer);

  return encoder.encode(chunks.join(''));
}

export function downloadPdfDocument({
  filename = 'eventsphere-document.pdf',
  title = 'EventSphere Document',
  subtitle = '',
  category = 'EVENTSPHERE EXPORT',
  qrToken = '',
  stats = [],
  charts = [],
  tables = [],
  lines = [],
  footerNote = '',
} = {}) {
  const bytes = buildValidPdfBytes({
    title,
    subtitle,
    category,
    qrToken,
    stats,
    charts,
    tables,
    lines,
    footerNote,
  });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJsonDocument(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
