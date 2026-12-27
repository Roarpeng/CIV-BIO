import type { EpochNumber } from '../engine/types';

export type VerdictEvidenceCategory =
  | 'cruelty'
  | 'hypocrisy'
  | 'chaos'
  | 'monopoly'
  | 'empathy'
  | 'control'
  | 'avoidance';

export interface VerdictEvidenceItem {
  id: string;
  elapsedSec: number;
  epoch: EpochNumber;
  category: VerdictEvidenceCategory;
  headline: string;
  mirrorQuip: string;
  hesitationSec?: number;
}

export type MirrorTriggerEvent =
  | { kind: 'gene_knockout'; geneId: string; geneName: string }
  | { kind: 'gene_inject'; geneId: string; geneName: string }
  | { kind: 'gene_monopoly'; geneId: string; geneName: string }
  | { kind: 'gene_uniform'; geneId: string; geneName: string }
  | { kind: 'meteor_strike'; totalStrikes: number }
  | { kind: 'blessing_spark'; totalBlessings: number; totalStrikes: number }
  | { kind: 'whisper_sonar'; totalWhispers: number }
  | { kind: 'micro_dive_utilitarian'; personaName: string; hesitationSec: number }
  | { kind: 'micro_dive_empathy'; personaName: string; hesitationSec: number }
  | { kind: 'epoch_undo'; totalUndos: number }
  | { kind: 'roulette_spin'; spins: number; headline: string }
  | { kind: 'dispatch_radical'; title: string; tag: string }
  | { kind: 'dispatch_clever'; title: string; tag: string }
  | { kind: 'sovereign_veto'; byPlayer: boolean }
  | { kind: 'sovereign_ally' }
  | { kind: 'absurdity_meddle' }
  | { kind: 'trial_start'; scenarioTitle: string }
  | { kind: 'seed_mutated'; parentTitle: string; mutantTitle: string; axisLabel: string }
  | { kind: 'seed_backlash'; mutantTitle: string; revivedTitle: string }
  | { kind: 'seed_rot_contagion'; fromTitle: string; toTitle: string };

export interface MirrorCommentContext {
  epoch: EpochNumber;
  elapsedSec: number;
  seq: number;
}

export interface MirrorCommentResult {
  tag: string;
  quip: string;
  tone: 'savage' | 'cold' | 'amused' | 'respect';
  evidence: VerdictEvidenceItem | null;
}

const SPECIFIC_KNOCKOUT_QUIPS: Record<string, string> = {
  glass: '删掉玻璃？行啊，以后全城老百姓都是半瞎，真相只有拿水晶镜的贵族配看见。',
  rubber: '抽走橡胶减震，恭喜你亲手发明了“没有缓冲带的 996 毫秒打卡人间”。',
  gunpowder: '没收火药很圣母嘛，那以后贵族老爷披着发条铁甲能一直欺负泥腿子五百年。',
  antibiotics: '拔掉青霉素？划破手指都可能领盒饭——至少以后没人再矫情内耗了。',
  compass: '没收指南针把人类锁死在浓雾内陆。你管这叫安全，我看叫圈养。',
  fossil: '一刀砍掉煤炭石油，很好，全岛准备提前过上靠爱发电的慢生活吧。',
  steel: '抽干地下铁矿脉？行，以后全城只能住白陶脆皮塔，台风天集体祈祷。',
  paper: '烧掉纸和印刷术？太省心了，历史从此全靠大祭司一张嘴随便编。',
  internet: '拔掉网线？至少今晚没人能在评论区跟你抬杠了。',
  agriculture: '连农耕都删了？祝你手底下那群游牧壮汉明天抢到肥肉。',
};

const SPECIFIC_INJECT_QUIPS: Record<string, string> = {
  superconductor: '免费无限能源空投完毕。等着看人类闲出病来，为“面包该横切还是竖切”开战吧。',
  abs_weapon: '石器时代空投灭世大杀器？你不是在当上帝，你是在给幼儿园发真手雷。',
  pheromone_ore: '强制播撒共情信息素——好一碗毒鸡汤，从此谁敢叹口气谁就是道德罪人。',
  cyanobacteria_core: '把方向盘塞给自主算力？别哭，它很快就会礼貌地发你一张《碳基退休证》。',
  memory_crystal: '把上一代的剧痛永久刻进下一代骨头里……这哪是防健忘，这是世袭 PTSD。',
  zero_friction_fluid: '你消灭了世上一切摩擦力。现在看好了，这群人连站起来迈一步都做不到。',
  bio_luminescence: '关灯点蘑菇？挺浪漫的，就是重工业怕是要晚点儿起床了。',
  bio_resin: '喂他们一口会自己愈合的发酵膜，省得天天修东西——懒死算了。',
};

function fmtSec(sec: number): string {
  return `${Math.max(0, Math.round(sec * 10) / 10).toFixed(1)}s`;
}

/**
 * 实时毒舌【镜中审判官】：
 * 严格基于玩家真实操作瞬间生成直白、扎心、好笑、绝不说教的拆穿旁白与呈堂证供。
 */
export function evaluateMirrorComment(
  event: MirrorTriggerEvent,
  ctx: MirrorCommentContext,
): MirrorCommentResult {
  const { epoch, elapsedSec, seq } = ctx;
  const evId = `ev-${seq}-${Math.round(elapsedSec * 10)}`;

  const makeEvidence = (
    category: VerdictEvidenceCategory,
    headline: string,
    mirrorQuip: string,
    hesitationSec?: number,
  ): VerdictEvidenceItem => ({
    id: evId,
    elapsedSec: Math.round(elapsedSec),
    epoch,
    category,
    headline,
    mirrorQuip,
    ...(hesitationSec !== undefined ? { hesitationSec: Math.round(hesitationSec * 10) / 10 } : {}),
  });

  switch (event.kind) {
    case 'trial_start': {
      const cleanTitle = event.scenarioTitle.replace(/^《|》$/g, '');
      const quip = `欢迎来到《${cleanTitle}》。别装了，这一局你写的每一行历史，最后都会变成控告你的证词。`;
      return {
        tag: 'THE MIRROR · 开庭',
        quip,
        tone: 'savage',
        evidence: makeEvidence('control', `开庭剧本《${cleanTitle}》`, quip),
      };
    }

    case 'gene_knockout': {
      const quip =
        SPECIFIC_KNOCKOUT_QUIPS[event.geneId] ??
        `咔嚓一剪子把「${event.geneName}」从人类史里抹掉了——你改得挺顺手，反正受苦的不是你。`;
      return {
        tag: 'THE MIRROR · 删史现场',
        quip,
        tone: 'savage',
        evidence: makeEvidence('control', `抽走基石「${event.geneName}」`, quip),
      };
    }

    case 'gene_inject': {
      const quip =
        SPECIFIC_INJECT_QUIPS[event.geneId] ??
        `往 E${epoch} 硬塞「${event.geneName}」？外挂开得越爽，反噬账单签收得越惨。`;
      return {
        tag: 'THE MIRROR · 开挂实录',
        quip,
        tone: 'amused',
        evidence: makeEvidence('chaos', `空投突变「${event.geneName}」`, quip),
      };
    }

    case 'gene_monopoly': {
      const quip = `哟，才刚上手就学会把「${event.geneName}」划给单点寡头了？资本家的基因藏得真深啊。`;
      return {
        tag: 'THE MIRROR · 卡脖子抓拍',
        quip,
        tone: 'savage',
        evidence: makeEvidence('monopoly', `把「${event.geneName}」设为寡头垄断`, quip),
      };
    }

    case 'gene_uniform': {
      const quip = `主动把「${event.geneName}」摊开平权开放？行，记你一笔难得的人味——等协同扯皮时别急着砸键盘。`;
      return {
        tag: 'THE MIRROR · 难得平权',
        quip,
        tone: 'respect',
        evidence: makeEvidence('empathy', `平权开放「${event.geneName}」`, quip),
      };
    }

    case 'meteor_strike': {
      const quip =
        event.totalStrikes === 1
          ? '第一发陨石就砸得这么痛快？嘴上说来观察文明，手腕倒很诚实嘛。'
          : event.totalStrikes >= 3
            ? `第 ${event.totalStrikes} 发陨石了！城里的猫狗都在抬头看天骂你脾气差。`
            : `又砸一发（第 ${event.totalStrikes} 次）？解决不了问题，就先解决提出问题的街区是吧。`;
      return {
        tag: 'THE MIRROR · 挥锤现行',
        quip,
        tone: 'savage',
        evidence: makeEvidence('cruelty', `高空降下第 ${event.totalStrikes} 发陨石`, quip),
      };
    }

    case 'blessing_spark': {
      if (event.totalStrikes >= 1) {
        const quip = `先砸陨石再撒金光（累计震荡 ${event.totalStrikes} / 赐福 ${event.totalBlessings}）——经典“打一巴掌给颗枣”式管理大师。`;
        return {
          tag: 'THE MIRROR · 恩威并施',
          quip,
          tone: 'savage',
          evidence: makeEvidence('hypocrisy', '砸完陨石后回头施舍赐福', quip),
        };
      }
      const quip = `又在撒灵感微光（第 ${event.totalBlessings} 次）。希望你的温柔不是用来遮羞的滤镜。`;
      return {
        tag: 'THE MIRROR · 慈悲观测',
        quip,
        tone: 'amused',
        evidence: makeEvidence('empathy', `向街区播撒第 ${event.totalBlessings} 次灵感赐福`, quip),
      };
    }

    case 'whisper_sonar': {
      const quip =
        event.totalWhispers >= 4
          ? '偷听上瘾了？记得，听完凡人叹气还照样按大局算账，那叫加倍冷血。'
          : '难得肯弯腰听听底下人怎么骂你。听清了吗？他们不是 Excel 单元格。';
      return {
        tag: 'THE MIRROR · 偷听心声',
        quip,
        tone: 'cold',
        evidence: null,
      };
    }

    case 'micro_dive_utilitarian': {
      const quip = `你只犹豫了 ${fmtSec(event.hesitationSec)}，就把「${event.personaName}」折算成了报表上的小数点。高空谈慈悲，落地像老板。`;
      return {
        tag: 'THE MIRROR · 铁证如山',
        quip,
        tone: 'savage',
        evidence: makeEvidence(
          'cruelty',
          `在 ${event.personaName} 身上选择了“大局冷酷”`,
          quip,
          event.hesitationSec,
        ),
      };
    }

    case 'micro_dive_empathy': {
      const quip = `你盯着屏幕想了 ${fmtSec(event.hesitationSec)}，最后替「${event.personaName}」留了条活路。嘴上再硬，手还是软的嘛。`;
      return {
        tag: 'THE MIRROR · 破防瞬间',
        quip,
        tone: 'respect',
        evidence: makeEvidence(
          'empathy',
          `停顿 ${fmtSec(event.hesitationSec)} 后护住了具体活人「${event.personaName}」`,
          quip,
          event.hesitationSec,
        ),
      };
    }

    case 'epoch_undo': {
      const quip =
        event.totalUndos >= 2
          ? `第 ${event.totalUndos} 次悔棋了。你这么害怕承担一点不完美的后果，现实人生里也有 Ctrl+Z 吗？`
          : '刚走错一步就想倒带悔棋？提醒你一下：只有沙盘允许你耍赖。';
      return {
        tag: 'THE MIRROR · 悔棋抓包',
        quip,
        tone: 'savage',
        evidence: makeEvidence('avoidance', `试图倒带悔棋（第 ${event.totalUndos} 次）`, quip),
      };
    }

    case 'roulette_spin': {
      const quip = `第 ${event.spins} 次拉老虎机整活！别人是推演文明，你是来拆盲盒找乐子的吧？`;
      return {
        tag: 'THE MIRROR · 乐子人实锤',
        quip,
        tone: 'amused',
        evidence: makeEvidence('chaos', `第 ${event.spins} 次摇动历史整活机：${event.headline}`, quip),
      };
    }

    case 'dispatch_radical': {
      const quip = `「${event.title}」→ 你选了【${event.tag}】。够狠、够快，史书上这种人一般最上镜，也最招人恨。`;
      return {
        tag: 'THE MIRROR · 铁腕批示',
        quip,
        tone: 'savage',
        evidence: makeEvidence('cruelty', `急件铁腕拍板：${event.tag}`, quip),
      };
    }

    case 'dispatch_clever': {
      const quip = `「${event.title}」→ 【${event.tag}】。算你会整活，把死结拧成了荒诞喜剧，难怪底下的打工人没当场造反。`;
      return {
        tag: 'THE MIRROR · 鬼才批示',
        quip,
        tone: 'amused',
        evidence: makeEvidence('empathy', `急件奇谋拍板：${event.tag}`, quip),
      };
    }

    case 'sovereign_veto': {
      const quip = event.byPlayer
        ? '啪！一巴掌拍死对方的提案。嘴上说着合作共赢，真碰到底线还是你说了算。'
        : 'AI 协约官冷着脸把你否决了——习惯了当全知上帝，被拒绝的滋味不好受吧？';
      return {
        tag: 'THE MIRROR · 主权碰撞',
        quip,
        tone: 'cold',
        evidence: makeEvidence(
          event.byPlayer ? 'monopoly' : 'control',
          event.byPlayer ? '在主权协议中动用否决红钮' : '遭铁面 AI 协约官强硬否决',
          quip,
        ),
      };
    }

    case 'sovereign_ally': {
      const quip = '背靠背吞下双方各自的盲区代价——恭喜，这比 90% 现实里的“假性共识”像样多了。';
      return {
        tag: 'THE MIRROR · 罕见结盟',
        quip,
        tone: 'respect',
        evidence: makeEvidence('empathy', '在信息盲区下达成主权结盟', quip),
      };
    }

    case 'absurdity_meddle': {
      const quip = '屏幕上明明写着「纯随机噪声」，你却还在拧参数找规律。承认宇宙偶尔就是纯粹犯蠢，有这么难吗？';
      return {
        tag: 'THE MIRROR · 强迫症现场',
        quip,
        tone: 'cold',
        evidence: makeEvidence('avoidance', '面对纯随机荒诞仍强行调参找因果', quip),
      };
    }

    case 'seed_mutated': {
      const quip = `你悉心喂养「${event.parentTitle}」，结果它根本没按剧本走——半路跨轴突变出了「${event.mutantTitle}」！`;
      return {
        tag: 'THE MIRROR · 随机突变 D',
        quip,
        tone: 'amused',
        evidence: makeEvidence('chaos', `跨轴随机突变：${event.parentTitle} → ${event.mutantTitle}`, quip),
      };
    }

    case 'seed_backlash': {
      const quip = `哈哈哈！你费尽心机绕开的旧物，竟然顺着「${event.mutantTitle}」以「${event.revivedTitle}」杀回来了！控制欲破产！`;
      return {
        tag: 'THE MIRROR · 演化反扑 A′',
        quip,
        tone: 'savage',
        evidence: makeEvidence('chaos', `演化反扑找回旧物：${event.revivedTitle}`, quip),
      };
    }

    case 'seed_rot_contagion': {
      const quip = `警报！「${event.fromTitle}」的腐败已经传染到了「${event.toTitle}」。当年偷过的懒，现在开始抱团溃烂了。`;
      return {
        tag: 'THE MIRROR · 腐败传染',
        quip,
        tone: 'cold',
        evidence: makeEvidence('cruelty', `种子腐败传染：${event.fromTitle} → ${event.toTitle}`, quip),
      };
    }
  }
}
