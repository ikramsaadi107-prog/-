import { SharePayload } from '../types/grammar';

function wrapArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function exportShareCardPng(payload: SharePayload): Promise<void> {
  if (typeof document === 'undefined') return;

  // Ensure web fonts are ready if available
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const padding = 64;
  const contentWidth = width - padding * 2;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Pre-calculate height based on lines
  const detailLines = (payload.lines || []).slice(0, 6);
  const highlightLines = payload.highlightText
    ? (() => {
        ctx.font = 'bold 42px "Amiri", "Cairo", serif';
        return wrapArabicLines(ctx, payload.highlightText, contentWidth - 80);
      })()
    : [];
  const bodyLines = (() => {
    ctx.font = '600 26px "Cairo", "Tajawal", sans-serif';
    return wrapArabicLines(ctx, payload.bodyText, contentWidth - 40).slice(0, 5);
  })();

  const estimatedHeight =
    260 +
    (highlightLines.length > 0 ? highlightLines.length * 64 + 80 : 0) +
    bodyLines.length * 42 +
    (detailLines.length > 0 ? detailLines.length * 58 + 50 : 0) +
    150;

  const height = Math.max(760, Math.min(1500, estimatedHeight));
  canvas.width = width;
  canvas.height = height;

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(1, '#ecfdf5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Header Banner
  const headerHeight = 190;
  const headerGrad = ctx.createLinearGradient(0, 0, width, headerHeight);
  headerGrad.addColorStop(0, '#065f46');
  headerGrad.addColorStop(0.55, '#0f766e');
  headerGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, width, headerHeight);

  // Decorative circle in header
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.arc(120, 60, 140, 0, Math.PI * 2);
  ctx.fill();

  // Brand Badge (Top Right)
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 22px "Cairo", sans-serif';
  ctx.fillText('تطبيق الماهر في قواعد النحو | التعليم المتوسط', width - padding, 58);

  // Main Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px "Cairo", sans-serif';
  const titleLines = wrapArabicLines(ctx, payload.title, contentWidth).slice(0, 2);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, width - padding, 114 + idx * 48);
  });

  let cursorY = headerHeight + 48;

  // Highlighted vocalized sentence box
  if (highlightLines.length > 0) {
    const boxHeight = highlightLines.length * 64 + 54;
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, padding, cursorY, contentWidth, boxHeight, 24);
    ctx.fill();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px "Amiri", "Cairo", serif';
    highlightLines.forEach((line, i) => {
      ctx.fillText(line, width / 2, cursorY + 62 + i * 64);
    });

    cursorY += boxHeight + 36;
  }

  // Body Text
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1e293b';
  ctx.font = '600 26px "Cairo", "Tajawal", sans-serif';
  bodyLines.forEach((line) => {
    ctx.fillText(line, width - padding, cursorY);
    cursorY += 42;
  });

  cursorY += 20;

  // Parsing / Detail Rows
  if (detailLines.length > 0) {
    detailLines.forEach((row) => {
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, padding, cursorY, contentWidth, 50, 14);
      ctx.fill();

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'right';
      ctx.fillStyle = '#065f46';
      ctx.font = 'bold 23px "Cairo", sans-serif';
      ctx.fillText(`${row.label}:`, width - padding - 20, cursorY + 33);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#334155';
      ctx.font = '600 21px "Cairo", sans-serif';
      const valTrimmed = row.value.length > 52 ? `${row.value.slice(0, 52)}...` : row.value;
      ctx.fillText(valTrimmed, padding + 20, cursorY + 33);

      cursorY += 60;
    });
  }

  // Footer
  const footerY = height - 54;
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding, footerY - 36);
  ctx.lineTo(width - padding, footerY - 36);
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#047857';
  ctx.font = 'bold 22px "Cairo", sans-serif';
  ctx.fillText('بطاقة تعليمية منشورة عبر منصة الماهر في قواعد النحو', width - padding, footerY);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = '600 20px "Cairo", sans-serif';
  ctx.fillText(payload.badge || '1AM - 4AM BEM', padding, footerY);

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `al-mahir-${Date.now()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
