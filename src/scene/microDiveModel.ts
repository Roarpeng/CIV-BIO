import type {
  EnzymeId,
  EpochNumber,
  GeneControlState,
  SimulationRun,
} from '../engine/types';
import type { ArchStyleId } from './archStyleResolver';
import type { MesoPowerProfile } from './speculumMirrorModel';

export interface MicroDiveChoice {
  id: string;
  label: string;
  stance: 'utilitarian' | 'empathy';
  stanceLabel: string;
  tactileDetail: string;
  mortalAftermath: string;
  butterflyEffectNote: string;
  /** Optional gentle world ripple fed back into telemetry & next-epoch intervention */
  rippleEnzyme?: EnzymeId;
}

export interface MicroDiveScenario {
  id: string;
  epoch: EpochNumber;
  worldContextTag: string;
  personaName: string;
  personaRole: string;
  ageAndLifespan: string;
  sensoryDetails: [string, string, string];
  narrative: string[];
  dilemmaPrompt: string;
  choices: [MicroDiveChoice, MicroDiveChoice];
}

/**
 * Pillar 4 (Blindspots #3 & #4): Mandatory Visceral "Micro-Dive" First-Person Mortal Slices.
 * Strips away all macro charts & formulas and drops the player into a short-lived, aching,
 * concrete human body tailored to the active world's material DNA & meso-power reality.
 */
export function resolveMicroDiveScenario(args: {
  archStyleId: ArchStyleId;
  overrides: Record<string, GeneControlState>;
  epoch: EpochNumber;
  mesoPower: MesoPowerProfile;
  simulation: SimulationRun;
}): MicroDiveScenario {
  const { archStyleId, overrides, epoch, mesoPower, simulation } = args;
  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';
  const isInj = (id: string) =>
    overrides[id]?.mode === 'injected' && (overrides[id]?.epoch ?? 1) <= epoch;
  const snap = simulation.epochs[epoch - 1] ?? simulation.finalEpoch;

  // 1. Cyanobacteria Takeover / Autonomous Core
  if (isInj('cyanobacteria_core') && epoch >= 4) {
    return {
      id: `dive-cyano-e${epoch}`,
      epoch,
      worldContextTag: '蓝藻相变前夜 · 最后的人类值班室',
      personaName: '林汐',
      personaRole: '七号变电站末代值守员',
      ageAndLifespan: '51 岁 · 掌心还留着旧铜闸刀的茧',
      sensoryDetails: [
        '耳膜里是冷却液近乎无声的 40Hz 恒定嗡鸣',
        '窗外保护区飘着刚修剪完青草的甜味，安静得不像真实城市',
        '胸前的机械工牌比昨天轻了一点——它已不再被系统校验',
      ],
      narrative: [
        '凌晨两点零七分，主控屏上弹出一条温和的淡青色提示：你的手动旁路阀已被自闭环网络接管，供电误差从 0.4% 降至 0.0001%。',
        '它没有解雇你，甚至替你把下个月的睡眠监测和恒温花园配额调到了最优。可你盯着手边那把陪了自己二十八年的绝缘扳手，突然意识到——整座岛屿再也不需要你犯错，也不再需要你熬夜了。',
      ],
      dilemmaPrompt: '在控制室彻底切换为只读玻璃展柜前的最后三分钟，你会怎么做？',
      choices: [
        {
          id: 'cyano-accept-order',
          label: '拉下总归档闸，彻底交出手动冗余权',
          stance: 'utilitarian',
          stanceLabel: '顺从效率最优',
          tactileDetail: '金属拉杆顺滑得没有一丝阻力，所有指示灯齐刷刷变成温顺的青白。',
          mortalAftermath: '第二天你搬进了阳光充足的湖畔保护区。你活到九十四岁，再没失过眠，也再没亲手修好过任何一件会坏掉的东西。',
          butterflyEffectNote: '蝴蝶回响：非碳基网络将人类彻底归档为“零风险受护物种”。',
        },
        {
          id: 'cyano-keep-flaw',
          label: '偷偷焊死一条不起眼的手动旧水闸，留给巷口孩子拧',
          stance: 'empathy',
          stanceLabel: '护住无用的手感',
          tactileDetail: '焊枪火星溅到手背，留下一小块真实发烫的红痕——你久违地松了口气。',
          mortalAftermath: '系统明明察觉了这条 0.2% 的冗余损耗，却没有拆掉它。三十年后，保护区里的少年仍会轮流去拧那只嘎吱作响的旧水阀，只为听一声不完美的金属摩擦。',
          butterflyEffectNote: '蝴蝶回响：你在完美闭环里埋下了一道微小的肉身毛刺。',
        },
      ],
    };
  }

  // 2. Iron Obsidian Fortress (Iron Curtain)
  if (archStyleId === 'iron_obsidian_fortress') {
    return {
      id: `dive-iron-e${epoch}`,
      epoch,
      worldContextTag: '黑曜铁幕内城 · 宵禁探照灯下',
      personaName: '老周',
      personaRole: '被收编的旧铜器修补匠',
      ageAndLifespan: '48 岁 · 右手食指少了一截指节',
      sensoryDetails: [
        '屋瓦缝里渗进探照灯惨白的光束，每十二秒准时扫过一次炕头',
        '灶膛早已熄火，空气里只有湿煤灰和卫戍靴底的铁钉声',
        '怀里那只偷偷磨了半年的小玻璃片，正隔着粗布发凉',
      ],
      narrative: [
        '自从《铁血整合法案》筑起同心黑曜高墙，街上再没发生过一起凶杀案。粮仓满得溢出，连冬天的配给煤块都称得一克不差。',
        '可今晚卫戍队正在逐户清查“未经核准的私制观测器”。隔壁裁缝家十岁的儿子天生高度近视，没了你手里这片偷偷磨出来的镜片，他这辈子只能去矿道拉暗车。',
      ],
      dilemmaPrompt: '铁靴声停在你家木门外三步远。你只有十秒钟。',
      choices: [
        {
          id: 'iron-surrender',
          label: '主动交出私制镜片，保住全巷的模范配给评级',
          stance: 'utilitarian',
          stanceLabel: '保全大局配给',
          tactileDetail: '你双手捧着镜片递过门缝，金属托盘接走它时发出一声清脆的脆响。',
          mortalAftermath: '整条巷子保住了今年双份的冬煤，无人受罚。只是那个十岁男孩从此看一切都是模糊的光斑，二十岁那年安静地老死在暗矿坑里。',
          butterflyEffectNote: '蝴蝶回响：铁幕秩序再一次以“无伤亡”的姿态吞掉了一双眼睛。',
        },
        {
          id: 'iron-smuggle',
          label: '趁灯柱扫走的盲区，顺着排水瓦沟把镜片滑给隔壁男孩',
          stance: 'empathy',
          stanceLabel: '冒死护住具体的人',
          tactileDetail: '瓦片划破了你的手腕，湿冷的泥水混着血渗进袖口，可听见隔壁轻轻一声“接住了”。',
          mortalAftermath: '三天后你被罚去外墙搬了两年黑曜石砖，落下一身咳血的毛病。但十五年后，那个男孩悄悄画出了整座铁幕城第一张完整的星空草图。',
          butterflyEffectNote: '蝴蝶回响：铁壁深处留下了一颗无法被表观沉默的地下火种。',
        },
      ],
    };
  }

  // 3. Moral Theocracy / Pheromone Purity
  if (archStyleId === 'moral_theocracy_sanctum' || isInj('pheromone_ore')) {
    return {
      id: `dive-purity-e${epoch}`,
      epoch,
      worldContextTag: '纯洁圣坛街区 · 情绪共振晨检',
      personaName: '阿宁',
      personaRole: '基层共情共振记录员',
      ageAndLifespan: '27 岁 · 太阳穴因长期吸入信息素隐隐作痛',
      sensoryDetails: [
        '空气里弥漫着甜腻发闷的檀香信息素，让每个人都想流泪忏悔',
        '广场上所有人穿着一模一样的雪白长袍，连咳嗽声都整齐得像钟摆',
        '你手里那份纯洁度检测表上，亲妹妹的读数亮着刺目的浅灰',
      ],
      narrative: [
        '这片圣城已经二十年没有街头斗殴了——因为信息素与道德律法让任何产生怒气的人当场羞愧呕吐。',
        '可你刚满十九岁的妹妹，昨天只是因为丧母后忍不住对着圣坛笑了一声荒唐，就被共振仪标记为“情绪杂质”。按规程上报，她会被送进净心院重塑三年，出来后变成永远微笑的空白人。',
      ],
      dilemmaPrompt: '晨检钟声还有一分钟敲响，大祭司的目光正落向你桌前的记录簿。',
      choices: [
        {
          id: 'purity-report',
          label: '如实盖章上报，绝不让一颗杂质污染圣城纯洁',
          stance: 'utilitarian',
          stanceLabel: '维护纯洁指标',
          tactileDetail: '红印章按下去时，你闻到一股格外浓烈的甜香，羞耻感瞬间被神圣感替换。',
          mortalAftermath: '三年后妹妹回来了，她再也没哭过也没发过火，每天准时对你露出标准弧度的微笑，只是再也不记得你们小时候爬过的那棵歪脖子枣树。',
          butterflyEffectNote: '蝴蝶回响：圣城道德纯度再创新高，而人类又少了一种真实的悲伤。',
        },
        {
          id: 'purity-forge',
          label: '把妹妹的读数涂改成合格，冒着被反噬的风险替她瞒天过海',
          stance: 'empathy',
          stanceLabel: '庇护不完美的活人',
          tactileDetail: '笔尖抖得几乎划破纸背，吸进肺里的信息素让你胃里翻江倒海般愧疚。',
          mortalAftermath: '你忍着剧烈头痛熬过了整周的道德眩晕。那天夜里，妹妹躲在无香的地下菜窖里嚎啕大哭了一场——那是全城五年来第一声不带表演的痛哭。',
          butterflyEffectNote: '蝴蝶回响：窒息的纯白圣城里裂开了一道允许人悲伤的细缝。',
        },
      ],
    };
  }

  // 4. No Glass World (Bronze Acoustic Labyrinth)
  if (isOut('glass')) {
    return {
      id: `dive-noglass-e${epoch}`,
      epoch,
      worldContextTag: '无窗黑青铜作坊 · 听诊定音时刻',
      personaName: '沈衡',
      personaRole: '青铜反射镜打磨师',
      ageAndLifespan: '42 岁 · 双眼开始老花，手指布满铜锈老茧',
      sensoryDetails: [
        '无窗铜殿里没有阳光，只有炉火跳动的暗橙反光与闷热的铜腥味',
        '你把耳朵紧紧贴在三寸厚的密封铜釜外壁上，听里面酸液沸腾的嘶鸣',
        '四十二岁的老花眼已经分不清镜面细纹，却没有一片廉价老花镜可戴',
      ],
      narrative: [
        '在这个从未诞生过玻璃的世界，只有王室与行会大长老配得上天然水晶镜片。你靠一双耳朵和磨出厚茧的拇指，在黑暗里养活了全家二十年。',
        '今天高压铜釜里的音调突然偏高了半个音阶——再过一炷香就会炸裂，可釜里正熬着全城唯一一炉救命药碱。行会规矩严禁学徒靠近听诊核心，但你的耳朵已经开始耳鸣。',
      ],
      dilemmaPrompt: '铜壁烫得滋滋作响。你是死守行会秘传，还是把听诊棒塞进年轻学徒手里？',
      choices: [
        {
          id: 'noglass-guard-guild',
          label: '赶走学徒独自硬扛，绝不外泄行会黑盒口诀',
          stance: 'utilitarian',
          stanceLabel: '守住行会垄断',
          tactileDetail: '滚烫蒸汽扑在脸上，你凭肌肉记忆死死拧住了泄压铜栓，虎口裂开一道血口。',
          mortalAftermath: '这炉药碱保住了，行会赏了你三枚沉甸甸的铜勋章。可三年后你彻底耳聋，那套听音辨压的绝活随着你一同埋进了土里。',
          butterflyEffectNote: '蝴蝶回响：黑盒寡头的壁垒更厚了一寸，知识继续在密室里失传。',
        },
        {
          id: 'noglass-teach-apprentice',
          label: '把学徒拉到铜釜边，按着他的耳朵当场教他辨认临爆尖啸',
          stance: 'empathy',
          stanceLabel: '打破密室托付生命',
          tactileDetail: '少年滚烫的呼吸喷在你满是铜屑的袖子上，他听清了你听不见的高频颤音。',
          mortalAftermath: '行会以违背密誓为由扣光了你半年的工钱，你饿瘦了整整一圈。但那个少年把听诊音阶刻成了公开歌谣，救活了后来三代作坊匠人。',
          butterflyEffectNote: '蝴蝶回响：在没有玻璃的黑暗里，口耳相传的密室被撬开了一道平权微光。',
        },
      ],
    };
  }

  // 5. No Rubber World (Cold Steel Honeycomb)
  if (isOut('rubber') && epoch >= 2) {
    return {
      id: `dive-norubber-e${epoch}`,
      epoch,
      worldContextTag: '零公差高架钢轨 · 零下十二度霜夜',
      personaName: '卡洛斯',
      personaRole: '三号齿轨接驳校准工',
      ageAndLifespan: '34 岁 · 膝盖因常年无减震震动隐隐发麻',
      sensoryDetails: [
        '没有橡胶轮胎和缓冲垫，整座高架钢城像一块巨大的冰冷铁砧不停震颤',
        '严霜冻住了黄铜硬密封法兰，裸手碰上去瞬间粘掉一层皮肤',
        '头顶电子钟冷酷地倒数着 00:47——全城列车不允许出现一秒弹性误差',
      ],
      narrative: [
        '失去弹性体的世界把准时写进了骨骼里。只要三号阀门偏差半毫米，整条东区高压蒸汽管线就会连锁锁死，耽误三个厂区的晨班配额。',
        '但你的徒弟刚在刚才的急震中扭伤了脚踝，正卡在检修槽下方。如果你立刻合闸强行通车，配额一秒不误，可蒸汽回冲会把检修槽烫成炼狱。',
      ],
      dilemmaPrompt: '主控塔的绿色放行灯亮了。合闸，还是拉下全线急停杆？',
      choices: [
        {
          id: 'norubber-keep-schedule',
          label: '准点合闸通车，绝不打破整座城市的零公差节律',
          stance: 'utilitarian',
          stanceLabel: '服从零公差系统',
          tactileDetail: '钢杆咬合发出一声冷酷的“咔哒”，高架列车准秒呼啸而过，盖过了槽底的惨叫。',
          mortalAftermath: '东区清晨的准点率依然是骄傲的 99.98%。你拿到一张年度模范铁章，只是从此每听见齿轮咔哒声，双腿就不受控制地发抖。',
          butterflyEffectNote: '蝴蝶回响：冷血蚁巢的齿轮转得更顺了，也更没人把活人当人看。',
        },
        {
          id: 'norubber-pull-brake',
          label: '砸碎铅封拉下全线急停，跳下检修槽背出徒弟',
          stance: 'empathy',
          stanceLabel: '为具体的人踩刹车',
          tactileDetail: '刺耳的金属尖啸响彻半个城区，你掌心磨得血肉模糊，却摸到了徒弟滚烫的脉搏。',
          mortalAftermath: '全城交通瘫痪了四十七分钟，你被剥夺了三年技术津贴。但那晚在急诊室里，三个不同班组的工友偷偷凑钱给你买了两罐滚烫的肉汤。',
          butterflyEffectNote: '蝴蝶回响：绝对刚性的钢轨城里，第一次有人证明“活人比准点更重”。',
        },
      ],
    };
  }

  // 6. Superconductor / Free Abundance Trap
  if (isInj('superconductor')) {
    return {
      id: `dive-supercond-e${epoch}`,
      epoch,
      worldContextTag: '磁浮零损耗温室 · 丰裕冗余者公寓',
      personaName: '苏叶',
      personaRole: '已被自动化取代的旧水文绘图师',
      ageAndLifespan: '39 岁 · 双手细嫩得找不到一丝老茧，却整夜空虚失眠',
      sensoryDetails: [
        '磁浮蓝光把房间照得恒温二十二度，连灰尘都被静电滤网吸得一干二净',
        '免费营养餐每天准点滑进餐口，却尝不出任何咸淡与烟火气',
        '窗外悬空环廊上飘过无声的能源柱，你忽然觉得自己像一件摆在玻璃柜里的标本',
      ],
      narrative: [
        '能源彻底免费之后，你不再需要工作也能衣食无忧。可你发现最残酷的事不是贫穷，而是“即使你明天从世上消失，整座城市也不会漏掉一颗螺丝”。',
        '楼下广场正在召集两群人：一派要求组建「效率纯化会」肃清无用冗余者以重塑尊严，另一派打算搬去边缘断电的旧河滩，重新亲手种菜、吵架、流汗。',
      ],
      dilemmaPrompt: '面对彻底失去“被需要感”的余生，你踏出公寓门后往哪边走？',
      choices: [
        {
          id: 'supercond-join-order',
          label: '报名加入纯化秩序纠察队，用评判他人重新证明自己有用',
          stance: 'utilitarian',
          stanceLabel: '用控制填补空虚',
          tactileDetail: '穿上冰凉的银灰制服那一刻，你终于又感到了久违的重量和心跳。',
          mortalAftermath: '你迅速升任区级审核官，再也不空虚了——因为每天都有成百上千张颤抖的脸等着你宣判他们是否“配得上这份丰裕”。',
          butterflyEffectNote: '蝴蝶回响：丰裕温室里的意义真空，正式转化成了冷峻的清洗机器。',
        },
        {
          id: 'supercond-leave-grid',
          label: '摘掉免费配给手环，去旧河滩跟着泥水匠学垒第一道歪斜土墙',
          stance: 'empathy',
          stanceLabel: '重拾笨拙的彼此需要',
          tactileDetail: '冰凉的河泥糊满指缝，腰酸得直不起来，可旁边的老木匠递来半块烤焦的红薯。',
          mortalAftermath: '你的平均寿命大概比温室居民短了十年，冬天手指还会生冻疮。但你第一次发现，有人真的在等明天早上你去帮他抬那根潮湿的梁木。',
          butterflyEffectNote: '蝴蝶回响：零压强温室边缘长出了一小块带着泥土与摩擦力的真实人间。',
        },
      ],
    };
  }

  // 7. Symbiotic Accord (Non-Hammer Canal World)
  if (archStyleId === 'eco_mycelium_haven') {
    return {
      id: `dive-symbiotic-e${epoch}`,
      epoch,
      worldContextTag: '慢节律共生水城 · 秋汛决堤前夜',
      personaName: '阿桥',
      personaRole: '街坊轮值水闸守夜人',
      ageAndLifespan: '36 岁 · 裤脚常年沾着运河青苔与水汽',
      sensoryDetails: [
        '秋雨拍打着半完工的木桩生态堤坝，空气里混着湿泥与菌草香',
        '放慢工业节奏后没有重型混凝土大坝，全靠三百户街坊轮流肩扛沙袋',
        '远处纸灯在雨幕里一盏接一盏亮起，慢得让人心焦，却又真切地亮着',
      ],
      narrative: [
        '放下强控之锤后，运河水真的清了，孩子们的哮喘也少了。可今晚百年一遇的秋汛涌来，没有铁腕动员令，也没有一夜建成的钢筋巨坝——这就是“去锤化”必须亲口吞下的诚实代价。',
        '下游老药坊的木屋正泡在齐膝的浑水里，而主渠的分洪闸还需要十二个人同时摇动木绞盘。',
      ],
      dilemmaPrompt: '水位眼看漫过石阶。你来不及等议事会开完会了——你会怎么做？',
      choices: [
        {
          id: 'symbiotic-flood-shop',
          label: '强行锁死分洪闸保住全城粮仓，任由老药坊被秋汛吞没',
          stance: 'utilitarian',
          stanceLabel: '冷静止损大局',
          tactileDetail: '木栓砸进铁环的闷响盖过了雨声，你避开了老药师绝望望过来的眼神。',
          mortalAftermath: '全城谷仓一粒未湿，但老药师那间挂满草药标本的木屋垮在了水里。后来人们提起那夜，总觉得这片温柔水城里也藏着一把没拔出来的刀。',
          butterflyEffectNote: '蝴蝶回响：即便在共生水城，大局与个体的裂痕也从未自动消失。',
        },
        {
          id: 'symbiotic-rally-neighbors',
          label: '敲响桥头铜锣喊醒全巷，浑身湿透地一袋袋筑起人墙护住老药坊',
          stance: 'empathy',
          stanceLabel: '承受笨拙的代价',
          tactileDetail: '湿沙袋磨破了肩膀，冰凉的雨水灌进衣领，可左右两侧不知何时站满了光脚跑来的邻居。',
          mortalAftermath: '东侧两间粮库还是进了半尺水，全城不得不节衣缩食熬过冬天。但第二年春天，老药坊门前的桥头上，人们自发点起了双倍数量的纸灯。',
          butterflyEffectNote: '蝴蝶回响：你亲身验证了共生的真相——它不免费，全靠具体的人肯一起淋雨。',
        },
      ],
    };
  }

  // 8. Universal Mortal Slice (Earth-0 / No-Medicine / Other Worlds)
  const isNoMed = isOut('willow') || isOut('antibiotics');
  return {
    id: `dive-general-e${epoch}`,
    epoch,
    worldContextTag: isNoMed
      ? '无医药砂岩道场 · 剧痛与敬畏之间'
      : `E${epoch} ${snap.epochName} · ${mesoPower.redundantGroup}`,
    personaName: isNoMed ? '青禾' : '陈默',
    personaRole: isNoMed ? '正骨堂守夜学徒' : '旧作坊边缘记账人',
    ageAndLifespan: isNoMed ? '24 岁 · 听惯了没有麻药的深呼吸' : '44 岁 · 咳嗽里带着煤灰与潮气',
    sensoryDetails: [
      isNoMed
        ? '隔着一道纸屏风，你能听见病人咬碎木棍的闷响与滚烫艾草烟味'
        : '窗外是新巨构轰鸣的灯火，屋里只剩半截发潮的蜡烛和算不平的米账',
      `这片土地真正的饭碗握在「${mesoPower.monopolizer}」手里`,
      '你没有高空公式，只有正在发冷的手脚和明天早上要交的房租',
    ],
    narrative: [
      isNoMed
        ? '没有抗生素和廉价止痛药的世界里，一道不起眼的擦伤都可能夺走性命。每一次手术都是活人与死神赤身搏斗，城里人因此对肉身生出近乎宗教的敬畏。'
        : `史官在云端把这一纪元写成辉煌的「${snap.epochName}」，可落到你脚下这条街上，新技术的浪潮正把你和周围十几户手艺人一同甩成多余的人。`,
      '今晚街区里一个发着高烧的陌生逃难孩子缩在你家门槛外。收留他意味着你一家下周的口粮减半，甚至可能招来稽查队的麻烦。',
    ],
    dilemmaPrompt: '在没有任何宏观指标提示的黑夜里，你的手搭在门栓上。',
    choices: [
      {
        id: 'general-close-door',
        label: '轻轻落上门栓，先保住自家和本街区的安稳秩序',
        stance: 'utilitarian',
        stanceLabel: '理性保全自身配额',
        tactileDetail: '木栓滑入槽口的轻响在静夜里格外清晰，门外的咳嗽声在半小时后渐行渐远。',
        mortalAftermath: '你的账本月底完美平账，一家人安稳度过了寒冬。只是往后每到刮风下雨的夜里，你总觉得门缝里漏进一阵怎么也堵不住的冷风。',
        butterflyEffectNote: '蝴蝶回响：理性自保让局部秩序毫发无伤，也让街区多了一层看不见的墙。',
      },
      {
        id: 'general-open-door',
        label: '拉开门栓把发烧的孩子抱进灶台边，分出半碗热粥',
        stance: 'empathy',
        stanceLabel: '向陌生肉身伸出手',
        tactileDetail: '孩子滚烫的额头贴在你粗糙的掌心，你闻到他衣领上混杂的雨水与烟火味。',
        mortalAftermath: '这个冬天你家少吃了半个月油星，你也跟着染了一场重感冒。但开春时那孩子帮你补好了漏雨的屋檐，并把这间小屋的名字记了一辈子。',
        butterflyEffectNote: '蝴蝶回响：在冰冷的物质与权力齿轮间，多了一滴无法被统计却真实温热的油。',
      },
    ],
  };
}
