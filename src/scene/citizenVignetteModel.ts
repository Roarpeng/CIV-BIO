import type { EpochNumber, HormoneKey } from '../engine/types';
import type { ArchStyleId } from './archStyleResolver';
import type { TerrainTopologyId } from './terrainTopology';
import type { AgentKind } from './voxelWorldBuilder';

export interface CitizenVignette {
  id: string;
  title: string;
  roleBadge: string;
  speaker: string;
  quote: string;
  architecturalNote: string;
  moodTag: string;
  worldSide: 'earth0' | 'mirror';
  worldPos: { x: number; y: number; z: number };
}

export interface ClickedSceneTarget {
  id: string;
  title: string;
  subtitle: string;
  layer: 'strata' | 'terrain' | 'water' | 'infra' | 'building' | 'landmark' | 'agent';
  worldSide: 'earth0' | 'mirror';
  isLandmark: boolean;
  isChaosMutant?: boolean;
  agentKind?: AgentKind;
  worldPos: { x: number; y: number; z: number };
}

interface VignetteInput {
  target: ClickedSceneTarget;
  archStyleId: ArchStyleId;
  topologyId: TerrainTopologyId;
  epoch: EpochNumber;
  civilizationName: string;
  hormones: Record<HormoneKey, number>;
  maxDebt: number;
  knockedOutNames: string[];
  injectedNames: string[];
}

const ARCH_CITIZEN_VOICE: Partial<
  Record<
    ArchStyleId,
    {
      speaker: string;
      buildingQuote: string;
      infraQuote: string;
      landmarkQuote: string;
      mood: string;
    }
  >
> = {
  bronze_acoustic_labyrinth: {
    speaker: '盲眼铜釜听诊徒',
    buildingQuote:
      '“整条街没有一扇透明窗，但只要把木杖敲在青铜门环上，回声就会告诉我今晚炉膛里的药液是否沸腾。”',
    infraQuote:
      '“同心环墙把杂音隔在城外，只有长老团听得懂铜管深处的低频颤动——听得见，才配活在城心。”',
    landmarkQuote:
      '“那是城邦最宏伟的听诊圆穹。每当正午铜铃齐鸣，全城三万名工匠同时屏息，用耳朵校正帝国的脉搏。”',
    mood: '幽闭共鸣 · 声学行会',
  },
  cold_steel_honeycomb: {
    speaker: '正交轨网调度员',
    buildingQuote:
      '“没有软橡胶缓冲的世界里，每一栋蜂巢公寓都必须按九十度直角铆死，否则列车经过时整条街都会震碎。”',
    infraQuote:
      '“看那条冷钢深沟——车轮与钢轨之间只剩千分之一毫米的容错，迟到三秒就会被整个城市齿轮碾碎。”',
    landmarkQuote:
      '“总控六棱塔每天吞吐十万节刚性车厢。人们说我们像工蚁一样冷酷，可没有弹性，容不得半点散漫。”',
    mood: '零公差 · 高压纪律',
  },
  supercond_levitation_utopia: {
    speaker: '磁浮云岛观测员',
    buildingQuote:
      '“脚下的浮岛已经悬在海面上空三十年了，能源免费得像呼吸一样——可我越来越不知道双手除了鼓掌还能做什么。”',
    infraQuote:
      '“发光的磁浮能桥把五座悬空岛连在一起，下层礁石上的人却再也买不到登上圣环的通行证。”',
    landmarkQuote:
      '“超导圣塔嗡嗡轻唱，不冒一丝黑烟。老人说这是天堂，年轻人却悄悄在暗处怀念有摩擦力的旧世界。”',
    mood: '零压丰裕 · 暗涌危机',
  },
  moral_theocracy_sanctum: {
    speaker: '白玉祭坛巡礼者',
    buildingQuote:
      '“白玉穹顶下容不得一丝污渍，昨日还有半条街因为多点了一盏未经审批的油灯，被温柔地划为‘冗余区’。”',
    infraQuote:
      '“走在悬浮金桥上必须垂目默诵纯洁律条，任何多余的渴望都被视作引发旧纪元动乱的杂质。”',
    landmarkQuote:
      '“烈日金环圣殿照亮了每块云岛，可阳光太纯净的地方，连影子都被禁止留下。”',
    mood: '纯化神权 · 圣洁高压',
  },
  iron_obsidian_fortress: {
    speaker: '铁幕棱堡守望兵',
    buildingQuote:
      '“黑曜掩体厚达四丈，探照灯整夜掠过屋顶。我们已经两百年没打过仗了，也没人再敢写一首新歌。”',
    infraQuote:
      '“三层护城河与环城高墙把天空切成窄缝，长官说只要铁幕不破，毁灭就追不上我们。”',
    landmarkQuote:
      '“玄铁穹盖镇住了那枚足以抹平大陆的绝对武力。和平是真的，窒息也是真的。”',
    mood: '冻存和平 · 铁壁警戒',
  },
  predator_usurper_hive: {
    speaker: '灰烬街区拾荒者',
    buildingQuote:
      '“外面的海水都滚烫发红了，黑金尖塔还在疯狂抽干地脉。他们许诺过完美材料会拯救所有人，最后只救了塔尖。”',
    infraQuote:
      '“沿着钢轨深沟往上运的是最后的纯净矿石，往下排的是烫脚的赤潮酸雾。”',
    landmarkQuote:
      '“那座夺舍尖塔原本是我们的公共议事厅，一夜之间被铁腕新贵加盖成了带锯齿的捕食王座。”',
    mood: '赤潮掠夺 · 熵债逼近',
  },
  martial_zen_pagoda: {
    speaker: '雪崖试药苦行僧',
    buildingQuote:
      '“世间没有柳树皮与青霉素，一场风寒就足以带走半座村子。我们沿着悬崖修起层层禅塔，把呼吸练成唯一的铠甲。”',
    infraQuote:
      '“每天清晨踏过八百级石崖阶梯去山泉打水，筋骨越硬的人，才越能熬过冬夜的高热。”',
    landmarkQuote:
      '“崖顶飞檐禅塔的金铃响起时，全山百姓同吐一口浊气——痛楚没有消失，但恐惧已被驯服。”',
    mood: '悬崖锻体 · 静定苦修',
  },
  canal_astral_dome: {
    speaker: '星象运河摆渡人',
    buildingQuote:
      '“外海全是走不出去的浓雾，于是我们把大海请进了家门口——每条街都是运河，每座屋檐都挂着指路的暖灯。”',
    infraQuote:
      '“摇橹穿过石拱桥时抬头看星图仪，没有指南针的日子里，星星和运河灯火就是我们全部的疆域。”',
    landmarkQuote:
      '“观星大圆穹每晚旋转刻度，全城船夫都靠它听潮水、定节气，把内陆孤岛过成了水上银河。”',
    mood: '迷雾水城 · 观星摆渡',
  },
  eco_mycelium_haven: {
    speaker: '菌丝温室培育师',
    buildingQuote:
      '“这栋房子还在慢慢长大呢——屋顶是活体菌丝织的，下雨时会自己合拢，入夜后会透出淡淡青光。”',
    infraQuote:
      '“沿着生态运河划船去市集，不需要烧一两煤，水底的发光藻类把整条河照得像翡翠一样。”',
    landmarkQuote:
      '“生物菌丝穹顶吸走了所有工业旧疤，人们重新学会了像森林一样慢下来呼吸。”',
    mood: '低耗共生 · 活体建筑',
  },
};

function pickAgentVoice(kind: AgentKind | undefined, archStyleId: ArchStyleId): {
  speaker: string;
  quote: string;
} {
  switch (kind) {
    case 'ocean_ship':
      return {
        speaker: '远洋帆船大副',
        quote:
          '“风帆鼓满，船舱里装着刚出窑的器皿与钟表。海平面尽头虽然未知，但指针正稳稳指向北方。”',
      };
    case 'canal_barge':
      return {
        speaker: '内陆运河驳船夫',
        quote:
          '“外海雾太厚出不去，可咱们的运河网四通八达！一船炭火、一船干粮，穿过三座拱桥就能送到城心。”',
      };
    case 'rail_train':
      return {
        speaker: '冷钢专列司炉长',
        quote:
          '“整条正交轨网没有半寸胶垫，车厢轰鸣得像打雷——但这正是文明在缺了弹性后硬扛出来的速度！”',
      };
    case 'orbital_satellite':
      return {
        speaker: '近地轨道遥测站',
        quote:
          '“从高空俯瞰，整座孤岛的万家灯火像一片漂浮在深空里的电路板，正把人类文明的脉冲传向星海。”',
      };
    case 'data_pulse':
      return {
        speaker: '光纤干道信息流',
        quote:
          '“每秒百万条市民议案、科学论文与晚安问候正沿着金线飞驰，把整座孤岛编织成一颗共同跳动的大脑。”',
      };
    case 'meridian_orb':
      return {
        speaker: '山巅行气修习者',
        quote:
          '“没有外药可倚仗时，人与人之间靠共修吐纳彼此护持，金光流转处便是全城的安宁所在。”',
      };
    default:
      return {
        speaker:
          archStyleId === 'bronze_acoustic_labyrinth' ? '铜钟信使车队' : '黄昏集市商队',
        quote:
          '“趁着夕阳还没彻底沉进海面，把这批货物送过广场——你看，城里的第一批晚灯已经陆续亮起来了。”',
      };
  }
}

export function buildCitizenVignette(input: VignetteInput): CitizenVignette {
  const {
    target,
    archStyleId,
    topologyId,
    epoch,
    civilizationName,
    hormones,
    maxDebt,
    knockedOutNames,
    injectedNames,
  } = input;

  const isEarth0 = target.worldSide === 'earth0';
  const voice = !isEarth0 ? ARCH_CITIZEN_VOICE[archStyleId] : undefined;

  // 1. Moving Vehicle / Agent clicked
  if (target.layer === 'agent') {
    const av = pickAgentVoice(target.agentKind, archStyleId);
    return {
      id: target.id,
      title: target.title,
      roleBadge: isEarth0 ? '0号地球 · 流动载具' : `E${epoch} 纪元流动见闻`,
      speaker: av.speaker,
      quote: av.quote,
      architecturalNote: target.subtitle,
      moodTag: voice?.mood ?? '川流不息 · 文明动脉',
      worldSide: target.worldSide,
      worldPos: target.worldPos,
    };
  }

  // 2. Chaos Mutant Mega-Structure clicked
  if (target.isChaosMutant) {
    return {
      id: target.id,
      title: target.title,
      roleBadge: '混沌奇点现场目击',
      speaker: '奇点警戒线记录官',
      quote:
        '“它不是任何建筑师画在图纸上的——昨晚地脉猛地一震，这座异构巨构就像活物一样破土而出，连城里的律法都不得不绕着它重写。”',
      architecturalNote: target.subtitle,
      moodTag: '深时突变 · 不可逆分叉',
      worldSide: target.worldSide,
      worldPos: target.worldPos,
    };
  }

  // 3. Subterranean Mineral Strata clicked
  if (target.layer === 'strata') {
    const depleted = target.title.includes('枯竭') || target.title.includes('空洞') || target.title.includes('贫');
    return {
      id: target.id,
      title: target.title,
      roleBadge: '地层剖面勘探笔记',
      speaker: '深井地质勘探员',
      quote: depleted
        ? '“敲开岩壁一看，这层矿脉竟是空的！造物主抽走了这块物质基石，地面上的人们只能硬生生走出另一条科技树。”'
        : '“提灯照进地下三丈，矿脉正隐隐泛光——正是脚下这层沉默的泥土与矿石，托起了地面整座万家灯火之城。”',
      architecturalNote: '浮空岛屿地质剖面：地表每一种文明制度，最终都锚定在地下真实存在的物质基石上。',
      moodTag: depleted ? '基石缺席 · 代偿倒逼' : '矿脉充盈 · 物质底座',
      worldSide: target.worldSide,
      worldPos: target.worldPos,
    };
  }

  // 4. Water / Canal / Chasm clicked
  if (target.layer === 'water') {
    const isChasm = topologyId === 'fractured_archipelago' && !isEarth0;
    const isCanal = topologyId === 'venice_canal_grid' && !isEarth0;
    return {
      id: target.id,
      title: target.title,
      roleBadge: isChasm ? '磁浮深渊观测' : isCanal ? '水城河岸夜话' : '海湾潮汐札记',
      speaker: isChasm ? '云岛边缘哨兵' : isCanal ? '拱桥点灯人' : '老码头守潮人',
      quote: isChasm
        ? '“往下看是翻涌的磁通深渊，几座浮岛就这么静静悬在暮色里——只要超导环不停，它们永远不会坠落。”'
        : isCanal
          ? '“暮色一落，运河水就把两岸窗格的暖黄灯火揉成碎金。外海虽有浓雾，水城里却处处温暖。”'
          : '“海面映着黄昏最后一道霞光，归港的渔火正一盏盏亮起来，明天又会是满载而归的好天气。”',
      architecturalNote: target.subtitle,
      moodTag: isChasm ? '浮空裂隙' : isCanal ? '运河灯影' : '潮汐岸线',
      worldSide: target.worldSide,
      worldPos: target.worldPos,
    };
  }

  // 5. Hero Landmark clicked
  if (target.isLandmark || target.layer === 'landmark') {
    const stressNote =
      maxDebt >= 68
        ? '“塔身已经在高熵重压下微微震颤，城里每个人都在等造物主或议会做出决断。”'
        : hormones.cor >= 72
          ? '“广场上的脚步越来越急促，人们仰望这座巨塔时，眼里既有敬畏，也有难以掩饰的紧绷。”'
          : '“夕阳斜切过塔尖，拉出半条街的长影——这是整座孤岛的精神坐标。”';
    return {
      id: target.id,
      title: target.title,
      roleBadge: isEarth0 ? '0号地球 · 核心奇观' : `${civilizationName} · 文明奇观`,
      speaker: voice?.speaker ?? '城邦编年史官',
      quote: voice?.landmarkQuote ?? stressNote,
      architecturalNote: target.subtitle,
      moodTag: voice?.mood ?? `E${epoch} 时代坐标`,
      worldSide: target.worldSide,
      worldPos: target.worldPos,
    };
  }

  // 6. Regular Building / Infra / Terrain clicked
  const missingHint =
    knockedOutNames.length > 0
      ? `缺少「${knockedOutNames.slice(0, 2).join('、')}」`
      : injectedNames.length > 0
        ? `提前注入「${injectedNames[0]}」`
        : '0号地球完整演化';

  const defaultQuote = isEarth0
    ? epoch <= 2
      ? '“晚风吹过屋檐，灶膛里的柴火正旺。我们把今天的收成与手艺传给孩子，明天城邦又会向外长出一圈。”'
      : epoch === 3
        ? '“街灯刚刚通电，煤烟味混着刚出炉的面包香——这是最喧嚣也最有奔头的工业黄昏。”'
        : '“百层玻璃幕墙映着晚霞，楼下的咖啡馆与楼上的实验室同时亮灯，世界从未像此刻这样紧密相连。”'
    : target.layer === 'infra'
      ? (voice?.infraQuote ??
        `“在${missingHint}的规则下，整座城市的街道与桥梁被迫彻底重画，但也意外走出了连地球史书都没写过的风景。”`)
      : (voice?.buildingQuote ??
        `“你看这栋建筑的轮廓——因为${missingHint}，工匠们只能因地制宜重造材料与屋顶，久而久之，连邻里相处的方式都变了。”`);

  return {
    id: target.id,
    title: target.title,
    roleBadge: isEarth0
      ? `0号地球 · E${epoch} 街区`
      : target.layer === 'infra'
        ? `基础设施 · ${missingHint}`
        : `街区实景 · ${missingHint}`,
    speaker: voice?.speaker ?? (epoch >= 4 ? '夜班工程师' : '街角老工匠'),
    quote: defaultQuote,
    architecturalNote: target.subtitle,
    moodTag: voice?.mood ?? (maxDebt >= 65 ? '熵债承压 · 暗流涌动' : '黄昏万家灯火'),
    worldSide: target.worldSide,
    worldPos: target.worldPos,
  };
}
