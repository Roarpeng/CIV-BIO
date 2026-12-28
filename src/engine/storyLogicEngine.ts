import type { ParadigmTrackId } from './livingSeedEngine';
import type { EpochNumber } from './types';

export type TectonicProgramId =
  | 'bio_lum_leaf_lattice'
  | 'bazaar_credit_stalls'
  | 'crystal_acoustic_monoliths'
  | 'pneumatic_brass_conduits'
  | 'clay_windowless_vaults'
  | 'oligarchic_segregation_walls'
  | 'commons_skybridge_agora'
  | 'mutant_hybrid_chimera';

export type SocialMorphologyId =
  | 'egalitarian_commons'
  | 'acquaintance_bazaar'
  | 'guild_nodes'
  | 'acoustic_theater'
  | 'stratified_terrace'
  | 'oligarchic_fortress'
  | 'symbiotic_mycelium';

export interface StakeholderProposal {
  id: string;
  proposer: string;
  stance: string;
  label: string;
  prompt: string;
  tone: 'kind' | 'shortcut' | 'bold';
}

export interface InevitabilityThesis {
  id: string;
  question: string;
  targetThing: string;
  originEraLabel: string;
  originSceneHeadline: string;
  originSceneNarrative: string;
  initialProgram: TectonicProgramId;
  initialSocial: SocialMorphologyId;
  paradigmId: ParadigmTrackId;
  knockouts: string[];
  initialProposals: StakeholderProposal[];
}

export interface StoryCausalRecord {
  id: string;
  epoch: EpochNumber;
  inputAction: string;
  actor: string;
  mechanism: string;
  tectonicShift: string;
  socialFormLabel: string;
  verdict: 'converging' | 'diverging' | 'tension';
  earthComparison: string;
  activePrograms: TectonicProgramId[];
}

export interface CulturalTectonicState {
  thesis: InevitabilityThesis;
  activePrograms: TectonicProgramId[];
  dominantSocial: SocialMorphologyId;
  socialFormLabel: string;
  materialTectonicsLabel: string;
  /** 0 = full historical breakthrough (历史破壁), 100 = fatal convergence back to Earth-0 (宿命收敛) */
  convergenceScore: number;
  chain: StoryCausalRecord[];
}

export const TECTONIC_META: Record<
  TectonicProgramId,
  {
    name: string;
    shortTag: string;
    socialId: SocialMorphologyId;
    socialLabel: string;
    accentHex: number;
    description: string;
    keywords: RegExp;
  }
> = {
  bio_lum_leaf_lattice: {
    name: '发光叶窗菌丝穹顶',
    shortTag: '生物微光构',
    socialId: 'symbiotic_mycelium',
    socialLabel: '去中心化生态共生聚落',
    accentHex: 0x34d399,
    description: '摒弃玻璃与重工业后，城邦改用发光叶膜穹顶、发酵算池与菌丝连廊采光和运算。',
    keywords: /(发光|树叶|叶窗|菌丝|发酵|生物|湿件|苔藓|植物|生态|孢子|有机|蘑菇|荧光)/i,
  },
  bazaar_credit_stalls: {
    name: '菜市赊账公秤台',
    shortTag: '熟人市集构',
    socialId: 'acquaintance_bazaar',
    socialLabel: '熟人信用露天市集',
    accentHex: 0xfbbf24,
    description: '烧毁纸币与统一铸币后，交易退回露天木棚市集，围绕青铜公秤与木刻赊账柱运转。',
    keywords: /(菜市|菜场|赊账|口碑|纸币|货币|铸币|钱庄|摊位|集市|易物|账本|信用|银票|钞票|粮票|馒头|菜篮)/i,
  },
  crystal_acoustic_monoliths: {
    name: '无纸声波记忆晶柱',
    shortTag: '晶石听觉构',
    socialId: 'acoustic_theater',
    socialLabel: '听觉剧场共同体',
    accentHex: 0x67e8f9,
    description: '绕开造纸术与文字垄断后，历史和契约刻入六棱荧光晶柱，围成弧形青铜共鸣议场。',
    keywords: /(水晶|晶柱|声波|无纸|造纸|口述|音乐|共鸣|石碑|刻录|钟声|听觉|剧场|唱歌|铭文)/i,
  },
  pneumatic_brass_conduits: {
    name: '高压黄铜气动管网',
    shortTag: '气动阀门构',
    socialId: 'guild_nodes',
    socialLabel: '阀门节点行会制',
    accentHex: 0xe8a84b,
    description: '绕开化石燃料与内燃机后，城邦架设高空黄铜气压管道与蓄能圆顶，行会掌控每个阀门节点。',
    keywords: /(气动|黄铜|气压|管道|阀门|水车|风车|齿轮|发条|潮汐|机械|风力|液压|蒸汽|铜管)/i,
  },
  clay_windowless_vaults: {
    name: '无窗深拱陶窑群',
    shortTag: '厚壁窑拱构',
    socialId: 'stratified_terrace',
    socialLabel: '采光阶梯分层制',
    accentHex: 0xd97742,
    description: '缺乏透明玻璃时，工匠用厚壁红陶深拱与顶孔天井采光，高台权贵垄断天光，底层陷入昏暗工坊。',
    keywords: /(无玻璃|砸玻璃|砸了玻璃|玻璃|陶窑|红陶|泥砖|拱券|天井|无窗|土窑|石窟|洞穴|暗室)/i,
  },
  oligarchic_segregation_walls: {
    name: '内城隔离黑曜环墙',
    shortTag: '高墙分治构',
    socialId: 'oligarchic_fortress',
    socialLabel: '内城高墙隔断 · 阶层分治',
    accentHex: 0xef4444,
    description: '垄断、重税与铁腕追缴在空间上固化为黑曜石隔离环墙与探照箭塔，将内城黄金台地与外城陋巷彻底割裂。',
    keywords: /(垄断|收税|重税|铁腕|镇压|追缴|通缉|封锁|高墙|隔离|宵禁|霸权|独裁|剥削|官府|圈地|收租|强权|管控|惩罚)/i,
  },
  commons_skybridge_agora: {
    name: '公地共享空中连廊',
    shortTag: '开放连廊构',
    socialId: 'egalitarian_commons',
    socialLabel: '开放连廊 · 平权公地协作',
    accentHex: 0x5eead4,
    description: '拆掉壁垒并公开图纸与工具后，洁白瓷质空中连廊把外围作坊与中心议场直接贯通，取消单向门禁。',
    keywords: /(公开|开源|共享|公地|平权|免费|图纸|拆墙|互助|合作|扶助|补贴|透明|共同|分配|护住|救济)/i,
  },
  mutant_hybrid_chimera: {
    name: '跨轴突变 D 异构奇观',
    shortTag: '异轨突变构',
    socialId: 'symbiotic_mycelium',
    socialLabel: '异轨涌现 · 非线性实验城邦',
    accentHex: 0xc084fc,
    description: '脱离历史单轨后在 NE 高台自发涌现的未知跨轴复合奇观，证明文明存在现实地球从未见过的解法。',
    keywords: /(异变|突变|异轨|颠覆|奇观|混血|跨界|变异|未知|实验|豪赌|重写)/i,
  },
};

export const INEVITABILITY_THESES: InevitabilityThesis[] = [
  {
    id: 'no_glass_silicon',
    question: '没有玻璃与硅片，信息时代还会必然到来吗？',
    targetThing: '玻璃与硅片',
    originEraLabel: 'E1 河岸陶窑之夜',
    originSceneHeadline: '陶窑炉底第一次结出了透光晶渣',
    originSceneNarrative:
      '秋雨刚停，河岸陶窑里烧柴过头，灰烬与白沙凝成一块半透明的脆片。全村人围着火塘争吵：这玩意既不能盛水，又耗费三倍木柴，但它竟能把火光聚成一个灼热的小点。',
    initialProgram: 'clay_windowless_vaults',
    initialSocial: 'stratified_terrace',
    paradigmId: 'chemical_wetware',
    knockouts: ['glass', 'silicon'],
    initialProposals: [
      {
        id: 'gs_potter',
        proposer: '老陶匠',
        stance: '保命求生',
        label: '砸碎晶渣填窑基，先保过冬陶罐',
        prompt: '砸碎透光晶渣改用厚壁红陶深拱与顶孔采光，保住过冬陶罐',
        tone: 'kind',
      },
      {
        id: 'gs_priest',
        proposer: '河神祭司',
        stance: '借机掌权',
        label: '封进神庙高墙，垄断聚光神迹',
        prompt: '将透光晶渣锁进内城高墙，只有祭司能收取观看税',
        tone: 'shortcut',
      },
      {
        id: 'gs_apprentice',
        proposer: '窑场学徒',
        stance: '另辟异轨',
        label: '改采发光叶膜与发酵池替代玻璃',
        prompt: '废掉玻璃与硅片，用发光树叶穹顶和生物发酵池改造城邦',
        tone: 'bold',
      },
    ],
  },
  {
    id: 'no_fiat_money',
    question: '烧掉纸币与账本，剥削与贫富分化还会必然回归吗？',
    targetThing: '纸币与账本',
    originEraLabel: 'E1 城邦大集市',
    originSceneHeadline: '税吏第一次要求全城废除以物易物',
    originSceneNarrative:
      '午后大集市吵成一锅粥。行会税吏捧着一筐盖章铜板和空白账簿宣布：以后卖菜、换布、借粮必须折算成统一凭证。摊主们怀疑这筐铁片会悄悄吃掉自己一年的汗水。',
    initialProgram: 'bazaar_credit_stalls',
    initialSocial: 'acquaintance_bazaar',
    paradigmId: 'oral_crystal',
    knockouts: ['paper'],
    initialProposals: [
      {
        id: 'fm_vendor',
        proposer: '菜市摊主',
        stance: '守住熟人信用',
        label: '烧掉纸币账本，立青铜公秤口碑赊账',
        prompt: '烧掉所有纸币改用菜市场青铜公秤和口碑赊账',
        tone: 'kind',
      },
      {
        id: 'fm_taxer',
        proposer: '行会税吏',
        stance: '抽水套利',
        label: '设高墙收摊税，只准官府记账',
        prompt: '修建内城高墙垄断赊账登记，向所有菜摊征收重税',
        tone: 'shortcut',
      },
      {
        id: 'fm_scribe',
        proposer: '游方账房',
        stance: '声波公证',
        label: '把每笔交易唱刻进共享记忆晶柱',
        prompt: '废除纸印账本，立无纸声波记忆晶柱公开记录全城信用',
        tone: 'bold',
      },
    ],
  },
  {
    id: 'no_fossil_fuel',
    question: '绕开化石能源，工业繁荣必然伴随生态透支吗？',
    targetThing: '化石能源',
    originEraLabel: 'E1 深谷矿井口',
    originSceneHeadline: '岩缝第一次渗出能烧一整夜的黑油',
    originSceneNarrative:
      '深谷采铜矿的工人惊慌失措地捧回一勺发臭的黑泥——溅进火盆竟烧得比松脂猛烈十倍，浓烟把半边山谷染成铁灰。工头盯着火光两眼放光，水车匠却捂住了下游的灌溉渠。',
    initialProgram: 'pneumatic_brass_conduits',
    initialSocial: 'guild_nodes',
    paradigmId: 'pneumatic_grid',
    knockouts: ['fossil'],
    initialProposals: [
      {
        id: 'ff_miller',
        proposer: '水车匠',
        stance: '绕开黑油',
        label: '封井铺设高压黄铜气动管网',
        prompt: '封死黑油矿缝，铺设高压黄铜气动与风车管网驱动工坊',
        tone: 'kind',
      },
      {
        id: 'ff_steward',
        proposer: '商团管事',
        stance: '能源霸权',
        label: '建黑曜墙圈占油井，独占动力',
        prompt: '建高墙垄断黑油矿井并镇压抗议，按燃料量强行收租',
        tone: 'shortcut',
      },
      {
        id: 'ff_miner',
        proposer: '老矿工',
        stance: '共生奇想',
        label: '改用发酵菌池与发光叶膜供能',
        prompt: '抛弃化石燃料，改建发酵菌池和发光树叶能源穹顶',
        tone: 'bold',
      },
    ],
  },
];

export function createCustomInevitabilityThesis(rawThing: string): InevitabilityThesis {
  const cleaned = String(rawThing || '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, 18);
  const thing = cleaned || '文字';
  const lowered = thing.toLowerCase();

  let initialProgram: TectonicProgramId = 'commons_skybridge_agora';
  let paradigmId: ParadigmTrackId = 'verifiable_commons';
  let knockouts: string[] = [];

  if (/(纸|文字|书|印刷|学校|考|学历)/.test(lowered)) {
    initialProgram = 'crystal_acoustic_monoliths';
    paradigmId = 'oral_crystal';
    knockouts = ['paper'];
  } else if (/(钱|货币|银行|股票|资本|工资|加班|内卷)/.test(lowered)) {
    initialProgram = 'bazaar_credit_stalls';
    paradigmId = 'oral_crystal';
    knockouts = ['paper'];
  } else if (/(油|煤|电|能源|工厂|污染|汽车)/.test(lowered)) {
    initialProgram = 'pneumatic_brass_conduits';
    paradigmId = 'pneumatic_grid';
    knockouts = ['fossil'];
  } else if (/(玻璃|硅|芯片|电脑|手机|网络|ai|算法)/i.test(lowered)) {
    initialProgram = 'clay_windowless_vaults';
    paradigmId = 'chemical_wetware';
    knockouts = ['glass', 'silicon'];
  } else if (/(药|医院|抗生素|疫苗|生物)/.test(lowered)) {
    initialProgram = 'bio_lum_leaf_lattice';
    paradigmId = 'phage_symbiosis';
    knockouts = ['antibiotics'];
  } else if (/(枪|核|武器|军队|国家|城墙|监狱)/.test(lowered)) {
    initialProgram = 'oligarchic_segregation_walls';
    paradigmId = 'verifiable_commons';
    knockouts = ['gunpowder'];
  }

  const meta = TECTONIC_META[initialProgram];

  return {
    id: `custom_${Date.now().toString(36)}`,
    question: `如果没有「${thing}」，我们今天习以为常的秩序还会必然长出来吗？`,
    targetThing: thing,
    originEraLabel: 'E1 历史零号现场',
    originSceneHeadline: `「${thing}」诞生前夜的第一次争执`,
    originSceneNarrative: `人类还没有理所当然地拥有「${thing}」。此刻广场上三方人马各自捏着算盘：有人想省事沿用老路，有人想借机筑墙独占，有人想彻底掀翻前提试试未知构型。`,
    initialProgram,
    initialSocial: meta.socialId,
    paradigmId,
    knockouts,
    initialProposals: [
      {
        id: 'c_kind',
        proposer: '街坊工匠',
        stance: '守住底线',
        label: `公开绕开「${thing}」，搭公地连廊`,
        prompt: `绕开「${thing}」把图纸公开贴满广场，建设开放共享空中连廊`,
        tone: 'kind',
      },
      {
        id: 'c_shortcut',
        proposer: '行会管事',
        stance: '借机筑墙',
        label: `圈禁「${thing}」雏形，立墙收税`,
        prompt: `筑起内城高墙垄断「${thing}」雏形并向全城征收准入重税`,
        tone: 'shortcut',
      },
      {
        id: 'c_bold',
        proposer: '异端学徒',
        stance: '跨轴突变',
        label: `彻底废掉前提，改建异轨生物构型`,
        prompt: `彻底抛弃「${thing}」，尝试发光叶膜菌丝与声波晶柱的跨轴突变方案`,
        tone: 'bold',
      },
    ],
  };
}

export function createInitialTectonicState(thesis: InevitabilityThesis): CulturalTectonicState {
  const meta = TECTONIC_META[thesis.initialProgram];
  return {
    thesis,
    activePrograms: [thesis.initialProgram],
    dominantSocial: thesis.initialSocial,
    socialFormLabel: meta.socialLabel,
    materialTectonicsLabel: meta.name,
    convergenceScore: thesis.initialProgram === 'oligarchic_segregation_walls' ? 68 : 38,
    chain: [
      {
        id: `init_${thesis.id}`,
        epoch: 1,
        inputAction: `立题追问：${thesis.question}`,
        actor: '零号现场',
        mechanism: thesis.originSceneNarrative,
        tectonicShift: `初始建筑与空间秩序成型：${meta.name}`,
        socialFormLabel: meta.socialLabel,
        verdict: thesis.initialProgram === 'oligarchic_segregation_walls' ? 'converging' : 'tension',
        earthComparison: `0号现实地球沿用「${thesis.targetThing}」进入单轨锁定；本实验从零号现场重新推演。`,
        activePrograms: [thesis.initialProgram],
      },
    ],
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

export function detectTectonicPrograms(
  prompt: string,
  nutrientKind: string,
  sampledOutcome: string,
): TectonicProgramId[] {
  const matched: TectonicProgramId[] = [];
  const order: TectonicProgramId[] = [
    'bio_lum_leaf_lattice',
    'bazaar_credit_stalls',
    'crystal_acoustic_monoliths',
    'pneumatic_brass_conduits',
    'clay_windowless_vaults',
    'oligarchic_segregation_walls',
    'commons_skybridge_agora',
    'mutant_hybrid_chimera',
  ];

  for (const id of order) {
    if (TECTONIC_META[id].keywords.test(prompt)) {
      matched.push(id);
    }
  }

  if (matched.length === 0) {
    if (nutrientKind === 'stress' || nutrientKind === 'hypocrisy') {
      matched.push('oligarchic_segregation_walls');
    } else if (nutrientKind === 'empathy') {
      matched.push('commons_skybridge_agora');
    } else if (sampledOutcome === 'OUT_MUTATE_D') {
      matched.push('mutant_hybrid_chimera');
    }
  } else if (sampledOutcome === 'OUT_MUTATE_D' && !matched.includes('mutant_hybrid_chimera')) {
    matched.push('mutant_hybrid_chimera');
  }

  return matched.slice(0, 2);
}

export function evolveCulturalTectonics(
  prev: CulturalTectonicState,
  input: {
    prompt: string;
    epoch: EpochNumber;
    nutrientKind: string;
    sampledOutcome: string;
    actor?: string;
    headline?: string;
    narrative?: string;
    verdictHint?: 'converging' | 'diverging' | 'tension';
    tectonicNote?: string;
    earthComparison?: string;
  },
): CulturalTectonicState {
  const detected = detectTectonicPrograms(input.prompt, input.nutrientKind, input.sampledOutcome);

  // Build newest-first active program stack (max 3 distinct constructs visible simultaneously on the 3D island)
  const merged: TectonicProgramId[] = [];
  for (const id of [...detected, ...prev.activePrograms]) {
    if (!merged.includes(id)) {
      merged.push(id);
    }
    if (merged.length >= 3) break;
  }

  // Opposite spatial ideologies supersede each other so walls physically fall when commons open (and vice versa!)
  let nextPrograms = merged;
  if (detected.includes('commons_skybridge_agora') && !detected.includes('oligarchic_segregation_walls')) {
    nextPrograms = nextPrograms.filter((p) => p !== 'oligarchic_segregation_walls');
  }
  if (detected.includes('oligarchic_segregation_walls') && !detected.includes('commons_skybridge_agora')) {
    nextPrograms = nextPrograms.filter((p) => p !== 'commons_skybridge_agora');
  }
  if (nextPrograms.length === 0) nextPrograms = [prev.thesis.initialProgram];

  const primary = nextPrograms[0];
  const primaryMeta = TECTONIC_META[primary];

  // Determine Inevitability convergence/divergence shift
  let delta = 0;
  if (input.sampledOutcome === 'OUT_BACKLASH_A') delta += 16;
  if (input.sampledOutcome === 'OUT_MUTATE_D') delta -= 14;
  if (nextPrograms.includes('oligarchic_segregation_walls')) delta += 14;
  if (nextPrograms.includes('commons_skybridge_agora')) delta -= 12;
  if (nextPrograms.includes('bio_lum_leaf_lattice') || nextPrograms.includes('crystal_acoustic_monoliths')) {
    delta -= 8;
  }
  if (input.nutrientKind === 'stress' || input.nutrientKind === 'hypocrisy') delta += 8;
  if (input.nutrientKind === 'empathy' || input.nutrientKind === 'paradigm') delta -= 6;
  if (input.verdictHint === 'converging') delta += 6;
  if (input.verdictHint === 'diverging') delta -= 6;

  const convergenceScore = clamp(prev.convergenceScore + delta, 5, 95);
  const verdict: StoryCausalRecord['verdict'] =
    input.verdictHint ??
    (delta >= 8 || convergenceScore >= 65
      ? 'converging'
      : delta <= -6 || convergenceScore <= 35
        ? 'diverging'
        : 'tension');

  const combinedLabel = nextPrograms
    .slice(0, 2)
    .map((id) => TECTONIC_META[id].name)
    .join(' + ');

  const tectonicShift =
    input.tectonicNote ||
    `沙盘改建为「${combinedLabel}」— ${primaryMeta.description}`;

  const earthComparison =
    input.earthComparison ||
    (verdict === 'converging'
      ? `宿命收敛警告：虽绕开「${prev.thesis.targetThing}」，但利益引力正把社会拉回 0 号地球老路。`
      : verdict === 'diverging'
        ? `历史破壁实证：0 号地球未曾大规模跑通「${primaryMeta.name}」路径，你的因果链劈开了新空间秩序。`
        : `拉锯中：新构造与旧惯性正在 3D 城邦的空间分布上正面对撞。`);

  const record: StoryCausalRecord = {
    id: `story_${input.epoch}_${Date.now().toString(36)}_${prev.chain.length}`,
    epoch: input.epoch,
    inputAction: input.prompt.slice(0, 40),
    actor: input.actor || '现场决策者',
    mechanism: (input.narrative || input.headline || primaryMeta.description).slice(0, 120),
    tectonicShift: tectonicShift.slice(0, 100),
    socialFormLabel: primaryMeta.socialLabel,
    verdict,
    earthComparison: earthComparison.slice(0, 110),
    activePrograms: nextPrograms,
  };

  return {
    ...prev,
    activePrograms: nextPrograms,
    dominantSocial: primaryMeta.socialId,
    socialFormLabel: primaryMeta.socialLabel,
    materialTectonicsLabel: combinedLabel,
    convergenceScore,
    chain: [...prev.chain.slice(-11), record],
  };
}

export function enrichLatestStoryRecord(
  prev: CulturalTectonicState,
  patch: {
    tectonicShift?: string;
    verdict?: 'converging' | 'diverging' | 'tension';
    earthComparison?: string;
    mechanism?: string;
  },
): CulturalTectonicState {
  if (prev.chain.length === 0) return prev;
  const last = prev.chain[prev.chain.length - 1];
  const nextVerdict = patch.verdict ?? last.verdict;
  const verdictDelta =
    patch.verdict && patch.verdict !== last.verdict
      ? patch.verdict === 'converging'
        ? 8
        : patch.verdict === 'diverging'
          ? -8
          : 0
      : 0;
  const updated: StoryCausalRecord = {
    ...last,
    tectonicShift: patch.tectonicShift || last.tectonicShift,
    verdict: nextVerdict,
    earthComparison: patch.earthComparison || last.earthComparison,
    mechanism: patch.mechanism ? patch.mechanism.slice(0, 120) : last.mechanism,
  };
  return {
    ...prev,
    convergenceScore: clamp(prev.convergenceScore + verdictDelta, 5, 95),
    chain: [...prev.chain.slice(0, -1), updated],
  };
}
