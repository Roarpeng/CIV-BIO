import type { VerdictEvidenceItem } from '../game/mirrorNarratorEngine';
import type { PsychRadarScores, VerdictEnding } from '../game/verdictEndings';

export interface VerdictPosterPayload {
  ending: VerdictEnding;
  radar: PsychRadarScores;
  civilizationName: string;
  earthDivergence: number;
  archetypeName: string;
  mirrorQuestion: string;
  evidenceList: VerdictEvidenceItem[];
  score: number;
  rankLabel: string;
  participantLine?: string;
  lineageSummary?: string;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3,
): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let line = '';
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  const restStart = lines.join('').length;
  const remaining = text.slice(restStart);
  if (remaining) {
    let trimmed = remaining;
    while (trimmed.length > 1 && ctx.measureText(trimmed + '…').width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    lines.push(trimmed === remaining ? trimmed : `${trimmed}…`);
  }
  return lines.slice(0, maxLines);
}

function drawRadar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  radar: PsychRadarScores,
  accentHex: string,
) {
  const axes: Array<{ label: string; value: number }> = [
    { label: '控制', value: radar.control },
    { label: '虚伪', value: radar.hypocrisy },
    { label: '混沌', value: radar.chaos },
    { label: '寡头', value: radar.oligarchy },
    { label: '逃避', value: radar.avoidance },
    { label: '克制', value: radar.restraint },
  ];

  // Grid rings
  for (const pct of [0.33, 0.66, 1]) {
    ctx.beginPath();
    axes.forEach((_, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const x = cx + Math.cos(ang) * radius * pct;
      const y = cy + Math.sin(ang) * radius * pct;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(217, 177, 102, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Axis spokes & labels
  ctx.font = '600 22px "PingFang SC", "Noto Sans CJK SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  axes.forEach((ax, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
    const xEnd = cx + Math.cos(ang) * radius;
    const yEnd = cy + Math.sin(ang) * radius;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(xEnd, yEnd);
    ctx.strokeStyle = 'rgba(217, 177, 102, 0.18)';
    ctx.stroke();

    const lx = cx + Math.cos(ang) * (radius + 36);
    const ly = cy + Math.sin(ang) * (radius + 32);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillText(`${ax.label} ${ax.value}`, lx, ly);
  });

  // Value polygon
  ctx.beginPath();
  axes.forEach((ax, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
    const r = radius * Math.max(0.08, Math.min(1, ax.value / 100));
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = `${accentHex}44`;
  ctx.fill();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.stroke();
}

/**
 * 纯前端 Canvas 2D 生成 1080×1440 高清竖版《SPECULUM · 镜像审判判决书》PNG 并触发下载
 */
export function exportVerdictPosterPng(payload: VerdictPosterPayload): boolean {
  try {
    const W = 1080;
    const H = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Background obsidian-brass gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#070B14');
    bg.addColorStop(0.55, '#0C1220');
    bg.addColorStop(1, '#070A12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Outer double brass border
    ctx.strokeStyle = 'rgba(217, 177, 102, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = 'rgba(217, 177, 102, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    // Header
    ctx.fillStyle = '#D9B166';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SPECULUM · 镜像世界终局判决书', 76, 94);

    // Rarity badge
    ctx.fillStyle = payload.ending.accentHex;
    ctx.fillRect(W - 220, 62, 144, 48);
    ctx.fillStyle = '#070B14';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${payload.ending.rarity} 结局`, W - 148, 94);

    // Ending title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FAF6EC';
    ctx.font = '700 54px "Songti SC", "Noto Serif SC", Georgia, serif';
    ctx.fillText(payload.ending.title, 76, 168);

    ctx.fillStyle = payload.ending.accentHex;
    ctx.font = '600 24px "PingFang SC", "Noto Sans CJK SC", sans-serif';
    ctx.fillText(payload.ending.savageHeadline, 76, 212);

    // Embedded 3D WebGL Diorama snapshot
    const imgX = 76;
    const imgY = 244;
    const imgW = W - 152;
    const imgH = 420;
    ctx.fillStyle = '#0B1222';
    ctx.fillRect(imgX, imgY, imgW, imgH);

    const webglCanvas = document.querySelector(
      '[data-testid="voxel-webgl-canvas"]',
    ) as HTMLCanvasElement | null;
    let drewSnapshot = false;
    if (webglCanvas && webglCanvas.width > 0 && webglCanvas.height > 0) {
      try {
        const srcRatio = webglCanvas.width / webglCanvas.height;
        const dstRatio = imgW / imgH;
        let sx = 0;
        let sy = 0;
        let sw = webglCanvas.width;
        let sh = webglCanvas.height;
        if (srcRatio > dstRatio) {
          sw = sh * dstRatio;
          sx = (webglCanvas.width - sw) / 2;
        } else {
          sh = sw / dstRatio;
          sy = (webglCanvas.height - sh) / 2;
        }
        ctx.drawImage(webglCanvas, sx, sy, sw, sh, imgX, imgY, imgW, imgH);
        drewSnapshot = true;
      } catch {
        drewSnapshot = false;
      }
    }

    if (!drewSnapshot) {
      ctx.strokeStyle = 'rgba(217, 177, 102, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(imgX + imgW / 2, imgY + imgH / 2, 130, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.textAlign = 'center';
      ctx.font = '600 24px "JetBrains Mono", monospace';
      ctx.fillText('CIV-BIO · SPECULUM WORLD', imgX + imgW / 2, imgY + imgH / 2 + 8);
    }

    // Bottom dark gradient vignette over snapshot
    const vig = ctx.createLinearGradient(0, imgY + imgH - 110, 0, imgY + imgH);
    vig.addColorStop(0, 'rgba(7, 11, 20, 0)');
    vig.addColorStop(1, 'rgba(7, 11, 20, 0.9)');
    ctx.fillStyle = vig;
    ctx.fillRect(imgX, imgY + imgH - 110, imgW, 110);

    ctx.strokeStyle = 'rgba(217, 177, 102, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FAF6EC';
    ctx.font = '700 28px "PingFang SC", sans-serif';
    ctx.fillText(payload.civilizationName, imgX + 24, imgY + imgH - 28);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`偏离 0 号地球 ${Math.round(payload.earthDivergence)}%`, imgX + imgW - 24, imgY + imgH - 28);

    // Tilted verdict stamp
    ctx.save();
    ctx.translate(W - 210, imgY + 66);
    ctx.rotate(-0.18);
    ctx.strokeStyle = payload.ending.accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(-92, -30, 184, 60);
    ctx.fillStyle = payload.ending.accentHex;
    ctx.textAlign = 'center';
    ctx.font = '700 28px "PingFang SC", sans-serif';
    ctx.fillText(payload.ending.stampLabel, 0, 10);
    ctx.restore();

    // Middle row: 6-axis Radar (left) + Reality Expose (right)
    drawRadar(ctx, 255, 865, 128, payload.radar, payload.ending.accentHex);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#D9B166';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('镜像侧写 · 现实揭露', 475, 740);

    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 32px "Songti SC", "Noto Serif SC", serif';
    ctx.fillText(payload.archetypeName, 475, 784);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '400 23px "PingFang SC", "Noto Sans CJK SC", sans-serif';
    const exposeLines = wrapTextLines(ctx, payload.ending.realityExpose, 520, 5);
    exposeLines.forEach((ln, idx) => {
      ctx.fillText(ln, 475, 836 + idx * 36);
    });

    // Evidence section
    ctx.strokeStyle = 'rgba(217, 177, 102, 0.25)';
    ctx.beginPath();
    ctx.moveTo(76, 1052);
    ctx.lineTo(W - 76, 1052);
    ctx.stroke();

    ctx.fillStyle = '#FB7185';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('呈堂证供 · 本局最扎心瞬间', 76, 1094);

    const topEvidence = payload.evidenceList.slice(-3);
    if (topEvidence.length === 0) {
      ctx.fillStyle = '#94A3B8';
      ctx.font = '400 22px "PingFang SC", sans-serif';
      ctx.fillText('你几乎什么都没动——沉默本身，也是一种表态。', 76, 1144);
    } else {
      topEvidence.forEach((ev, idx) => {
        const y = 1142 + idx * 60;
        ctx.fillStyle = '#D9B166';
        ctx.font = '600 18px "JetBrains Mono", monospace';
        ctx.fillText(`E${ev.epoch} · ${ev.elapsedSec}s`, 76, y);
        ctx.fillStyle = '#FAF6EC';
        ctx.font = '600 22px "PingFang SC", sans-serif';
        const line = wrapTextLines(ctx, `${ev.headline} — ${ev.mirrorQuip}`, 790, 1)[0] ?? ev.headline;
        ctx.fillText(line, 210, y);
      });
    }

    // Closing mirror question
    ctx.fillStyle = 'rgba(217, 177, 102, 0.1)';
    ctx.fillRect(76, 1300, W - 152, 74);
    ctx.fillStyle = '#FAF6EC';
    ctx.font = '600 22px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    const qLine = wrapTextLines(ctx, `“${payload.mirrorQuestion}”`, W - 200, 1)[0] ?? '';
    ctx.fillText(qLine, W / 2, payload.participantLine ? 1332 : 1344);
    if (payload.participantLine || payload.lineageSummary) {
      ctx.fillStyle = '#99F6E4';
      ctx.font = '500 17px "JetBrains Mono", monospace';
      const subText = [payload.participantLine, payload.lineageSummary].filter(Boolean).join(' · ');
      const sLine = wrapTextLines(ctx, subText, W - 190, 1)[0] ?? subText;
      ctx.fillText(sLine, W / 2, 1362);
    }

    // Footer watermark
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${payload.rankLabel} · ${payload.score} 混沌积分`, 76, 1404);
    ctx.textAlign = 'right';
    ctx.fillText('CIV-BIO · SPECULUM · 你以为你在造世界', W - 76, 1404);

    // Trigger PNG download
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `SPECULUM_判决书_${payload.ending.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}
