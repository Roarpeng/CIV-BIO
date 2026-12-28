import { useEffect, useRef } from 'react';
import {
  GRID_SIZE,
  getTileHoverLabel,
  type BuildToolId,
  type CitizenAgent,
  type SettlementState,
  type SettlementTile,
} from './settlementEngine';

interface IsometricSettlementCanvasProps {
  stateRef: React.MutableRefObject<SettlementState>;
  earth0Ref: React.MutableRefObject<SettlementState>;
  activeTool: BuildToolId;
  selectedCitizenId: string | null;
  interactive: boolean;
  onTileAction: (x: number, y: number, tool: BuildToolId) => void;
  onSelectCitizen: (citizenId: string | null) => void;
}

interface Projection {
  originX: number;
  originY: number;
  tileW: number;
  tileH: number;
}

function project(gx: number, gy: number, gz: number, proj: Projection): { sx: number; sy: number } {
  return {
    sx: proj.originX + (gx - gy) * (proj.tileW * 0.5),
    sy: proj.originY + (gx + gy) * (proj.tileH * 0.5) - gz * proj.tileH,
  };
}

function unproject(px: number, py: number, proj: Projection): { gx: number; gy: number } {
  const dx = (px - proj.originX) / (proj.tileW * 0.5);
  const dy = (py - proj.originY) / (proj.tileH * 0.5);
  return {
    gx: Math.round((dx + dy) * 0.5),
    gy: Math.round((dy - dx) * 0.5),
  };
}

function computeProjection(
  w: number,
  h: number,
  isDualSplit: boolean,
  side: 'left' | 'right' | 'center',
): Projection {
  if (isDualSplit) {
    const paneW = w * 0.5;
    const availH = h * 0.54; // Keep top 55% clear above bottom Epiphany bar!
    const tileW = Math.min(paneW / (GRID_SIZE * 1.12), availH / (GRID_SIZE * 0.58));
    const tileH = tileW * 0.5;
    const centerX = side === 'left' ? paneW * 0.5 : paneW * 1.5;
    const originY = Math.max(64, availH * 0.5 - (GRID_SIZE - 1) * tileH * 0.45 + 14);
    return { originX: centerX, originY, tileW, tileH };
  }

  const availW = w * 0.9;
  const availH = h * 0.74;
  const tileW = Math.max(36, Math.min(availW / (GRID_SIZE * 1.06), availH / (GRID_SIZE * 0.56)));
  const tileH = tileW * 0.5;
  const originX = w * 0.5;
  const originY = Math.max(76, (h - 90) * 0.5 - (GRID_SIZE - 1) * tileH * 0.47);
  return { originX, originY, tileW, tileH };
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tw: number,
  th: number,
): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - th * 0.5);
  ctx.lineTo(cx + tw * 0.5, cy);
  ctx.lineTo(cx, cy + th * 0.5);
  ctx.lineTo(cx - tw * 0.5, cy);
  ctx.closePath();
}

function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tw: number,
  th: number,
  height: number,
  topColor: string,
  leftColor: string,
  rightColor: string,
  strokeColor?: string,
): void {
  const hw = tw * 0.5;
  const hh = th * 0.5;
  // Left face
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy);
  ctx.lineTo(cx, cy + hh);
  ctx.lineTo(cx, cy + hh - height);
  ctx.lineTo(cx - hw, cy - height);
  ctx.closePath();
  ctx.fillStyle = leftColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
  // Right face
  ctx.beginPath();
  ctx.moveTo(cx + hw, cy);
  ctx.lineTo(cx, cy + hh);
  ctx.lineTo(cx, cy + hh - height);
  ctx.lineTo(cx + hw, cy - height);
  ctx.closePath();
  ctx.fillStyle = rightColor;
  ctx.fill();
  if (strokeColor) ctx.stroke();

  // Top face
  drawDiamond(ctx, cx, cy - height, tw, th);
  ctx.fillStyle = topColor;
  ctx.fill();
  if (strokeColor) ctx.stroke();
}

function drawWorldScene(
  ctx: CanvasRenderingContext2D,
  state: SettlementState,
  proj: Projection,
  timeSec: number,
  opts: {
    hoverTile?: { x: number; y: number } | null;
    activeTool?: BuildToolId;
    selectedCitizenId?: string | null;
    showBubbles: boolean;
    label?: string;
    labelAccent?: string;
    paneOffsetX?: number;
    paneW?: number;
  },
): void {
  const { tileW, tileH } = proj;

  // Floating island geological base slab
  const leftCorner = project(-0.5, GRID_SIZE - 0.5, 0, proj);
  const bottomCorner = project(GRID_SIZE - 0.5, GRID_SIZE - 0.5, 0, proj);
  const rightCorner = project(GRID_SIZE - 0.5, -0.5, 0, proj);
  const slabDepth = tileH * 1.15;

  // Left slab cliff
  ctx.beginPath();
  ctx.moveTo(leftCorner.sx, leftCorner.sy);
  ctx.lineTo(bottomCorner.sx, bottomCorner.sy);
  ctx.lineTo(bottomCorner.sx, bottomCorner.sy + slabDepth);
  ctx.lineTo(leftCorner.sx, leftCorner.sy + slabDepth);
  ctx.closePath();
  ctx.fillStyle = '#1E2534';
  ctx.fill();

  // Right slab cliff
  ctx.beginPath();
  ctx.moveTo(rightCorner.sx, rightCorner.sy);
  ctx.lineTo(bottomCorner.sx, bottomCorner.sy);
  ctx.lineTo(bottomCorner.sx, bottomCorner.sy + slabDepth);
  ctx.lineTo(rightCorner.sx, rightCorner.sy + slabDepth);
  ctx.closePath();
  ctx.fillStyle = '#141926';
  ctx.fill();

  // Soft ground tile layer first
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const tile = state.tiles[y][x];
      const { sx, sy } = project(x, y, 0, proj);

      // Subtle thermal color shift: cold slate-blue -> warm ember snow
      const tNorm = Math.max(0, Math.min(1, (tile.temperature + 22) / 40));
      let baseFill =
        tNorm > 0.55
          ? `rgba(116, 108, 102, 0.94)`
          : tNorm > 0.25
            ? `rgba(68, 86, 114, 0.94)`
            : `rgba(43, 58, 84, 0.95)`;
      if (tile.kind === 'lime_washed') {
        baseFill = '#CFD6DE';
      } else if (tile.kind === 'clay_pit') {
        baseFill = '#5E3D2A';
      }

      drawDiamond(ctx, sx, sy, tileW, tileH);
      ctx.fillStyle = baseFill;
      ctx.fill();

      // Subtle warm glow overlay from hearth kilns
      if (tNorm > 0.42 && tile.kind !== 'lime_washed') {
        ctx.fillStyle = `rgba(249, 145, 65, ${(tNorm - 0.35) * 0.28})`;
        ctx.fill();
      }

      ctx.strokeStyle =
        tile.kind === 'lime_washed'
          ? 'rgba(100,116,139,0.28)'
          : 'rgba(148,163,184,0.14)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // Flat ground details (moss / clay pit / lime seams)
      if (tile.kind === 'clay_pit') {
        drawDiamond(ctx, sx, sy + 1, tileW * 0.58, tileH * 0.58);
        ctx.fillStyle = '#3B2518';
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(sx - tileW * 0.08, sy, tileW * 0.14, tileH * 0.14, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(125, 195, 225, 0.36)';
        ctx.fill();
      } else if (tile.kind === 'moss_patch') {
        const isGlow = state.mossUnlockedMutationD || tile.glow > 0;
        const pulse = 0.8 + Math.sin(timeSec * 3.1 + x * 0.9 + y * 1.3) * 0.2;
        if (isGlow) {
          const rg = ctx.createRadialGradient(sx, sy, 2, sx, sy, tileW * 0.72);
          rg.addColorStop(0, `rgba(52, 211, 153, ${0.42 * pulse})`);
          rg.addColorStop(1, 'rgba(52, 211, 153, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(sx, sy, tileW * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
        // Clusters of damp moss tucked quietly into tile cracks
        for (let m = 0; m < 5; m += 1) {
          const ox = ((m * 17 + x * 7) % 11 - 5) * tileW * 0.055;
          const oy = ((m * 13 + y * 5) % 9 - 4) * tileH * 0.05;
          ctx.beginPath();
          ctx.ellipse(
            sx + ox,
            sy + oy,
            tileW * (isGlow ? 0.13 : 0.095),
            tileH * (isGlow ? 0.14 : 0.095),
            0,
            0,
            Math.PI * 2,
          );
          ctx.fillStyle = isGlow ? '#34D399' : '#2D5A3D';
          ctx.fill();
        }
      }
    }
  }

  // Painter's depth-sorted pass: buildings + citizens together!
  type RenderItem = { depth: number; draw: () => void };
  const items: RenderItem[] = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const tile = state.tiles[y][x];
      if (tile.kind === 'snow' || tile.kind === 'lime_washed' || tile.kind === 'clay_pit' || tile.kind === 'moss_patch') {
        continue;
      }
      items.push({
        depth: x + y + 0.05,
        draw: () => drawTileStructure(ctx, tile, state, proj, timeSec),
      });
    }
  }

  for (const c of state.citizens) {
    items.push({
      depth: c.x + c.y + 0.15,
      draw: () => drawCitizen(ctx, c, proj, timeSec, opts.selectedCitizenId === c.id),
    });
  }

  items.sort((a, b) => a.depth - b.depth);
  for (const it of items) it.draw();

  // Hover ghost preview & tile tooltip
  if (opts.hoverTile && opts.activeTool) {
    const { x, y } = opts.hoverTile;
    if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
      const { sx, sy } = project(x, y, 0, proj);
      drawDiamond(ctx, sx, sy, tileW * 0.96, tileH * 0.96);
      const isDanger = opts.activeTool === 'demolish';
      ctx.strokeStyle = isDanger ? '#FB7185' : '#FDE68A';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = isDanger ? 'rgba(251,113,133,0.18)' : 'rgba(253,230,138,0.16)';
      ctx.fill();

      // Ghost preview box for build tools
      if (opts.activeTool === 'clay_vault' || opts.activeTool === 'segregation_wall') {
        ctx.save();
        ctx.globalAlpha = 0.45;
        drawIsoBox(
          ctx,
          sx,
          sy,
          tileW * 0.84,
          tileH * 0.84,
          opts.activeTool === 'segregation_wall' ? tileH * 1.4 : tileH * 0.92,
          opts.activeTool === 'segregation_wall' ? '#475569' : '#B86B43',
          opts.activeTool === 'segregation_wall' ? '#334155' : '#8A482A',
          opts.activeTool === 'segregation_wall' ? '#1E293B' : '#6A351D',
        );
        ctx.restore();
      } else if (opts.activeTool === 'bio_leaf_dome') {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(sx, sy - tileH * 0.25, tileW * 0.36, Math.PI, 0);
        ctx.fillStyle = '#34D399';
        ctx.fill();
        ctx.restore();
      }

      // Crisp small hover tag right under tile
      const tile = state.tiles[y][x];
      const tagText = `${getTileHoverLabel(tile, state.mossUnlockedMutationD)} · ${tile.temperature}°C`;
      ctx.font = '11px ui-monospace, SFMono-Regular, monospace';
      const tw = ctx.measureText(tagText).width + 12;
      const tx = sx - tw * 0.5;
      const ty = sy + tileH * 0.6;
      ctx.fillStyle = 'rgba(7, 11, 20, 0.92)';
      ctx.fillRect(tx, ty, tw, 19);
      ctx.strokeStyle = 'rgba(217,177,102,0.5)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(tx, ty, tw, 19);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(tagText, tx + 6, ty + 13);
    }
  }

  // Last build floating feedback
  if (state.lastBuildFeedback && state.totalElapsedSec < state.lastBuildFeedback.untilSec) {
    const fb = state.lastBuildFeedback;
    const { sx, sy } = project(fb.x, fb.y, 1.35, proj);
    const alpha = Math.min(1, (fb.untilSec - state.totalElapsedSec) * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 11.5px system-ui, sans-serif';
    const w = ctx.measureText(fb.text).width;
    ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
    ctx.fillRect(sx - w * 0.5 - 6, sy - 16, w + 12, 20);
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(fb.text, sx - w * 0.5, sy - 2);
    ctx.restore();
  }

  // Snow, spores & build dust particles
  for (const p of state.particles) {
    const { sx, sy } = project(p.x, p.y, p.z, proj);
    const alpha = p.kind === 'snow' ? 0.68 : 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // In-world floating speech bubbles (max 3 active to stay clean and readable)
  if (opts.showBubbles) {
    const active = state.citizens
      .filter((c) => c.bubbleText && state.totalElapsedSec < c.bubbleUntilSec)
      .slice(0, 3);
    for (let i = 0; i < active.length; i += 1) {
      const c = active[i];
      const { sx, sy } = project(c.x, c.y, c.isChild ? 0.95 : 1.15, proj);
      const text = `${c.name}：${c.bubbleText}`;
      ctx.font = '11.5px system-ui, -apple-system, sans-serif';
      const padX = 8;
      const bw = Math.min(280, ctx.measureText(text).width + padX * 2);
      const bx = sx - bw * 0.5;
      const by = sy - 30 - (i % 2) * 18;
      const border =
        c.bubbleTone === 'wonder'
          ? '#34D399'
          : c.bubbleTone === 'warn'
            ? '#FB7185'
            : c.bubbleTone === 'cold'
              ? '#7DD3FC'
              : '#D9B166';
      ctx.fillStyle = 'rgba(8, 12, 22, 0.94)';
      ctx.fillRect(bx, by, bw, 22);
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, bw, 22);
      ctx.fillStyle = '#FAF6EC';
      ctx.fillText(text, bx + padX, by + 15, bw - padX * 2);
    }
  }

  // Dual-island pane label
  if (opts.label && opts.paneW) {
    const lx = (opts.paneOffsetX ?? 0) + 18;
    const ly = 72;
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, monospace';
    const lw = ctx.measureText(opts.label).width + 18;
    ctx.fillStyle = 'rgba(8, 12, 22, 0.88)';
    ctx.fillRect(lx, ly, lw, 24);
    ctx.strokeStyle = opts.labelAccent || '#D9B166';
    ctx.lineWidth = 1;
    ctx.strokeRect(lx, ly, lw, 24);
    ctx.fillStyle = opts.labelAccent || '#FDE68A';
    ctx.fillText(opts.label, lx + 9, ly + 16);
  }
}

function drawTileStructure(
  ctx: CanvasRenderingContext2D,
  tile: SettlementTile,
  state: SettlementState,
  proj: Projection,
  timeSec: number,
): void {
  const { tileW, tileH } = proj;
  const { sx, sy } = project(tile.x, tile.y, 0, proj);

  if (tile.kind === 'forest') {
    // Trunk
    ctx.fillStyle = '#4B3220';
    ctx.fillRect(sx - 2, sy - tileH * 0.45, 4, tileH * 0.48);
    // Layered pine tiers dusted with snow
    const tiers = [
      { oy: 0.35, r: 0.34, h: 0.65, col: '#143F34' },
      { oy: 0.72, r: 0.25, h: 0.6, col: '#1B5242' },
    ];
    for (const tr of tiers) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - tileH * (tr.oy + tr.h));
      ctx.lineTo(sx - tileW * tr.r, sy - tileH * tr.oy);
      ctx.lineTo(sx + tileW * tr.r, sy - tileH * tr.oy);
      ctx.closePath();
      ctx.fillStyle = tr.col;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(sx, sy - tileH * 1.32);
    ctx.lineTo(sx - tileW * 0.1, sy - tileH * 1.05);
    ctx.lineTo(sx + tileW * 0.1, sy - tileH * 1.05);
    ctx.closePath();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.fill();
    return;
  }

  if (tile.kind === 'kiln') {
    // Warm hearth radial halo
    const flicker = 0.86 + Math.sin(timeSec * 5.2 + tile.x) * 0.14;
    const rg = ctx.createRadialGradient(sx, sy - tileH * 0.3, 4, sx, sy, tileW * 2.1);
    rg.addColorStop(0, `rgba(251, 146, 60, ${0.42 * flicker})`);
    rg.addColorStop(0.5, `rgba(234, 88, 12, ${0.14 * flicker})`);
    rg.addColorStop(1, 'rgba(234, 88, 12, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx, sy, tileW * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta dome kiln
    drawIsoBox(
      ctx,
      sx,
      sy,
      tileW * 0.82,
      tileH * 0.82,
      tileH * 0.9,
      tile.ancient ? '#8C4D32' : '#C26133',
      tile.ancient ? '#6B3822' : '#964320',
      tile.ancient ? '#4F2817' : '#703016',
      'rgba(0,0,0,0.35)',
    );
    // Glowing hearth door
    ctx.beginPath();
    ctx.arc(sx - tileW * 0.18, sy - tileH * 0.08, tileW * 0.11, Math.PI, 0);
    ctx.fillStyle = '#FDBA74';
    ctx.fill();
    // Chimney smoke puff
    const puffY = (timeSec * 14 + tile.x * 9) % 24;
    ctx.fillStyle = `rgba(226, 232, 240, ${Math.max(0, 0.36 - puffY / 68)})`;
    ctx.beginPath();
    ctx.arc(sx + puffY * 0.28, sy - tileH * 1.1 - puffY, 4 + puffY * 0.22, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (tile.kind === 'clay_vault') {
    const h = tile.ancient ? tileH * 1.05 : tileH * 0.92;
    drawIsoBox(
      ctx,
      sx,
      sy,
      tileW * 0.88,
      tileH * 0.88,
      h,
      tile.ancient ? '#6C4C3D' : '#9C5A3C',
      tile.ancient ? '#4E352A' : '#743F28',
      tile.ancient ? '#3B261E' : '#572E1C',
      'rgba(0,0,0,0.32)',
    );
    // Signature tiny "bowl-sized sky" smoke hole on the solid roof!
    ctx.beginPath();
    ctx.ellipse(sx, sy - h, tileW * 0.13, tileH * 0.13, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#141B29';
    ctx.fill();
    ctx.strokeStyle = 'rgba(253, 186, 116, 0.3)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    return;
  }

  if (tile.kind === 'segregation_wall') {
    drawIsoBox(
      ctx,
      sx,
      sy,
      tileW * 0.9,
      tileH * 0.9,
      tileH * 1.65,
      '#334155',
      '#1E293B',
      '#0F172A',
      'rgba(148,163,184,0.22)',
    );
    // Thin crimson boundary trim
    ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
    ctx.fillRect(sx - tileW * 0.26, sy - tileH * 1.55, tileW * 0.52, 2);
    return;
  }

  if (tile.kind === 'sky_corridor') {
    // Open airy porcelain skybridge frame — light passes right through!
    const h = tileH * 0.55;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.82)';
    ctx.lineWidth = 1.6;
    drawDiamond(ctx, sx, sy - h, tileW * 0.86, tileH * 0.86);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
    ctx.fill();
    ctx.stroke();
    // 4 slender pillars
    for (const [ox, oy] of [
      [-tileW * 0.36, 0],
      [tileW * 0.36, 0],
      [0, -tileH * 0.36],
      [0, tileH * 0.36],
    ]) {
      ctx.beginPath();
      ctx.moveTo(sx + ox, sy + oy);
      ctx.lineTo(sx + ox, sy + oy - h);
      ctx.stroke();
    }
    return;
  }

  if (tile.kind === 'bio_leaf_dome') {
    const pulse = 0.88 + Math.sin(timeSec * 2.5 + tile.x) * 0.12;
    const rg = ctx.createRadialGradient(sx, sy - tileH * 0.4, 3, sx, sy - tileH * 0.3, tileW * 1.35);
    rg.addColorStop(0, `rgba(52, 211, 153, ${0.46 * pulse})`);
    rg.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx, sy - tileH * 0.25, tileW * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Translucent emerald living membrane dome (open to the stars!)
    ctx.beginPath();
    ctx.ellipse(sx, sy, tileW * 0.42, tileH * 0.44, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.32)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(sx, sy - tileH * 0.1, tileW * 0.36, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = `rgba(52, 211, 153, ${0.55 * pulse})`;
    ctx.fill();
    ctx.strokeStyle = '#A7F3D0';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Delicate inner vein ribs
    ctx.strokeStyle = 'rgba(209, 250, 229, 0.7)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(sx, sy - tileH * 0.1 - tileW * 0.36);
    ctx.lineTo(sx, sy - tileH * 0.1);
    ctx.stroke();
    return;
  }

  if (tile.kind === 'a_prime_stake') {
    // Red-gold construction stake planted by A' syndicate
    const blink = Math.sin(timeSec * 5) > 0;
    ctx.strokeStyle = '#FB7185';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 2);
    ctx.lineTo(sx, sy - tileH * 1.45);
    ctx.stroke();
    ctx.fillStyle = blink ? '#FDE68A' : '#FB7185';
    ctx.beginPath();
    ctx.arc(sx, sy - tileH * 1.5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    drawDiamond(ctx, sx, sy, tileW * 0.65, tileH * 0.65);
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    return;
  }

  if (tile.kind === 'a_prime_tower') {
    // Cold steel-blue silicon/glass skyscraper
    const h = tileH * 2.35;
    drawIsoBox(
      ctx,
      sx,
      sy,
      tileW * 0.74,
      tileH * 0.74,
      h,
      '#7DD3FC',
      '#0369A1',
      '#0C4A6E',
      'rgba(186,230,253,0.45)',
    );
    // Horizontal glass window bands
    ctx.strokeStyle = 'rgba(224,242,254,0.65)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i += 1) {
      const wy = sy - (h * i) / 5;
      ctx.beginPath();
      ctx.moveTo(sx - tileW * 0.3, wy);
      ctx.lineTo(sx, wy + tileH * 0.25);
      ctx.lineTo(sx + tileW * 0.3, wy);
      ctx.stroke();
    }
  }
}

function drawCitizen(
  ctx: CanvasRenderingContext2D,
  c: CitizenAgent,
  proj: Projection,
  timeSec: number,
  selected: boolean,
): void {
  const { sx, sy } = project(c.x, c.y, 0, proj);
  const bob = Math.abs(Math.sin(c.walkPhase)) * (c.isChild ? 2.8 : 3.4);
  const shiver = c.warmth < 32 ? Math.sin(timeSec * 28 + c.x * 5) * 1.4 : 0;
  const px = sx + shiver;
  const py = sy - bob;
  const scale = c.isChild ? 0.74 : 1;

  // Ground shadow / selection ring
  ctx.beginPath();
  ctx.ellipse(sx, sy + 2, 7.5 * scale, 4 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Body cloak
  ctx.fillStyle = c.robeColor;
  ctx.beginPath();
  ctx.roundRect(px - 5 * scale, py - 15 * scale, 10 * scale, 14 * scale, 3);
  ctx.fill();

  // Head
  ctx.fillStyle = '#F6D5B0';
  ctx.beginPath();
  ctx.arc(px, py - 18.5 * scale, 4.2 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Carried wood or clay dot
  if (c.carry !== 'none') {
    ctx.fillStyle = c.carry === 'wood' ? '#92400E' : '#D97742';
    ctx.fillRect(px + 4 * scale, py - 12 * scale, 5 * scale, 5 * scale);
  }
}

export function IsometricSettlementCanvas({
  stateRef,
  earth0Ref,
  activeTool,
  selectedCitizenId,
  interactive,
  onTileAction,
  onSelectCitizen,
}: IsometricSettlementCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverRef = useRef<{ x: number; y: number } | null>(null);
  const draggingRef = useRef<boolean>(false);
  const lastPaintedRef = useRef<string>('');
  const toolRef = useRef<BuildToolId>(activeTool);
  const selectedRef = useRef<string | null>(selectedCitizenId);
  const interactiveRef = useRef<boolean>(interactive);

  toolRef.current = activeTool;
  selectedRef.current = selectedCitizenId;
  interactiveRef.current = interactive;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const getCanvasPoint = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { px: e.clientX - rect.left, py: e.clientY - rect.top, w: rect.width, h: rect.height };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactiveRef.current) return;
      const { px, py, w, h } = getCanvasPoint(e);
      const st = stateRef.current;
      const isDual = st.generation === 5;
      if (isDual && px < w * 0.5) {
        hoverRef.current = null;
        return;
      }
      const proj = computeProjection(w, h, isDual, isDual ? 'right' : 'center');
      const { gx, gy } = unproject(px, py, proj);
      if (gx >= 0 && gx < GRID_SIZE && gy >= 0 && gy < GRID_SIZE) {
        hoverRef.current = { x: gx, y: gy };
        if (draggingRef.current && toolRef.current !== 'inspect') {
          const key = `${gx},${gy}`;
          if (lastPaintedRef.current !== key) {
            lastPaintedRef.current = key;
            onTileAction(gx, gy, toolRef.current);
          }
        }
      } else {
        hoverRef.current = null;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || !interactiveRef.current) return;
      const { px, py, w, h } = getCanvasPoint(e);
      const st = stateRef.current;
      const isDual = st.generation === 5;
      if (isDual && px < w * 0.5) return;
      const proj = computeProjection(w, h, isDual, isDual ? 'right' : 'center');

      // Check direct citizen click first when inspecting or clicking directly on a person
      if (toolRef.current === 'inspect') {
        let bestId: string | null = null;
        let bestD = 22;
        for (const c of st.citizens) {
          const pt = project(c.x, c.y, 0.45, proj);
          const d = Math.hypot(pt.sx - px, pt.sy - py);
          if (d < bestD) {
            bestD = d;
            bestId = c.id;
          }
        }
        onSelectCitizen(bestId);
        return;
      }

      const { gx, gy } = unproject(px, py, proj);
      if (gx >= 0 && gx < GRID_SIZE && gy >= 0 && gy < GRID_SIZE) {
        draggingRef.current = true;
        lastPaintedRef.current = `${gx},${gy}`;
        onTileAction(gx, gy, toolRef.current);
      }
    };

    const handlePointerUp = () => {
      draggingRef.current = false;
      lastPaintedRef.current = '';
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    let rafId = 0;
    const render = (nowMs: number) => {
      const timeSec = nowMs * 0.001;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width);
      const h = Math.max(240, rect.height);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const st = stateRef.current;
      // Cold deep night sky background
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.4, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      if (st.mossUnlockedMutationD) {
        bgGrad.addColorStop(0, '#10242A');
        bgGrad.addColorStop(1, '#050810');
      } else {
        bgGrad.addColorStop(0, '#111B2E');
        bgGrad.addColorStop(1, '#050810');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle Mutation D bloom flash
      if (st.mutationFlashSec > 0) {
        ctx.fillStyle = `rgba(52, 211, 153, ${Math.min(0.18, st.mutationFlashSec * 0.04)})`;
        ctx.fillRect(0, 0, w, h);
      }

      if (st.generation === 5) {
        // Dual-Island Side-by-Side Comparison!
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w * 0.5, h);
        ctx.clip();
        drawWorldScene(
          ctx,
          earth0Ref.current,
          computeProjection(w, h, true, 'left'),
          timeSec,
          {
            showBubbles: false,
            label: '◀ 0 号现实地球 · 玻璃硅片单轨',
            labelAccent: '#FB7185',
            paneOffsetX: 0,
            paneW: w * 0.5,
          },
        );
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.5, 0, w * 0.5, h);
        ctx.clip();
        drawWorldScene(
          ctx,
          st,
          computeProjection(w, h, true, 'right'),
          timeSec,
          {
            hoverTile: hoverRef.current,
            activeTool: toolRef.current,
            selectedCitizenId: selectedRef.current,
            showBubbles: true,
            label: '你的五代镜像城邦 ▶',
            labelAccent: '#34D399',
            paneOffsetX: w * 0.5,
            paneW: w * 0.5,
          },
        );
        ctx.restore();

        // Crisp brass mirror divider
        ctx.strokeStyle = 'rgba(217, 177, 102, 0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 48);
        ctx.lineTo(w * 0.5, h * 0.55);
        ctx.stroke();
      } else {
        drawWorldScene(
          ctx,
          st,
          computeProjection(w, h, false, 'center'),
          timeSec,
          {
            hoverTile: interactiveRef.current ? hoverRef.current : null,
            activeTool: toolRef.current,
            selectedCitizenId: selectedRef.current,
            showBubbles: interactiveRef.current,
          },
        );
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [stateRef, earth0Ref, onTileAction, onSelectCitizen]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="settlement-canvas"
      className="fixed inset-0 w-full h-full block touch-none select-none cursor-crosshair"
    />
  );
}
