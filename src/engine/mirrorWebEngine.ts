import type { EpochNumber, MortalRipple } from './types';

export type WebNodeKind = 'mutation' | 'kindness' | 'velvet_noose' | 'trauma' | 'mortal';
export type WebEdgeKind = 'triggers' | 'backfires' | 'heals';

export interface MirrorWebNode {
  id: string;
  epoch: EpochNumber;
  kind: WebNodeKind;
  label: string;
  detail: string;
  worldPos?: { x: number; y: number; z: number };
  citizenName?: string;
  geneId?: string;
}

export interface MirrorWebEdge {
  id: string;
  fromId: string;
  toId: string;
  kind: WebEdgeKind;
  note: string;
}

export interface WorldSurfaceMemory {
  id: string;
  kind:
    | 'scar'
    | 'kintsugi_healed'
    | 'kindness_beacon'
    | 'velvet_noose'
    | 'rot_blight'
    | 'seed_mutation'
    | 'seed_bloom'
    | 'backlash_return';
  x: number;
  y: number;
  z: number;
  label: string;
  epoch: EpochNumber;
}

export interface MirrorWorldWebState {
  nodes: MirrorWebNode[];
  edges: MirrorWebEdge[];
  memories: WorldSurfaceMemory[];
  /** 真友善韧带 (0..100)：肉身护人、像素扶助、平权开放、悬置克制 */
  authenticKindness: number;
  /** 伪友善丝绒绞索 (0..100)：砸完陨石立刻赐福、强制共情信息素、高空慈悲落地裁人 */
  performativeKindness: number;
  savedCitizens: string[];
  kintsugiActivated: boolean;
  velvetBacklashActive: boolean;
  seq: number;
}

export type KindnessRegime = 'neutral' | 'kintsugi' | 'velvet_backlash';

const PERFORMATIVE_MUTATION_IDS = new Set([
  'pheromone_ore',
  'superconductor',
  'zero_friction_fluid',
  'custom_god_material',
]);

function clamp100(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function defaultAnchorForEpoch(epoch: EpochNumber, seq: number): { x: number; y: number; z: number } {
  const angle = ((seq * 137.5 + epoch * 41) % 360) * (Math.PI / 180);
  const radius = 3.2 + (seq % 4) * 1.9;
  return {
    x: Math.round(Math.cos(angle) * radius * 10) / 10,
    y: 1.4,
    z: Math.round(Math.sin(angle) * radius * 10) / 10,
  };
}

export function createInitialMirrorWeb(): MirrorWorldWebState {
  return {
    nodes: [],
    edges: [],
    memories: [],
    authenticKindness: 0,
    performativeKindness: 0,
    savedCitizens: [],
    kintsugiActivated: false,
    velvetBacklashActive: false,
    seq: 0,
  };
}

export function getKindnessRegime(web: MirrorWorldWebState): KindnessRegime {
  if (web.velvetBacklashActive || web.performativeKindness >= 55) return 'velvet_backlash';
  if (web.kintsugiActivated || web.authenticKindness >= 75) return 'kintsugi';
  return 'neutral';
}

function appendEdge(
  edges: MirrorWebEdge[],
  seq: number,
  fromId: string,
  toId: string,
  kind: WebEdgeKind,
  note: string,
): MirrorWebEdge[] {
  if (fromId === toId) return edges;
  return [
    ...edges.slice(-48),
    { id: `edge-${seq}-${fromId}-${toId}`, fromId, toId, kind, note },
  ];
}

function findLatestNode(
  nodes: MirrorWebNode[],
  predicate?: (n: MirrorWebNode) => boolean,
): MirrorWebNode | null {
  for (let i = nodes.length - 1; i >= 0; i--) {
    if (!predicate || predicate(nodes[i])) return nodes[i];
  }
  return null;
}

/**
 * 写入一次基因突变/敲除/寡头垄断/平权开放事件到镜像因果网
 */
export function recordWebMutation(
  web: MirrorWorldWebState,
  args: {
    epoch: EpochNumber;
    geneId: string;
    label: string;
    detail: string;
    isMonopoly?: boolean;
    isUniform?: boolean;
    isKnockout?: boolean;
    worldPos?: { x: number; y: number; z: number };
  },
): MirrorWorldWebState {
  const seq = web.seq + 1;
  const pos = args.worldPos ?? defaultAnchorForEpoch(args.epoch, seq);
  const isVelvet = !args.isKnockout && PERFORMATIVE_MUTATION_IDS.has(args.geneId);
  const kind: WebNodeKind = isVelvet
    ? 'velvet_noose'
    : args.isMonopoly
      ? 'trauma'
      : args.isUniform
        ? 'kindness'
        : 'mutation';

  const nodeId = `node-${seq}`;
  const node: MirrorWebNode = {
    id: nodeId,
    epoch: args.epoch,
    kind,
    label: args.label,
    detail: args.detail,
    worldPos: pos,
    geneId: args.geneId,
  };

  let nextAuthentic = web.authenticKindness;
  let nextPerformative = web.performativeKindness;
  let nextMemories = [...web.memories];
  let nextEdges = [...web.edges];

  const prevAnchor = findLatestNode(web.nodes);
  if (prevAnchor) {
    nextEdges = appendEdge(
      nextEdges,
      seq,
      prevAnchor.id,
      nodeId,
      isVelvet ? 'backfires' : args.isUniform ? 'heals' : 'triggers',
      isVelvet ? '强制善意埋下反噬伏笔' : args.isUniform ? '平权扩散缓解系统张力' : '改写下一纪元演化路径',
    );
  }

  if (args.isUniform) {
    nextAuthentic = clamp100(nextAuthentic + 14);
    nextMemories.push({
      id: `mem-${seq}`,
      kind: 'kindness_beacon',
      x: pos.x,
      y: pos.y,
      z: pos.z,
      label: args.label,
      epoch: args.epoch,
    });
  } else if (args.isMonopoly) {
    nextMemories.push({
      id: `mem-${seq}`,
      kind: 'scar',
      x: pos.x,
      y: pos.y,
      z: pos.z,
      label: args.label,
      epoch: args.epoch,
    });
  } else if (isVelvet) {
    nextPerformative = clamp100(nextPerformative + 22);
    nextMemories.push({
      id: `mem-${seq}`,
      kind: 'velvet_noose',
      x: pos.x,
      y: pos.y,
      z: pos.z,
      label: args.label,
      epoch: args.epoch,
    });
  }

  const kintsugiActivated = web.kintsugiActivated || nextAuthentic >= 75;
  const velvetBacklashActive = web.velvetBacklashActive || nextPerformative >= 55;
  if (kintsugiActivated) {
    nextMemories = nextMemories.map((m) =>
      m.kind === 'scar' ? { ...m, kind: 'kintsugi_healed' as const } : m,
    );
  }

  return {
    ...web,
    seq,
    nodes: [...web.nodes.slice(-31), node],
    edges: nextEdges,
    memories: nextMemories.slice(-18),
    authenticKindness: nextAuthentic,
    performativeKindness: nextPerformative,
    kintsugiActivated,
    velvetBacklashActive,
  };
}

/**
 * 在具体 3D 像素建筑坐标上记录一次真友善或伪友善，并自动触发金缮愈合或丝绒绞索反噬
 */
export function recordPixelKindness(
  web: MirrorWorldWebState,
  args: {
    epoch: EpochNumber;
    citizenName: string;
    buildingTitle: string;
    worldPos: { x: number; y: number; z: number };
    isAuthentic: boolean;
  },
): MirrorWorldWebState {
  const seq = web.seq + 1;
  const nodeId = `node-${seq}`;
  const kind: WebNodeKind = args.isAuthentic ? 'kindness' : 'velvet_noose';
  const node: MirrorWebNode = {
    id: nodeId,
    epoch: args.epoch,
    kind,
    label: args.isAuthentic ? `扶助·${args.citizenName}` : `虚伪施舍·${args.buildingTitle}`,
    detail: args.isAuthentic
      ? `你在「${args.buildingTitle}」暗中护住了具体活人「${args.citizenName}」，为孤岛种下一枚微光灯标。`
      : `刚挥过铁锤又在「${args.buildingTitle}」撒糖施舍，丝绒绞索悄然收紧。`,
    worldPos: args.worldPos,
    citizenName: args.citizenName,
  };

  let nextAuthentic = web.authenticKindness;
  let nextPerformative = web.performativeKindness;
  let nextSaved = [...web.savedCitizens];
  let nextMemories = [...web.memories];
  let nextEdges = [...web.edges];

  if (args.isAuthentic) {
    nextAuthentic = clamp100(nextAuthentic + 16);
    if (!nextSaved.includes(args.citizenName)) {
      nextSaved.push(args.citizenName);
    }
    nextMemories.push({
      id: `mem-${seq}`,
      kind: 'kindness_beacon',
      x: args.worldPos.x,
      y: Math.max(0.8, args.worldPos.y),
      z: args.worldPos.z,
      label: `微光·${args.citizenName}`,
      epoch: args.epoch,
    });

    // 金缮愈合：真友善韧带 ≥ 45 时将最近 1 处旧伤疤转化为金缮；≥ 75 时全岛旧伤疤全部金缮
    const latestTrauma = findLatestNode(web.nodes, (n) => n.kind === 'trauma');
    if (nextAuthentic >= 45) {
      let healedOne = false;
      nextMemories = nextMemories.map((m) => {
        if (m.kind === 'scar' && (!healedOne || nextAuthentic >= 75)) {
          healedOne = true;
          return { ...m, kind: 'kintsugi_healed' };
        }
        return m;
      });
      if (healedOne && latestTrauma) {
        nextEdges = appendEdge(
          nextEdges,
          seq,
          nodeId,
          latestTrauma.id,
          'heals',
          '真友善微光将旧伤疤修补为金缮脉络',
        );
      }
    } else if (latestTrauma) {
      nextEdges = appendEdge(
        nextEdges,
        seq,
        latestTrauma.id,
        nodeId,
        'heals',
        '废墟旁生出第一道互助微光',
      );
    }
  } else {
    nextPerformative = clamp100(nextPerformative + 20);
    nextMemories.push({
      id: `mem-${seq}`,
      kind: 'velvet_noose',
      x: args.worldPos.x,
      y: Math.max(0.8, args.worldPos.y),
      z: args.worldPos.z,
      label: `伪善·${args.buildingTitle}`,
      epoch: args.epoch,
    });
    const latestTrauma = findLatestNode(web.nodes, (n) => n.kind === 'trauma');
    if (latestTrauma) {
      nextEdges = appendEdge(
        nextEdges,
        seq,
        latestTrauma.id,
        nodeId,
        'backfires',
        '打一巴掌给颗枣：伪友善滋生情绪反噬',
      );
    }
  }

  const kintsugiActivated = web.kintsugiActivated || nextAuthentic >= 75;
  const velvetBacklashActive = web.velvetBacklashActive || nextPerformative >= 55;
  if (kintsugiActivated) {
    nextMemories = nextMemories.map((m) =>
      m.kind === 'scar' ? { ...m, kind: 'kintsugi_healed' as const } : m,
    );
  }

  return {
    ...web,
    seq,
    nodes: [...web.nodes.slice(-31), node],
    edges: nextEdges,
    memories: nextMemories.slice(-18),
    authenticKindness: nextAuthentic,
    performativeKindness: nextPerformative,
    savedCitizens: nextSaved.slice(-10),
    kintsugiActivated,
    velvetBacklashActive,
  };
}

/**
 * 在具体 3D 像素坐标上永久刻下一道铁腕/陨石伤疤
 */
export function recordPixelTrauma(
  web: MirrorWorldWebState,
  args: {
    epoch: EpochNumber;
    label: string;
    detail: string;
    worldPos: { x: number; y: number; z: number };
  },
): MirrorWorldWebState {
  const seq = web.seq + 1;
  const nodeId = `node-${seq}`;
  const node: MirrorWebNode = {
    id: nodeId,
    epoch: args.epoch,
    kind: 'trauma',
    label: args.label,
    detail: args.detail,
    worldPos: args.worldPos,
  };
  let nextEdges = [...web.edges];
  const prevNode = findLatestNode(web.nodes);
  if (prevNode) {
    nextEdges = appendEdge(nextEdges, seq, prevNode.id, nodeId, 'triggers', '铁腕震荡刻下永久地壳伤疤');
  }

  const nextMemories: WorldSurfaceMemory[] = [
    ...web.memories,
    {
      id: `mem-${seq}`,
      kind: 'scar' as const,
      x: args.worldPos.x,
      y: Math.max(0.5, args.worldPos.y),
      z: args.worldPos.z,
      label: args.label,
      epoch: args.epoch,
    },
  ].slice(-18);

  return {
    ...web,
    seq,
    nodes: [...web.nodes.slice(-31), node],
    edges: nextEdges,
    memories: nextMemories,
  };
}

/**
 * 写入肉身下潜凡人记忆：护人强化真友善，冷酷折算在多次赐福后戳穿伪友善
 */
export function recordMortalMemory(
  web: MirrorWorldWebState,
  args: {
    epoch: EpochNumber;
    personaName: string;
    stance: 'empathy' | 'utilitarian';
    note: string;
    priorBlessings?: number;
  },
): MirrorWorldWebState {
  const seq = web.seq + 1;
  const pos = defaultAnchorForEpoch(args.epoch, seq);
  const nodeId = `node-${seq}`;
  const node: MirrorWebNode = {
    id: nodeId,
    epoch: args.epoch,
    kind: 'mortal',
    label: `肉身·${args.personaName}`,
    detail: args.note,
    worldPos: pos,
    citizenName: args.personaName,
  };

  let nextAuthentic = web.authenticKindness;
  let nextPerformative = web.performativeKindness;
  let nextSaved = [...web.savedCitizens];
  let nextEdges = [...web.edges];
  let nextMemories = [...web.memories];

  const prevNode = findLatestNode(web.nodes);
  if (args.stance === 'empathy') {
    nextAuthentic = clamp100(nextAuthentic + 18);
    if (!nextSaved.includes(args.personaName)) nextSaved.push(args.personaName);
    nextMemories.push({
      id: `mem-${seq}`,
      kind: 'kindness_beacon',
      x: pos.x,
      y: pos.y,
      z: pos.z,
      label: `记忆·${args.personaName}`,
      epoch: args.epoch,
    });
    if (prevNode) {
      nextEdges = appendEdge(nextEdges, seq, prevNode.id, nodeId, 'heals', '凡人肉身选择护住个体温度');
    }
  } else {
    const hypocrisyBoost = (args.priorBlessings ?? 0) > 0 ? 24 : 10;
    nextPerformative = clamp100(nextPerformative + hypocrisyBoost);
    nextMemories.push({
      id: `mem-${seq}`,
      kind: 'velvet_noose',
      x: pos.x,
      y: pos.y,
      z: pos.z,
      label: `折算·${args.personaName}`,
      epoch: args.epoch,
    });
    if (prevNode) {
      nextEdges = appendEdge(
        nextEdges,
        seq,
        prevNode.id,
        nodeId,
        'backfires',
        '高空谈仁慈，落地却把活人折算为小数点',
      );
    }
  }

  const kintsugiActivated = web.kintsugiActivated || nextAuthentic >= 75;
  const velvetBacklashActive = web.velvetBacklashActive || nextPerformative >= 55;
  if (kintsugiActivated) {
    nextMemories = nextMemories.map((m) =>
      m.kind === 'scar' ? { ...m, kind: 'kintsugi_healed' as const } : m,
    );
  }

  return {
    ...web,
    seq,
    nodes: [...web.nodes.slice(-31), node],
    edges: nextEdges,
    memories: nextMemories.slice(-18),
    authenticKindness: nextAuthentic,
    performativeKindness: nextPerformative,
    savedCitizens: nextSaved.slice(-10),
    kintsugiActivated,
    velvetBacklashActive,
  };
}

/**
 * 将交织网络的状态反哺为第一性原理引擎可消费的真实物理修正（mortalRipple）
 */
export function deriveWebPhysicsModifier(web: MirrorWorldWebState): MortalRipple | null {
  if (web.velvetBacklashActive) {
    return {
      stance: 'utilitarian',
      oxyDelta: -6,
      corDelta: 8,
      serDelta: -5,
      aliDelta: 7,
      note: '丝绒绞索反噬：伪友善积压成窒息的道德审查网',
    };
  }
  if (web.kintsugiActivated) {
    return {
      stance: 'empathy',
      oxyDelta: 7,
      corDelta: -4,
      serDelta: 6,
      aliDelta: -6,
      note: '全岛金缮愈合：真友善韧带将旧伤疤转化为抗熵免疫网络',
    };
  }
  return null;
}
