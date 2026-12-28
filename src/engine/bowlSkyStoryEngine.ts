import type { TectonicProgramId } from './storyLogicEngine';
import type { GeneControlState } from './types';

export const BOWL_SKY_CONTROLLING_IDEA =
  '所谓必然，是人类把权宜之计当成永恒边界、把意外清理干净后剩下的窄路；而那个险些被你掐死的意外，才是破局的裂缝。';

export type MossForeshadowStatus = 'intact' | 'trimmed' | 'purged' | 'mutated_d';

export type BowlSkyActNumber = 1 | 2 | 3 | 4 | 5;

export type BowlSkyChoiceOutcome = 'converging' | 'diverging' | 'tension';

export interface BowlSkyActChoice {
  id: string;
  proposer: string;
  label: string;
  prompt: string;
  tone: 'kind' | 'shortcut' | 'bold';
  mossEffect: 'keep' | 'trim' | 'purge' | 'mutate_d' | 'none';
  tectonicUnlock: TectonicProgramId[];
  overridePatch?: Record<string, GeneControlState>;
  nextVerdict: BowlSkyChoiceOutcome;
  earthEcho: string;
  causalMechanism: string;
  tectonicShiftNote: string;
  whispers: string[];
  acceptAPrime?: boolean;
  refuseAPrime?: boolean;
}

export interface BowlSkyActScene {
  act: BowlSkyActNumber;
  code: string;
  title: string;
  yearsElapsed: string;
  protagonistName: string;
  protagonistRole: string;
  headline: string;
  narrative: string;
  chekhovHint: string;
  deadEndAlert?: boolean;
  choices: BowlSkyActChoice[];
}

export interface BowlSkyRecord {
  act: BowlSkyActNumber;
  protagonistName: string;
  choiceId: string;
  choiceLabel: string;
  choicePrompt: string;
  mossAfter: MossForeshadowStatus;
  verdict: BowlSkyChoiceOutcome;
  summary: string;
}

export type BowlSkyEpiphanyVerdict = 'breakthrough' | 'austere_defiance' | 'converged';

export interface BowlSkyEpiphany {
  verdict: BowlSkyEpiphanyVerdict;
  verdictTitle: string;
  verdictSubtitle: string;
  controllingIdea: string;
  descendantName: string;
  descendantWords: string;
  mirrorReflection: string;
  mossJourneyNote: string;
  memoirLines: Array<{
    act: BowlSkyActNumber;
    protagonist: string;
    decision: string;
    verdict: BowlSkyChoiceOutcome;
    mossTag: string;
  }>;
}

export interface BowlSkyStoryState {
  active: boolean;
  surname: string;
  givenName: string;
  playerName: string;
  playerRole: string;
  playerMotto: string;
  currentAct: BowlSkyActNumber;
  mossStatus: MossForeshadowStatus;
  aPrimeAccepted: boolean;
  records: BowlSkyRecord[];
  completed: boolean;
  closingStatement: string;
}

const GEN_GIVEN_NAMES: Record<BowlSkyActNumber, string> = {
  1: '元',
  2: '青',
  3: '明',
  4: '渡',
  5: '余',
};

const GEN_ROLES: Record<BowlSkyActNumber, string> = {
  1: '寒冬掌灶人',
  2: '窑巷管墙吏',
  3: '小禾的父亲',
  4: '跨代议事人',
  5: '双岛见证者',
};

export function getMossTag(status: MossForeshadowStatus): string {
  switch (status) {
    case 'intact':
      return '青苔暗留';
    case 'trimmed':
      return '半撮残苔';
    case 'purged':
      return '石灰净绝';
    case 'mutated_d':
      return '突变 D · 发光叶膜';
  }
}

export function getBowlSkyProtagonistName(state: BowlSkyStoryState, act: BowlSkyActNumber): string {
  if (act === 1) return state.playerName;
  return `${state.surname}${GEN_GIVEN_NAMES[act]}`;
}

export function createBowlSkyStoryState(input: {
  playerName?: string;
  playerRole?: string;
  playerMotto?: string;
}): BowlSkyStoryState {
  const cleanedName = String(input.playerName || '')
    .replace(/[\r\n\t]+/g, '')
    .trim()
    .slice(0, 6);
  const fullName = cleanedName || '沈元';
  const surname = fullName.slice(0, 1) || '沈';
  const givenName = fullName.slice(1) || '元';
  const playerRole =
    String(input.playerRole || '')
      .replace(/[\r\n\t]+/g, '')
      .trim()
      .slice(0, 12) || '掌灶人';
  const playerMotto =
    String(input.playerMotto || '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 32) || '先活过今晚再说';

  return {
    active: true,
    surname,
    givenName,
    playerName: fullName,
    playerRole,
    playerMotto,
    currentAct: 1,
    mossStatus: 'intact',
    aPrimeAccepted: false,
    records: [],
    completed: false,
    closingStatement: '',
  };
}

export function getBowlSkyActScene(
  state: BowlSkyStoryState,
  act: BowlSkyActNumber = state.currentAct,
): BowlSkyActScene {
  const protagonistName = getBowlSkyProtagonistName(state, act);

  if (act === 1) {
    return {
      act: 1,
      code: '第一幕 · E1',
      title: '寒冬权宜',
      yearsElapsed: '第 0 年 · 河岸陶窑之夜',
      protagonistName,
      protagonistRole: state.playerRole,
      headline: '炉底结出透光晶渣，排水缝冒出一撮湿青苔',
      narrative: `风雪封死河岸。作为${state.playerRole}，你口头常挂着「${state.playerMotto}」。今晚陶窑烧过头，灰沙凝成脆亮晶渣，既不能盛水又白费三倍木柴；墙根温热排水缝里，却悄悄生出一撮暗绿湿苔。`,
      chekhovHint: '角落伏笔：那撮排水缝湿青苔，暂时没有人正眼看它。',
      choices: [
        {
          id: 'bs1_smash_keep_moss',
          proposer: '老陶匠',
          label: '砸碎晶渣填窑基，留住缝里湿苔',
          prompt: '砸碎透光晶渣改建厚壁红陶深拱，排水缝青苔暂且留着保潮',
          tone: 'kind',
          mossEffect: 'keep',
          tectonicUnlock: ['clay_windowless_vaults'],
          overridePatch: { glass: { mode: 'knocked_out' } },
          nextVerdict: 'tension',
          earthEcho: '0号地球把晶渣熬成了玻璃与硅片；你今晚只顾着保住过冬陶罐。',
          causalMechanism: '暴雪断粮时保命压倒一切好奇，全村顺理成章砌起厚壁无窗陶拱，只在屋顶留一个碗口大的烟孔。',
          tectonicShiftNote: '红陶深拱窑群迅速铺满河岸，排水缝里湿青苔安静生长。',
          whispers: [
            '老陶匠：脆亮玩意儿填灶底最结实，别跟老天爷赌冷。',
            '窑童：那撮绿苔摸着是温的，明天别拿灰埋了吧？',
          ],
        },
        {
          id: 'bs1_hoard_trim_moss',
          proposer: '祠堂管事',
          label: '晶渣锁进高墙收香火，刮掉一半青苔',
          prompt: '将透光晶渣封进内城高墙垄断观看权，顺手刮掉墙根半片湿苔',
          tone: 'shortcut',
          mossEffect: 'trim',
          tectonicUnlock: ['oligarchic_segregation_walls', 'clay_windowless_vaults'],
          nextVerdict: 'converging',
          earthEcho: '虽未发展玻璃工业，稀缺垄断的旧引力已经抢先竖起内城高墙。',
          causalMechanism: '把偶然晶渣包装成稀缺神迹，能立刻收租获利；但为了祠堂整洁，工人刮走了墙根一半湿苔。',
          tectonicShiftNote: '内城黑曜短墙圈起聚光神龛，墙脚仅剩半撮残苔。',
          whispers: [
            '祠堂管事：能聚火光就是老天赏饭，不砌墙谁肯交粮食？',
            '挑水婆：墙里热乎墙外冻脚，刮下来的绿渣子丢缸底算了。',
          ],
        },
        {
          id: 'bs1_open_keep_moss',
          proposer: '窑场学徒',
          label: '砸渣公开深拱图纸，用湿苔封潮保温',
          prompt: '砸碎晶渣公开厚壁深拱砌法，保留排水缝青苔作天然保潮层',
          tone: 'bold',
          mossEffect: 'keep',
          tectonicUnlock: ['commons_skybridge_agora', 'clay_windowless_vaults'],
          overridePatch: { glass: { mode: 'knocked_out' } },
          nextVerdict: 'diverging',
          earthEcho: '绕开玻璃的同时，公开图纸阻止了采光权被第一时间锁进高墙。',
          causalMechanism: '把砌拱手艺贴满河岸广场，大家不必等谁赐予天光；湿苔被留作保温缝层继续呼吸。',
          tectonicShiftNote: '开放木栈与红陶深拱相连，青苔沿暖沟悄悄蔓延。',
          whispers: [
            '窑场学徒：把尺寸画在泥板上，家家都能自己支顶孔。',
            '邻妇：缝里绿苔不漏风，夜里屋子真暖了一截。',
          ],
        },
      ],
    };
  }

  if (act === 2) {
    const mossDesc =
      state.mossStatus === 'trimmed'
        ? '缸底那半撮残苔竟没死透，顺着湿石阶悄悄爬上了半尺砖缝。'
        : '当年排水缝没铲掉的青苔，如今已爬满大半面下层窑墙，夜里偶尔泛出一丝极淡的冷绿。';
    return {
      act: 2,
      code: '第二幕 · E2',
      title: '习惯成墙',
      yearsElapsed: '第 30 年 · 窑巷扩建之季',
      protagonistName,
      protagonistRole: GEN_ROLES[2],
      headline: '权宜的厚墙长成了规矩，石灰除霉车已推到巷口',
      narrative: `三十年过去，${state.playerName}当年过冬的厚壁陶拱早已变成天经地义。高台按巴掌宽售卖天光，没人再提玻璃。${mossDesc}管事拍着账本说：「为了整洁防疫，今晚就把这面脏墙拿生石灰烧净。」`,
      chekhovHint:
        state.mossStatus === 'trimmed'
          ? '伏笔状态：半撮残苔命悬一线。生石灰一泼，此局将再无异变火种。'
          : '伏笔状态：墙面青苔暗含微光突变潜能。一次「理性除霉」足以掐死它。',
      choices: [
        {
          id: 'bs2_spare_moss',
          proposer: '洗瓮老妇',
          label: '拒绝泼石灰，给窑巷留一道带苔透气沟',
          prompt: '顶住卫生整顿压力保住墙缝青苔，改建低矮公地透气连廊',
          tone: 'kind',
          mossEffect: 'keep',
          tectonicUnlock: ['commons_skybridge_agora', 'clay_windowless_vaults'],
          nextVerdict: 'diverging',
          earthEcho: '人类往往打着「规范整洁」旗号抹杀边缘意外；你硬生生替意外留住了口气。',
          causalMechanism: '你拒绝把一时整洁当成铁律，保住了巷底那道潮湿裂缝与湿苔菌落。',
          tectonicShiftNote: '洁白连廊跨过厚壁陶巷，下层透气沟里湿苔成片呼吸。',
          whispers: [
            '洗瓮老妇：这绿苔吸潮气又不长虫，烧光了窑墙反而发裂。',
            '记账伙计：管事骂你纵容脏东西，可巷子里夜里真没那么憋闷了。',
          ],
        },
        {
          id: 'bs2_lime_purge',
          proposer: '洁净巡查官',
          label: '理性除霉：泼生石灰烧净整面墙的青苔',
          prompt: '为求整洁与秩序泼洒生石灰彻底烧死所有青苔，竖起隔离管理墙',
          tone: 'shortcut',
          mossEffect: 'purge',
          tectonicUnlock: ['oligarchic_segregation_walls', 'clay_windowless_vaults'],
          nextVerdict: 'converging',
          earthEcho: '和0号地球无数次「为了效率清理冗余」如出一辙：干净整齐，却掐死了唯一意外。',
          causalMechanism: '生石灰白烟滚滚，所有潮湿杂色被抹成刺眼的白灰墙；秩序井然，却也彻底清零了突变可能。',
          tectonicShiftNote: '黑曜隔离墙与惨白石灰面将内城与外巷严格分隔，墙缝再无一丝青苔。',
          whispers: [
            '洁净巡查官：瞧这面墙多干净，一点多余的杂毛都没有！',
            '小工头：干净是真干净……就是连喘气都觉得干巴巴的。',
          ],
        },
        {
          id: 'bs2_trim_sample',
          proposer: '老窖学徒',
          label: '刮净主廊杂苔，偷藏一撮在暗缸里试养',
          prompt: '表面配合清理主廊青苔，暗中留下一撮残苔放进陶缸试养微光',
          tone: 'bold',
          mossEffect: 'trim',
          tectonicUnlock: ['clay_windowless_vaults'],
          nextVerdict: 'tension',
          earthEcho: '在规训的缝隙里保留微小火种，往往比彻底对抗更能骗过清扫者的眼睛。',
          causalMechanism: '主廊变得光洁服帖，但你趁巡查官转身，把最后半撮带微光的苔丝藏进了废陶缸。',
          tectonicShiftNote: '表层窑巷严整如旧，暗巷废陶缸内悄悄闪烁极微弱绿晕。',
          whispers: [
            '老窖学徒：明面上给他们一个交代，暗地里看这东西究竟能长成啥。',
            '巡查差役：墙刮亮了就行，没人闲着翻你的破泥缸。',
          ],
        },
      ],
    };
  }

  if (act === 3) {
    const canMutate = state.mossStatus === 'intact' || state.mossStatus === 'trimmed';
    if (canMutate) {
      return {
        act: 3,
        code: '第三幕 · E3',
        title: '碗口大的天',
        yearsElapsed: '第 60 年 · 无窗厚壁城',
        protagonistName,
        protagonistRole: GEN_ROLES[3],
        headline: '小禾问：外面的天，本来就只有碗口大吗？',
        narrative: `六十年过去，两代人的「先凑合」砌成了高耸的无窗深拱城。七岁的女儿小禾仰着脸盯住屋顶烟孔，轻声问你：「爹，外面的天，本来就只有碗口大吗？」就在这时，地窖那撮${state.mossStatus === 'trimmed' ? '残苔' : '湿苔'}突然暴发冷绿荧光——它长成了能透光导讯的异轨叶膜！`,
        chekhovHint: '⚡ 跨轴突变 D 已触发：当年没被掐死的湿苔，此刻劈开了玻璃之外的第二条路。',
        choices: [
          {
            id: 'bs3_bloom_moss_dome',
            proposer: '小禾',
            label: '把发光苔膜铺成公地穹顶，拆掉碗口限制',
            prompt: '培育发光树叶菌丝穹顶替代玻璃，拆开高墙把夜空还给全城孩子',
            tone: 'kind',
            mossEffect: 'mutate_d',
            tectonicUnlock: ['bio_lum_leaf_lattice', 'commons_skybridge_agora', 'mutant_hybrid_chimera'],
            overridePatch: {
              glass: { mode: 'knocked_out' },
              silicon: { mode: 'knocked_out' },
            },
            nextVerdict: 'diverging',
            earthEcho: '0号地球靠硅片与玻璃点亮屏幕；你用险些被当成霉斑的青苔点亮了整座城。',
            causalMechanism: '跨轴突变 D 彻底掀翻「没玻璃就没光明」的伪必然，发光叶膜穹顶与公地连廊重构了整个城邦天际线。',
            tectonicShiftNote: '翡翠发光叶窗菌丝穹顶与空中连廊在 3D 城邦同时绽放，高台与底层共享同一片微光。',
            whispers: [
              '小禾：爹，快看！屋顶变透明的绿叶子了，天原来这么大！',
              '老石匠：当年差点一铲子埋掉的脏苔，居然撑起了半座城的亮光。',
            ],
          },
          {
            id: 'bs3_wild_chimera_gamble',
            proposer: '异轨学徒',
            label: '押上全城陶窑豪赌异轨，催生菌丝奇观',
            prompt: '放弃传统陶拱结构，全城豪赌发光菌丝与跨轴异构奇观实验',
            tone: 'bold',
            mossEffect: 'mutate_d',
            tectonicUnlock: ['mutant_hybrid_chimera', 'bio_lum_leaf_lattice'],
            overridePatch: {
              glass: { mode: 'knocked_out' },
              silicon: { mode: 'knocked_out' },
            },
            nextVerdict: 'diverging',
            earthEcho: '连「城邦应当长得像建筑」这一前提都被改写——生物活体城郭取代了静态砖石。',
            causalMechanism: '突变 D 的光脉失控式蔓延，直接把厚重窑顶改造成了会呼吸的跨轴复合奇观。',
            tectonicShiftNote: 'NE 高台拔起紫翠交织的跨轴突变 D 异构奇观，发光叶膜顺街巷铺开。',
            whispers: [
              '异轨学徒：谁说房子必须是死的泥巴？活着的城邦才会替人找光！',
              '旧行会头领：这群疯子把祖先六十年的墙全长成树叶了……',
            ],
          },
          {
            id: 'bs3_seal_mutation',
            proposer: '护规长老',
            label: '这玩意太邪门，封死地窖保住规矩',
            prompt: '重新用生石灰封杀发光青苔突变，加固黑曜高墙维持碗口大的天',
            tone: 'shortcut',
            mossEffect: 'purge',
            tectonicUnlock: ['oligarchic_segregation_walls', 'clay_windowless_vaults'],
            nextVerdict: 'converging',
            earthEcho: '破局裂缝明明裂开了，恐惧还是让人亲手用砖石把它重新砌死。',
            causalMechanism: '未知让人发慌，长老借「安全稳妥」压倒好奇，再次把微光锁死在白灰与黑曜墙后。',
            tectonicShiftNote: '黑曜隔离墙再度加高，发光苔膜被石灰吞没，城邦重回沉闷暗影。',
            whispers: [
              '护规长老：祖宗六十年都这么过来的，别拿怪苔招祸！',
              '小禾：哦……那我以后就只画碗口大的圆圈好了。',
            ],
          },
        ],
      };
    }

    // Dead end branch: moss was purged in Act 2
    return {
      act: 3,
      code: '第三幕 · E3',
      title: '碗口大的天（死局）',
      yearsElapsed: '第 60 年 · 无菌暗窑城',
      protagonistName,
      protagonistRole: GEN_ROLES[3],
      headline: '小禾问：外面的天，本来就只有碗口大吗？',
      narrative: `墙面被第二代泼过生石灰，干净得连一粒绿星都找不到。七岁的女儿小禾仰头盯住屋顶唯一的小孔，轻声问你：「爹，外面的天，本来就只有碗口大吗？」你翻遍整座地窖，再也找不出任何能破局的意外火种。`,
      chekhovHint: '⚠ 干净的代价：当年合理的「理性除霉」，把突变 D 的裂缝彻底抹平了。',
      deadEndAlert: true,
      choices: [
        {
          id: 'bs3_dead_nursery_rhyme',
          proposer: '巡城司吏',
          label: '把「天只有碗口大」编进童谣，继续加墙',
          prompt: '修建更高黑曜隔离墙维持秩序，让后代彻底习惯碗口大的天光',
          tone: 'shortcut',
          mossEffect: 'none',
          tectonicUnlock: ['oligarchic_segregation_walls', 'clay_windowless_vaults'],
          nextVerdict: 'converging',
          earthEcho: '当所有意外都被清理干净，人类最终只能把权宜之计歌颂成永恒真理。',
          causalMechanism: '没有新物种或新材料破局，统治者只能不断抬高围墙与叙事，把狭隘固化为常识。',
          tectonicShiftNote: '黑曜环墙与无窗深拱重叠成窒息的灰红迷宫，天光被切得更碎。',
          whispers: [
            '巡城司吏：孩子别乱问，天自古就这么大，安稳才要紧。',
            '小禾：那我以后长大了，也只看得到这一小块吗？',
          ],
        },
        {
          id: 'bs3_dead_chisel_hole',
          proposer: '外巷泥瓦匠',
          label: '没有神迹，就带人硬凿一条漏风公地天窗',
          prompt: '放弃等奇迹，集结街坊拆开高墙硬凿公开通风采光连廊',
          tone: 'kind',
          mossEffect: 'none',
          tectonicUnlock: ['commons_skybridge_agora', 'clay_windowless_vaults'],
          nextVerdict: 'tension',
          earthEcho: '错过了生物突变捷径，但人类仍可用笨拙的协作凿出半尺公地天空。',
          causalMechanism: '即便没有发光叶膜，你仍靠敲开砖墙分享风与日光，代价是冬天必须多烧三倍木柴。',
          tectonicShiftNote: '白瓷连廊强行贯通厚壁暗巷，虽然清冷，却终于能望见整片晴空。',
          whispers: [
            '外巷泥瓦匠：冷一点就冷一点，好歹能直起腰看云彩。',
            '小禾：风有点冷，可外面的云真长啊！',
          ],
        },
        {
          id: 'bs3_dead_reignite_glass',
          proposer: '旧坊算师',
          label: '挖出初代窑底残渣，重新走回玻璃硅片老路',
          prompt: '重新冶炼透明玻璃与硅质晶渣，回到高耗能高垄断的旧秩序',
          tone: 'bold',
          mossEffect: 'none',
          tectonicUnlock: ['clay_windowless_vaults', 'oligarchic_segregation_walls'],
          nextVerdict: 'converging',
          earthEcho: '死局的尽头是宿命闭环：绕了一大圈，你亲手把历史拽回了 0 号地球。',
          causalMechanism: '掐死意外后只剩熟悉的旧路，重启晶渣冶炼意味着立刻回归高耗柴、高门槛的玻璃垄断体系。',
          tectonicShiftNote: '内城重燃高耗能冶炼窑火，黑曜墙护住昂贵的晶透作坊。',
          whispers: [
            '旧坊算师：早知如此，当年沈元何必砸掉那块玻璃渣？',
            '窑工：又要多砍十座山的木头咯……',
          ],
        },
      ],
    };
  }

  if (act === 4) {
    const hasMutant = state.mossStatus === 'mutated_d';
    return {
      act: 4,
      code: '第四幕 · E4',
      title: '镜中反扑',
      yearsElapsed: '第 90 年 · A′ 的诱惑',
      protagonistName,
      protagonistRole: GEN_ROLES[4],
      headline: `黑曜商团带着「${state.playerMotto}」反扑而来`,
      narrative: `九十年后，旧秩序的代理人敲开议场大门，笑着重复了你第一代留下的话：「${state.playerMotto}。」他们掏出一套改良后的玻璃硅片 A′ 方案——只要交出${hasMutant ? '发光叶膜穹顶的专利' : '公地天窗的控制权'}并竖起准入高墙，全城立刻能换来十倍效率。`,
      chekhovHint: `跨代回旋镖：先祖当年的座右铭「${state.playerMotto}」，如今成了劝你向旧路低头的最锋利说辞。`,
      choices: [
        {
          id: 'bs4_accept_a_prime',
          proposer: 'A′ 商团总办',
          label: '接受效率交易，重启玻璃硅片 A′ 垄断',
          prompt: '顺从效率诱惑接纳改良玻璃硅片 A′，允许商团筑起内城高墙收租',
          tone: 'shortcut',
          mossEffect: 'none',
          acceptAPrime: true,
          tectonicUnlock: ['oligarchic_segregation_walls', 'clay_windowless_vaults'],
          nextVerdict: 'converging',
          earthEcho: 'A′ 反扑得手：历史像弹簧一样缩回 0 号地球的单轨垄断效率帝国。',
          causalMechanism: '你再次用「先顾眼前实惠」说服了自己，高墙与专利税瞬间重新划分了天光贵贱。',
          tectonicShiftNote: '黑曜隔离环墙重新合围黄金内城，底层居民被推回无窗阴翳。',
          whispers: [
            'A′ 商团总办：你祖宗自己都说「先活过今晚」，讲什么破浪漫？',
            '外巷少年：灯确实亮了十倍……可交不起电租的人家全黑了。',
          ],
        },
        {
          id: 'bs4_refuse_a_prime',
          proposer: '连廊守夜人',
          label: '当场撕掉 A′ 契约，死守开放的天空与微光',
          prompt: hasMutant
            ? '拒绝玻璃硅片 A′ 垄断，死守发光叶窗菌丝穹顶与平权空中连廊'
            : '拒绝玻璃硅片 A′ 垄断，死守公地开放连廊与共有天窗',
          tone: 'kind',
          mossEffect: 'none',
          refuseAPrime: true,
          tectonicUnlock: hasMutant
            ? ['bio_lum_leaf_lattice', 'commons_skybridge_agora']
            : ['commons_skybridge_agora', 'clay_windowless_vaults'],
          nextVerdict: 'diverging',
          earthEcho: '面对更高效却更封闭的 A′ 诱惑，你证明了文明并非注定屈服于单一效率指标。',
          causalMechanism: '撕毁独占契约意味着放弃爆发式增长，却保住了人人平等享有光明与试错的自由空间。',
          tectonicShiftNote: hasMutant
            ? '发光叶膜穹顶与洁白空中连廊全城联通，再无收费天窗门禁。'
            : '洁白公地空中连廊贯通东西两城，高墙砖石被拆作铺路基石。',
          whispers: [
            '连廊守夜人：慢一点没关系，天上那片光不用交过路费。',
            '老祖母：我们这代总算没把权宜之计再抄一遍。',
          ],
        },
        {
          id: 'bs4_open_hybrid_a_prime',
          proposer: '声波录事',
          label: '拆解 A′ 配方公开共享，让两套光路正面共生',
          prompt: hasMutant
            ? '拒绝独占，公开改良光路配方与发光菌丝奇观并轨共生'
            : '拒绝独占，把 A′ 晶光工艺刻入公共声波晶柱全民共享',
          tone: 'bold',
          mossEffect: 'none',
          refuseAPrime: true,
          tectonicUnlock: hasMutant
            ? ['mutant_hybrid_chimera', 'bio_lum_leaf_lattice', 'commons_skybridge_agora']
            : ['commons_skybridge_agora', 'crystal_acoustic_monoliths'],
          nextVerdict: 'diverging',
          earthEcho: '你没有消灭工具，而是拆掉了围墙——把「玻璃/硅片」降格为众多选项之一。',
          causalMechanism: '真正打破宿命的不是毁灭旧物，而是拒绝让旧物垄断唯一解释权。',
          tectonicShiftNote: hasMutant
            ? '跨轴突变 D 奇观与发光叶廊交织，全城不再只有一种光源与算法。'
            : '无纸声波记忆晶柱与公地连廊并肩矗立，契约与光路全部敞开透明。',
          whispers: [
            '声波录事：好工具可以留下，但绝不能再把天砌回碗口大。',
            '小城学徒：原来除了他们的路，我们还可以同时走两条！',
          ],
        },
      ],
    };
  }

  // Act 5: Dual-Island Epiphany
  const epiphany = buildBowlSkyEpiphany(state);
  return {
    act: 5,
    code: '第五幕 · E5',
    title: '双岛照见',
    yearsElapsed: '第 120 年 · 镜面终幕',
    protagonistName,
    protagonistRole: GEN_ROLES[5],
    headline: epiphany.verdictTitle,
    narrative: epiphany.descendantWords,
    chekhovHint: epiphany.mossJourneyNote,
    choices: [],
  };
}

export function applyBowlSkyChoice(
  state: BowlSkyStoryState,
  choice: BowlSkyActChoice,
): BowlSkyStoryState {
  const protagonistName = getBowlSkyProtagonistName(state, state.currentAct);
  let mossStatus = state.mossStatus;
  if (choice.mossEffect === 'keep' && mossStatus === 'purged') {
    mossStatus = 'purged';
  } else if (choice.mossEffect === 'trim' && mossStatus !== 'purged' && mossStatus !== 'mutated_d') {
    mossStatus = 'trimmed';
  } else if (choice.mossEffect === 'purge') {
    mossStatus = 'purged';
  } else if (choice.mossEffect === 'mutate_d') {
    mossStatus = 'mutated_d';
  }

  const aPrimeAccepted = choice.acceptAPrime
    ? true
    : choice.refuseAPrime
      ? false
      : state.aPrimeAccepted;

  const record: BowlSkyRecord = {
    act: state.currentAct,
    protagonistName,
    choiceId: choice.id,
    choiceLabel: choice.label,
    choicePrompt: choice.prompt,
    mossAfter: mossStatus,
    verdict: choice.nextVerdict,
    summary: choice.causalMechanism,
  };

  const nextAct = (Math.min(5, state.currentAct + 1) as BowlSkyActNumber);
  const completed = state.currentAct >= 4;

  return {
    ...state,
    mossStatus,
    aPrimeAccepted,
    currentAct: nextAct,
    completed,
    records: [...state.records.filter((r) => r.act !== state.currentAct), record],
  };
}

export function buildBowlSkyEpiphany(state: BowlSkyStoryState): BowlSkyEpiphany {
  const descendantName = getBowlSkyProtagonistName(state, 5);
  const memoirLines = state.records.map((r) => ({
    act: r.act,
    protagonist: r.protagonistName,
    decision: r.choiceLabel,
    verdict: r.verdict,
    mossTag: getMossTag(r.mossAfter),
  }));

  if (state.mossStatus === 'mutated_d' && !state.aPrimeAccepted) {
    return {
      verdict: 'breakthrough',
      verdictTitle: '破壁之城 · 发光叶膜照亮整片夜空',
      verdictSubtitle: '你护住了那撮险些被当成霉斑清理的意外',
      controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
      descendantName,
      descendantWords: `${state.playerName}，我是你一百二十年后的后人${descendantName}。此刻我站在发光叶膜穹顶下，抬头就能看见整条银河。小禾的孙女问我为什么左边的 0 号地球把天切进方块玻璃里——我说，因为他们把一次过冬的权宜，当成了永远的边界。`,
      mirrorReflection:
        '左侧 0 号现实地球沿玻璃与硅片单轨演进；右侧你的镜像城邦证明，被多数人嫌弃的「边缘意外」往往藏着第二种文明解。',
      mossJourneyNote: '伏笔闭环：第一幕暖沟湿青苔 → 第二幕顶住石灰清扫 → 第三幕爆发跨轴突变 D → 第四幕顶住 A′ 反扑。',
      memoirLines,
    };
  }

  if (state.mossStatus === 'purged' && !state.aPrimeAccepted) {
    return {
      verdict: 'austere_defiance',
      verdictTitle: '清冷天窗 · 错失神迹却仍凿开了墙',
      verdictSubtitle: '没有发光叶膜捷径，后人仍凭笨拙协作拒绝了高墙',
      controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
      descendantName,
      descendantWords: `${state.playerName}，我是${descendantName}。那面被生石灰烧净的墙上，再也没有长出第二撮发光青苔；我们过得清冷又费劲，但至少在第四代顶住了 A′ 商团的围墙。如果你能回到第二幕，别急着嫌那撮青苔脏。`,
      mirrorReflection:
        '即使错过了非线性突变 D，拒绝垄断仍能让城市保有尊严——只是破壁的代价骤增数倍。',
      mossJourneyNote: '伏笔遗憾：第二幕/第三幕青苔被理性清扫净绝，突变 D 永未现身；回溯第二幕可亲眼见证另一条路。',
      memoirLines,
    };
  }

  return {
    verdict: 'converged',
    verdictTitle: '宿命闭环 · 绕了一圈仍回到了碗口大的天',
    verdictSubtitle: '不是世界没有别的路，而是每一次「先顾眼前」把路砌窄了',
    controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
    descendantName,
    descendantWords: `${state.playerName}，我是${descendantName}。墙比六十年前更高了，玻璃与高墙又回到了这里，只是没人再问天有多大。当年你说的那句「${state.playerMotto}」被刻在了城门最醒目的地方——用来劝每一个想抬头的人别折腾。`,
    mirrorReflection:
      '左侧 0 号地球与右侧镜像城邦几乎重合：这证明所谓「历史必然」，很大一部分是人类自己出于恐惧与便利一遍遍选出来的结果。',
    mossJourneyNote: '伏笔警示：每当秩序与洁净压倒容错，破局的裂缝就会被我们亲手用水泥抹平。',
    memoirLines,
  };
}
