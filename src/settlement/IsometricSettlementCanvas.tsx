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

const CITIZEN_PICK_RADIUS_PX = 34;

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
  const originY = Math.max(78, (h - 86) * 0.5 - (GRID_SIZE - 1) * tileH * 0.47);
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

function findNearestCitizen(
  citizens: CitizenAgent[],
  px: number,
  py: number,
  proj: Projection,
  maxDistPx: number,
): string | null {
  let bestId: string | null = null;
  let bestD = maxDistPx;
  for (const c of citizens) {
    const pt = project(c.x, c.y, c.downed ? 0.1 : 0.45, proj);
    const d = Math.hypot(pt.sx - px, pt.sy - py);
    if (d < bestD) {
      bestD = d;
      bestId = c.id;
    }
  }
  return bestId;
}

function hasPipeNeighbor(state: SettlementState, x: number, y: number, dx: number, dy: number): boolean {
  const nx = x + dx;
  const ny = y + dy;
  if (nx < 0 || ny < 0 || nx >= GRID_SIZE || ny >= GRID_SIZE) return false;
  const kind = state.tiles[ny][nx].kind;
  return kind === 'pneumatic_pipe' || kind === 'kiln' || kind === 'bio_leaf_dome';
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
      const tNorm = Math.max(0, Math.min(1, (tile.temperature + 26) / 44));
      let baseFill =
        tNorm > 0.55
          ? 'rgba(116, 108, 102, 0.94)'
          : tNorm > 0.25
            ? 'rgba(68, 86, 114, 0.94)'
            : 'rgba(36, 51, 78, 0.96)';
      if (tile.kind === 'lime_washed') {
        baseFill = '#CFD6DE';
      } else if (tile.kind === 'clay_pit') {
        baseFill = '#5E3D2A';
      } else if (tile.kind === 'rot_spore') {
        baseFill = tile.dormant ? '#3A3A44' : '#321D3E';
      }

      drawDiamond(ctx, sx, sy, tileW, tileH);
      ctx.fillStyle = baseFill;
      ctx.fill();

      // Subtle warm glow overlay from lit hearth kilns
      if (tNorm > 0.42 && tile.kind !== 'lime_washed' && tile.kind !== 'rot_spore') {
        ctx.fillStyle = `rgba(249, 145, 65, ${(tNorm - 0.35) * 0.26})`;
        ctx.fill();
      }

      ctx.strokeStyle =
        tile.kind === 'lime_washed'
          ? 'rgba(100,116,139,0.28)'
          : tile.kind === 'rot_spore'
            ? tile.dormant
              ? 'rgba(148,163,184,0.35)'
              : 'rgba(192,132,252,0.52)'
            : 'rgba(148,163,184,0.14)';
      ctx.lineWidth = tile.kind === 'rot_spore' && !tile.dormant ? 1.05 : 0.7;
      ctx.stroke();

      // Flat ground details (moss / clay pit / rot spore)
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
      } else if (tile.kind === 'rot_spore') {
        const isDormant = Boolean(tile.dormant);
        const charge = Math.max(0.2, Math.min(1, tile.sporeCharge ?? 0.5));
        const pulse = 0.78 + Math.sin(timeSec * (isDormant ? 1.2 : 4.2) + x * 1.1 + y * 0.8) * 0.22;

        if (!isDormant) {
          const rg = ctx.createRadialGradient(sx, sy, 2, sx, sy, tileW * (0.62 + charge * 0.28));
          rg.addColorStop(0, `rgba(168, 85, 247, ${0.44 * pulse})`);
          rg.addColorStop(0.55, `rgba(88, 28, 135, ${0.22 * pulse})`);
          rg.addColorStop(1, 'rgba(88, 28, 135, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(sx, sy, tileW * (0.62 + charge * 0.28), 0, Math.PI * 2);
          ctx.fill();

          // Dark-violet radiating veins showing contagious pressure
          ctx.strokeStyle = `rgba(192, 132, 252, ${0.55 * pulse})`;
          ctx.lineWidth = 1.1;
          for (let v = 0; v < 4; v += 1) {
            const ang = (Math.PI * 0.5) * v + 0.35 + Math.sin(timeSec * 1.7 + v) * 0.08;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + Math.cos(ang) * tileW * 0.34, sy + Math.sin(ang) * tileH * 0.34);
            ctx.stroke();
          }
        }

        // Spore pustules (dormant muted gray vs active pulsing dark purple)
        const count = isDormant ? 4 : 6;
        for (let s = 0; s < count; s += 1) {
          const ox = ((s * 19 + x * 11) % 11 - 5) * tileW * 0.052;
          const oy = ((s * 13 + y * 7) % 9 - 4) * tileH * 0.048;
          const r = tileW * (isDormant ? 0.068 : 0.072 + charge * 0.032) * (isDormant ? 1 : pulse);
          ctx.beginPath();
          ctx.ellipse(sx + ox, sy + oy, r, r * 0.72, 0, 0, Math.PI * 2);
          ctx.fillStyle = isDormant ? '#6B7280' : s % 2 === 0 ? '#7E22CE' : '#C084FC';
          ctx.fill();
        }
      }
    }
  }

  // Crisis spatial ripple ring (brief directional highlight on canvas)
  if (state.lastCrisisEvent) {
    const evt = state.lastCrisisEvent;
    const { sx, sy } = project(evt.x, evt.y, 0.05, proj);
    const wave = (timeSec * 1.4) % 1;
    const color =
      evt.kind === 'kiln_out'
        ? `rgba(249, 115, 22, ${0.75 * (1 - wave)})`
        : evt.kind === 'rot_spread'
          ? `rgba(192, 132, 252, ${0.8 * (1 - wave)})`
          : evt.kind === 'frostbite'
            ? `rgba(56, 189, 248, ${0.8 * (1 - wave)})`
            : evt.kind === 'mutation_d'
              ? `rgba(52, 211, 153, ${0.8 * (1 - wave)})`
              : `rgba(244, 63, 94, ${0.8 * (1 - wave)})`;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sx, sy, tileW * (0.35 + wave * 1.1), tileH * (0.35 + wave * 1.1), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Painter's depth-sorted pass: buildings + citizens together!
  type RenderItem = { depth: number; draw: () => void };
  const items: RenderItem[] = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const tile = state.tiles[y][x];
      if (
        tile.kind === 'snow' ||
        tile.kind === 'lime_washed' ||
        tile.kind === 'clay_pit' ||
        tile.kind === 'moss_patch' ||
        tile.kind === 'rot_spore'
      ) {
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

      // Ghost preview for build tools
      ctx.save();
      ctx.globalAlpha = 0.48;
      if (opts.activeTool === 'clay_vault' || opts.activeTool === 'segregation_wall' || opts.activeTool === 'kiln') {
        drawIsoBox(
          ctx,
          sx,
          sy,
          tileW * 0.84,
          tileH * 0.84,
          opts.activeTool === 'segregation_wall' ? tileH * 1.45 : tileH * 0.92,
          opts.activeTool === 'segregation_wall'
            ? '#475569'
            : opts.activeTool === 'kiln'
              ? '#EA580C'
              : '#B86B43',
          opts.activeTool === 'segregation_wall'
            ? '#334155'
            : opts.activeTool === 'kiln'
              ? '#C2410C'
              : '#8A482A',
          opts.activeTool === 'segregation_wall'
            ? '#1E293B'
            : opts.activeTool === 'kiln'
              ? '#9A3412'
              : '#6A351D',
        );
      } else if (opts.activeTool === 'bio_leaf_dome') {
        ctx.beginPath();
        ctx.arc(sx, sy - tileH * 0.25, tileW * 0.36, Math.PI, 0);
        ctx.fillStyle = '#34D399';
        ctx.fill();
      } else if (opts.activeTool === 'market_stall') {
        drawDiamond(ctx, sx, sy - tileH * 0.82, tileW * 0.82, tileH * 0.82);
        ctx.fillStyle = '#F59E0B';
        ctx.fill();
      } else if (opts.activeTool === 'crystal_pillar') {
        ctx.beginPath();
        ctx.moveTo(sx, sy - tileH * 1.65);
        ctx.lineTo(sx - tileW * 0.16, sy - tileH * 0.2);
        ctx.lineTo(sx + tileW * 0.16, sy - tileH * 0.2);
        ctx.closePath();
        ctx.fillStyle = '#22D3EE';
        ctx.fill();
      } else if (opts.activeTool === 'pneumatic_pipe') {
        ctx.beginPath();
        ctx.arc(sx, sy - tileH * 0.28, tileW * 0.22, Math.PI, 0);
        ctx.fillStyle = '#D97706';
        ctx.fill();
      } else if (opts.activeTool === 'sky_corridor') {
        drawDiamond(ctx, sx, sy - tileH * 0.52, tileW * 0.84, tileH * 0.84);
        ctx.fillStyle = '#BAE6FD';
        ctx.fill();
      }
      ctx.restore();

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
    const alpha = p.kind === 'snow' ? 0.72 : 1 - p.life / p.maxLife;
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
      const { sx, sy } = project(c.x, c.y, c.downed ? 0.75 : c.isChild ? 0.95 : 1.18, proj);
      const text = `${c.name}：${c.bubbleText}`;
      ctx.font = '11.5px system-ui, -apple-system, sans-serif';
      const padX = 8;
      const bw = Math.min(280, ctx.measureText(text).width + padX * 2);
      const bx = sx - bw * 0.5;
      const by = sy - 32 - (i % 2) * 19;
      const border =
        c.bubbleTone === 'wonder'
          ? '#34D399'
          : c.bubbleTone === 'warn'
            ? '#FB7185'
            : c.bubbleTone === 'cold'
              ? '#7DD3FC'
              : '#D9B166';
      ctx.fillStyle = 'rgba(8, 12, 22, 0.95)';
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
    const ly = 64;
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, monospace';
    const lw = ctx.measureText(opts.label).width + 18;
    ctx.fillStyle = 'rgba(8, 12, 22, 0.9)';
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
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.fill();
    return;
  }

  if (tile.kind === 'kiln') {
    const isLit = state.kilnLit && tile.lit !== false;

    if (isLit) {
      // Warm hearth radial halo
      const flicker = 0.86 + Math.sin(timeSec * 5.2 + tile.x) * 0.14;
      const rg = ctx.createRadialGradient(sx, sy - tileH * 0.3, 4, sx, sy, tileW * 2.15);
      rg.addColorStop(0, `rgba(251, 146, 60, ${0.46 * flicker})`);
      rg.addColorStop(0.5, `rgba(234, 88, 12, ${0.16 * flicker})`);
      rg.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(sx, sy, tileW * 2.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Terracotta dome kiln (cold gray ash when extinguished!)
    drawIsoBox(
      ctx,
      sx,
      sy,
      tileW * 0.82,
      tileH * 0.82,
      tileH * 0.9,
      isLit ? (tile.ancient ? '#8C4D32' : '#C26133') : '#4B5563',
      isLit ? (tile.ancient ? '#6B3822' : '#964320') : '#374151',
      isLit ? (tile.ancient ? '#4F2817' : '#703016') : '#1F2937',
      isLit ? 'rgba(0,0,0,0.35)' : 'rgba(148,163,184,0.3)',
    );

    // Hearth door: glowing ember vs dead ash
    ctx.beginPath();
    ctx.arc(sx - tileW * 0.18, sy - tileH * 0.08, tileW * 0.11, Math.PI, 0);
    ctx.fillStyle = isLit ? '#FDBA74' : '#0F172A';
    ctx.fill();

    if (isLit) {
      // Chimney smoke puff
      const puffY = (timeSec * 14 + tile.x * 9) % 24;
      ctx.fillStyle = `rgba(226, 232, 240, ${Math.max(0, 0.38 - puffY / 68)})`;
      ctx.beginPath();
      ctx.arc(sx + puffY * 0.28, sy - tileH * 1.1 - puffY, 4 + puffY * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Extinguished frost cross indicator above chimney
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)';
      ctx.lineWidth = 1.6;
      const fx = sx;
      const fy = sy - tileH * 1.38 + Math.sin(timeSec * 4) * 1.5;
      ctx.beginPath();
      ctx.moveTo(fx - 4, fy - 4);
      ctx.lineTo(fx + 4, fy + 4);
      ctx.moveTo(fx + 4, fy - 4);
      ctx.lineTo(fx - 4, fy + 4);
      ctx.stroke();
    }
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
    ctx.fillStyle = 'rgba(244, 63, 94, 0.6)';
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

  if (tile.kind === 'market_stall') {
    // Warm wooden awning & communal credit scale (no-money bazaar!)
    const h = tileH * 0.95;
    const rg = ctx.createRadialGradient(sx, sy - tileH * 0.35, 2, sx, sy, tileW * 1.15);
    rg.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
    rg.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx, sy, tileW * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Counter table
    drawIsoBox(ctx, sx, sy, tileW * 0.62, tileH * 0.62, tileH * 0.28, '#92400E', '#78350F', '#451A03');

    // 4 timber posts
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;
    for (const [ox, oy] of [
      [-tileW * 0.32, 0],
      [tileW * 0.32, 0],
      [0, -tileH * 0.3],
      [0, tileH * 0.3],
    ]) {
      ctx.beginPath();
      ctx.moveTo(sx + ox, sy + oy);
      ctx.lineTo(sx + ox, sy + oy - h);
      ctx.stroke();
    }

    // Warm yellow striped awning roof
    drawDiamond(ctx, sx, sy - h, tileW * 0.88, tileH * 0.88);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Accent awning band
    drawDiamond(ctx, sx, sy - h, tileW * 0.48, tileH * 0.48);
    ctx.fillStyle = '#FDE68A';
    ctx.fill();

    // Tiny hanging brass balance scale under center eaves
    const sway = Math.sin(timeSec * 2.2 + tile.x) * 1.4;
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy - h * 0.9);
    ctx.lineTo(sx + sway, sy - h * 0.56);
    ctx.moveTo(sx + sway - 5.5, sy - h * 0.56);
    ctx.lineTo(sx + sway + 5.5, sy - h * 0.56);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(sx + sway - 5.5, sy - h * 0.49, 2.1, 0, Math.PI * 2);
    ctx.arc(sx + sway + 5.5, sy - h * 0.49, 2.1, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (tile.kind === 'crystal_pillar') {
    // Hexagonal cyan acoustic memory crystal pillar (pacifies rot spores!)
    const pulse = 0.82 + Math.sin(timeSec * 3.0 + tile.x + tile.y) * 0.18;
    const rg = ctx.createRadialGradient(sx, sy - tileH * 0.65, 2, sx, sy - tileH * 0.4, tileW * 1.35);
    rg.addColorStop(0, `rgba(34, 211, 238, ${0.42 * pulse})`);
    rg.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx, sy - tileH * 0.4, tileW * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Expanding acoustic resonance ring
    const ring = (timeSec * 0.85 + tile.x * 0.37) % 1;
    ctx.strokeStyle = `rgba(103, 232, 249, ${0.55 * (1 - ring)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(sx, sy, tileW * (0.28 + ring * 1.05), tileH * (0.28 + ring * 1.05), 0, 0, Math.PI * 2);
    ctx.stroke();

    // Stone pedestal
    drawIsoBox(ctx, sx, sy, tileW * 0.56, tileH * 0.56, tileH * 0.25, '#475569', '#334155', '#1E293B');

    // Tall faceted hexagonal cyan prism
    const topY = sy - tileH * 1.78;
    const baseY = sy - tileH * 0.25;
    const rw = tileW * 0.16;
    ctx.beginPath();
    ctx.moveTo(sx, topY);
    ctx.lineTo(sx - rw, baseY - tileH * 0.12);
    ctx.lineTo(sx - rw * 0.4, baseY + tileH * 0.08);
    ctx.lineTo(sx + rw * 0.4, baseY + tileH * 0.08);
    ctx.lineTo(sx + rw, baseY - tileH * 0.12);
    ctx.closePath();
    ctx.fillStyle = '#06B6D4';
    ctx.fill();
    ctx.strokeStyle = '#CFFAFE';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Bright center facet highlight
    ctx.beginPath();
    ctx.moveTo(sx, topY);
    ctx.lineTo(sx - rw * 0.4, baseY + tileH * 0.08);
    ctx.lineTo(sx + rw * 0.4, baseY + tileH * 0.08);
    ctx.closePath();
    ctx.fillStyle = '#67E8F9';
    ctx.fill();
    return;
  }

  if (tile.kind === 'pneumatic_pipe') {
    // Brass pneumatic conduit & thermal accumulator dome (no-fossil heating grid!)
    const active = tile.glow > 0.05 && state.kilnLit;
    const pulse = active ? 0.72 + Math.sin(timeSec * 4.5 + tile.x * 0.8 + tile.y * 0.8) * 0.28 : 0.35;

    // Draw brass connector segments toward adjacent pipes / kilns / domes
    const dirs: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dx, dy] of dirs) {
      if (!hasPipeNeighbor(state, tile.x, tile.y, dx, dy)) continue;
      const npt = project(tile.x + dx * 0.5, tile.y + dy * 0.5, 0.2, proj);
      const cpt = project(tile.x, tile.y, 0.2, proj);
      ctx.strokeStyle = active ? '#F59E0B' : '#78350F';
      ctx.lineWidth = Math.max(3.5, tileW * 0.11);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cpt.sx, cpt.sy);
      ctx.lineTo(npt.sx, npt.sy);
      ctx.stroke();

      ctx.strokeStyle = active ? `rgba(254, 240, 138, ${0.75 * pulse})` : 'rgba(217, 119, 6, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cpt.sx, cpt.sy - 1);
      ctx.lineTo(npt.sx, npt.sy - 1);
      ctx.stroke();
    }

    // Center brass accumulator dome
    const rg = active
      ? ctx.createRadialGradient(sx, sy - tileH * 0.2, 2, sx, sy, tileW * 1.1)
      : null;
    if (rg) {
      rg.addColorStop(0, `rgba(251, 191, 36, ${0.38 * pulse})`);
      rg.addColorStop(1, 'rgba(217, 119, 6, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(sx, sy, tileW * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Base brass flange
    ctx.beginPath();
    ctx.ellipse(sx, sy, tileW * 0.28, tileH * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#78350F';
    ctx.fill();
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Dome cap
    ctx.beginPath();
    ctx.arc(sx, sy - tileH * 0.18, tileW * 0.2, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = active ? '#D97706' : '#57534E';
    ctx.fill();
    ctx.strokeStyle = active ? '#FDE68A' : '#A8A29E';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Pressure gauge glow dot
    ctx.beginPath();
    ctx.arc(sx, sy - tileH * 0.32, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#FEF08A' : '#334155';
    ctx.fill();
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
  const scale = c.isChild ? 0.74 : 1;

  // Ground shadow / selection / frostbite halo
  ctx.beginPath();
  ctx.ellipse(sx, sy + 2, (c.downed ? 11.5 : 7.5) * scale, (c.downed ? 5 : 4) * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.46)';
  ctx.fill();

  if (c.frostbitten || c.downed) {
    const pulse = 0.65 + Math.sin(timeSec * 6.2 + c.x * 3) * 0.35;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, 12.5 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(56, 189, 248, ${0.22 * pulse})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(125, 211, 252, ${0.88 * pulse})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  if (selected) {
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, 10.5 * scale, 5.8 * scale, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Collapsed lying posture when downed by extreme cold
  if (c.downed) {
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(sx - 9 * scale, sy - 4.5 * scale, 16 * scale, 7 * scale, 3);
    ctx.fill();
    ctx.fillStyle = c.robeColor;
    ctx.beginPath();
    ctx.roundRect(sx - 8 * scale, sy - 4 * scale, 11 * scale, 6 * scale, 2);
    ctx.fill();
    ctx.fillStyle = '#D8E8F4';
    ctx.beginPath();
    ctx.arc(sx + 7.5 * scale, sy - 1.5 * scale, 3.6 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Urgent SOS badge above downed citizen
    const by = sy - 15 + Math.sin(timeSec * 7) * 1.5;
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(sx - 6, by - 9, 12, 11);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 9.5px ui-monospace, monospace';
    ctx.fillText('!', sx - 2, by);
    return;
  }

  const bob = Math.abs(Math.sin(c.walkPhase)) * (c.isChild ? 2.8 : 3.4);
  const shiver = c.frostbitten
    ? Math.sin(timeSec * 36 + c.x * 5) * 2.1
    : c.warmth < 32
      ? Math.sin(timeSec * 28 + c.x * 5) * 1.4
      : 0;
  const px = sx + shiver;
  const py = sy - bob;

  // Body cloak
  ctx.fillStyle = c.robeColor;
  ctx.beginPath();
  ctx.roundRect(px - 5 * scale, py - 15 * scale, 10 * scale, 14 * scale, 3);
  ctx.fill();

  // Head
  ctx.fillStyle = c.frostbitten ? '#DCEEFB' : '#F6D5B0';
  ctx.beginPath();
  ctx.arc(px, py - 18.5 * scale, 4.2 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Frostbite distress pip
  if (c.frostbitten) {
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(px + 6 * scale, py - 22 * scale, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#082F49';
    ctx.font = 'bold 7.5px ui-monospace, monospace';
    ctx.fillText('❄', px + 3.2 * scale, py - 19.3 * scale);
  }

  // Protest red flag held outside the segregation wall
  if (c.protesting) {
    const wave = Math.sin(timeSec * 8 + c.x) * 2;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px - 5 * scale, py - 8 * scale);
    ctx.lineTo(px - 5 * scale, py - 29 * scale);
    ctx.stroke();

    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.moveTo(px - 5 * scale, py - 29 * scale);
    ctx.lineTo(px - 15 * scale, py - 26 * scale + wave * 0.5);
    ctx.lineTo(px - 5 * scale, py - 22 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Carried wood or clay dot
  if (c.carry !== 'none') {
    ctx.fillStyle = c.carry === 'wood' ? '#92400E' : '#D97742';
    ctx.fillRect(px + 4 * scale, py - 12 * scale, 5 * scale, 5 * scale);
  }
}

function drawBlizzardOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: SettlementState,
  timeSec: number,
): void {
  // Compute pure physical blizzard intensity from current ambient temperature relative to cold snap peak
  const tempDrop = Math.max(0, state.baseAmbientTemp - state.ambientTemp);
  const peakRange = Math.max(6, state.baseAmbientTemp - state.coldSnapPeakTemp);
  const intensity = Math.max(0, Math.min(1, tempDrop / peakRange));
  if (intensity < 0.12) return;

  // Cold vignette around edges during deep cold snaps
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  vig.addColorStop(0, 'rgba(186, 230, 253, 0)');
  vig.addColorStop(1, `rgba(12, 34, 62, ${0.42 * intensity})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Diagonal wind-driven snow streaks (deterministic, zero allocation)
  const streakCount = Math.floor(18 + intensity * 46);
  ctx.save();
  ctx.strokeStyle = `rgba(224, 242, 254, ${0.14 + intensity * 0.26})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let i = 0; i < streakCount; i += 1) {
    const seedX = ((i * 197.3) % 1000) / 1000;
    const seedY = ((i * 311.7) % 1000) / 1000;
    const speed = 150 + (i % 5) * 42 + intensity * 140;
    const x = ((seedX * (w + 200) - timeSec * speed * 0.85) % (w + 200) + (w + 200)) % (w + 200) - 100;
    const y = ((seedY * (h + 120) + timeSec * speed * 0.55) % (h + 120) + (h + 120)) % (h + 120) - 60;
    const len = 10 + intensity * 18 + (i % 3) * 4;
    ctx.moveTo(x, y);
    ctx.lineTo(x - len * 0.75, y + len * 0.45);
  }
  ctx.stroke();
  ctx.restore();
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

    const getCanvasPoint = (e: MouseEvent | PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { px: e.clientX - rect.left, py: e.clientY - rect.top, w: rect.width, h: rect.height };
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      if (!interactiveRef.current) return;
      const { px, py, w, h } = getCanvasPoint(e);
      const st = stateRef.current;
      const isDual = st.generation === 5;
      if (isDual && px < w * 0.5) return;
      const proj = computeProjection(w, h, isDual, isDual ? 'right' : 'center');
      const picked = findNearestCitizen(st.citizens, px, py, proj, CITIZEN_PICK_RADIUS_PX);
      if (picked) {
        onSelectCitizen(picked);
      }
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
      if (!interactiveRef.current) return;
      const { px, py, w, h } = getCanvasPoint(e);
      const st = stateRef.current;
      const isDual = st.generation === 5;
      if (isDual && px < w * 0.5) return;
      const proj = computeProjection(w, h, isDual, isDual ? 'right' : 'center');

      // Right-click from ANY build tool directly selects the citizen for dialogue!
      if (e.button === 2) {
        e.preventDefault();
        const picked = findNearestCitizen(st.citizens, px, py, proj, CITIZEN_PICK_RADIUS_PX);
        if (picked) onSelectCitizen(picked);
        return;
      }

      if (e.button !== 0) return;

      // Left-click with inspect tool uses relaxed 34px pick radius
      if (toolRef.current === 'inspect') {
        const picked = findNearestCitizen(st.citizens, px, py, proj, CITIZEN_PICK_RADIUS_PX);
        onSelectCitizen(picked);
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

    canvas.addEventListener('contextmenu', handleContextMenu);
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
      } else if (!st.kilnLit) {
        bgGrad.addColorStop(0, '#0E1420');
        bgGrad.addColorStop(1, '#03050B');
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
            label: `你的五代镜像城邦 · 核心天空 ${Math.round(st.citySkyRatio * 100)}% ▶`,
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

        // Intensified blizzard streaks during cold snap peak
        if (interactiveRef.current) {
          drawBlizzardOverlay(ctx, w, h, st, timeSec);
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('contextmenu', handleContextMenu);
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
