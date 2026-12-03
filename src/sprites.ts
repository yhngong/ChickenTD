import { ChickenTypeId, EnemyTypeId, PixelIconId } from './types';
import { CHICKEN_DEFS } from './data';

const OUTLINE = '#181425';

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return c;
}

/**
 * Compiles an ASCII pixel matrix into an exact nearest-neighbor Canvas sprite.
 * '.' or ' ' = transparent pixel.
 */
export function compileGridSprite(
  rows: readonly string[],
  palette: Record<string, string>,
  scale = 1
): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0]?.length ?? 1;
  const c = makeCanvas(w * scale, h * scale);
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return c;
}

/**
 * Creates a pure solid-color silhouette copy of a pixel sprite (for crisp 8-bit hit flashes!).
 */
export function makeFlashSprite(src: HTMLCanvasElement, flashColor = '#FFFFFF'): HTMLCanvasElement {
  const c = makeCanvas(src.width, src.height);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = flashColor;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

// ==================== 1. UI PIXEL ICONS (ZERO EMOJIS!) ====================
const UI_ICON_GRIDS: Record<PixelIconId, { rows: string[]; pal: Record<string, string> }> = {
  chicken: {
    pal: {
      O: OUTLINE,
      R: '#FB7185',
      C: '#EF4444',
      W: '#FFFBEB',
      H: '#FFFFFF',
      S: '#FDE68A',
      Y: '#FACC15',
      B: '#F97316',
    },
    rows: [
      '....OO.OO.....',
      '...OCCOCCO....',
      '....OCCCO.....',
      '..OOOWWWWOOO..',
      '.OWWHHWWWWWW0.'.replace('0', 'O'),
      '.OWWWWWWHOWWWO',
      'OWWWWWWWOOYYBO',
      'OWWSSWWWRRWWBO',
      '.OWWSSSSWWWWO.',
      '..OOWWWWWWWOO.',
      '....OBO.OBO...',
      '....OO...OO...',
    ],
  },
  corn: {
    pal: { O: OUTLINE, Y: '#FACC15', H: '#FEF08A', D: '#CA8A04', G: '#22C55E', K: '#15803D' },
    rows: [
      '......OOOO....',
      '.....OYYYYO...',
      '....OYHYYHYO..',
      '....OYYYYDYO..',
      '...OYHYYDYDO..',
      '..OOYYYYDYO...',
      '.OGGOYYYYGOO..',
      '.OGKGOYYGKGO..',
      '..OGKGGGGGO...',
      '...OGKKKKO....',
      '....OGGGO.....',
      '.....OOO......',
    ],
  },
  egg: {
    pal: { O: OUTLINE, W: '#FFFBEB', H: '#FFFFFF', S: '#FDE68A', G: '#F59E0B' },
    rows: [
      '.....OOOO.....',
      '...OOWWWWOO...',
      '..OWHWWWWWW0..'.replace('0', 'O'),
      '..OWHHWWWWWWO.',
      '.OWWWWWWWWSWO.',
      '.OWWWGWWWSSWO.',
      '.OWWWWWWWWSSO.',
      '.OWWWSWWGWWWO.',
      '..OWWSSSSWWO..',
      '...OOWWWWOO...',
      '.....OOOO.....',
      '..............',
    ],
  },
  battle_egg: {
    pal: {
      O: OUTLINE,
      Y: '#FACC15',
      H: '#FFFFFF',
      L: '#FEF08A',
      D: '#D97706',
      C: '#38BDF8',
    },
    rows: [
      '.....OOOO.....',
      '...OOLLLLOO...',
      '..OLHHYYYYLO..',
      '..OLHYYCCYYLO.',
      '.OYYYYYCCYYYDO',
      '.OYYCCYYYYYYDO',
      '.OYYYYYYYYCCDO',
      '.OYYYYDDDDYYDO',
      '..OYYDDDDDDYO.',
      '...OOYYYYYYOO.',
      '.....OOOOOO...',
      '..............',
    ],
  },
  gem_egg: {
    pal: {
      O: OUTLINE,
      P: '#EC4899',
      M: '#A855F7',
      C: '#22D3EE',
      H: '#FFFFFF',
      Y: '#FACC15',
    },
    rows: [
      '.....OOOO.....',
      '...OOPPPPOO...',
      '..OPHPPCCMMO..',
      '.OPHHPPCCMMMO.',
      '.OPPYYYYYYMMO.',
      '.OPCCMHHMMCCO.',
      '.OPCCMMMMMCCO.',
      '.OMMPPPPPPMMO.',
      '..OMMYYYYMMO..',
      '...OOMMMMOO...',
      '.....OOOO.....',
      '..............',
    ],
  },
  cannon: {
    pal: {
      O: OUTLINE,
      S: '#475569',
      L: '#CBD5E1',
      Y: '#FACC15',
      C: '#22D3EE',
      R: '#EF4444',
    },
    rows: [
      '.......OOOOOO.',
      '.....OOLLLLCCO',
      '...OOSSSSSSCCO',
      '..OSSYYYYSSCCO',
      '.OSSSSSSSSOO..',
      '.OSSOOOOOO....',
      '..OO.OYYO.....',
      '....OYRRYO....',
      '....OYYYYO....',
      '.....OOOO.....',
      '..............',
      '..............',
    ],
  },
  cannon_timestop: {
    pal: {
      O: OUTLINE,
      P: '#A855F7',
      C: '#22D3EE',
      Y: '#FACC15',
      H: '#FFFFFF',
    },
    rows: [
      '..OOOOOOOOOO..',
      '..OYYYYYYYYO..',
      '...OPPHHPPO...',
      '....OPCCPO....',
      '.....OCCO.....',
      '.....OCCO.....',
      '....OPCCPO....',
      '...OPPCCPPO...',
      '..OYYYYYYYYO..',
      '..OOOOOOOOOO..',
      '..............',
      '..............',
    ],
  },
  cannon_dmgboost: {
    pal: {
      O: OUTLINE,
      F: '#F97316',
      R: '#EF4444',
      Y: '#FACC15',
      H: '#FEF08A',
    },
    rows: [
      '.......OOOOOO.',
      '.....OOYYYYHHO',
      '...OOFFRRRRHHO',
      '..OFFYYYYFFRRO',
      '.OFFFFFFFFOO..',
      '.OFFOOOOOO....',
      '..OO.OYYO.....',
      '....OYHHYO....',
      '....OYYYYO....',
      '.....OOOO.....',
      '..............',
      '..............',
    ],
  },
  cannon_nova: {
    pal: {
      O: OUTLINE,
      R: '#F43F5E',
      C: '#38BDF8',
      Y: '#FACC15',
      H: '#FFFFFF',
    },
    rows: [
      '......OO......',
      '.....ORRO.....',
      '..OO.OHHO.OO..',
      '.ORRHOHHHORRO.',
      'ORHHYYYYYYHHRO',
      '.ORRHYCCYHRRO.',
      '..OO.OHHO.OO..',
      '.....ORRO.....',
      '....ORCCRO....',
      '....OOOOOO....',
      '..............',
      '..............',
    ],
  },
  cannon_cornstorm: {
    pal: {
      O: OUTLINE,
      G: '#22C55E',
      Y: '#FACC15',
      H: '#FEF08A',
    },
    rows: [
      '.......OOOOOO.',
      '.....OOYYYYHHO',
      '...OOGGYYYYHHO',
      '..OGGHHHHGGYYO',
      '.OGGGGGGGGOO..',
      '.OGGOOOOOO....',
      '..OO.OYYO.....',
      '....OYGGYO....',
      '....OYYYYO....',
      '.....OOOO.....',
      '..............',
      '..............',
    ],
  },
  cannon_skeleton: {
    pal: {
      O: OUTLINE,
      B: '#E2E8F0',
      H: '#FFFFFF',
      S: '#94A3B8',
      E: '#EF4444',
    },
    rows: [
      '.....OOOOOO...',
      '...OOBBHHHHBO.',
      '..OBBHHBBEOHBO',
      '.OOBBBBBBBBBOO',
      'OBBSSOHOHOHO..',
      '.OO..OOOOOOO..',
      '....OBBBBBBO..',
      '...OSSOHOHO...',
      '...OSSOOOOO...',
      '....OO........',
      '..............',
      '..............',
    ],
  },
  mutation_star: {
    pal: {
      O: OUTLINE,
      P: '#C084FC',
      C: '#38BDF8',
      Y: '#FACC15',
      H: '#FFFFFF',
    },
    rows: [
      '......OO......',
      '.....OCCO.....',
      '..OO.OHHO.OO..',
      '.OPPHOHHHOPPO.',
      '.OPHYHHHHYHPO.',
      'OCHHHYYYYHHHCO',
      '.OPHYHHHHYHPO.',
      '.OPPHOHHHOPPO.',
      '..OO.OHHO.OO..',
      '.....OCCO.....',
      '......OO......',
      '..............',
    ],
  },
  lock: {
    pal: { O: OUTLINE, S: '#CBD5E1', Y: '#FACC15', D: '#CA8A04', H: '#FEF08A' },
    rows: [
      '....OOOOOO....',
      '...OSSSSSSO...',
      '...OSSOOSSO...',
      '...OSSOOSSO...',
      '..OOOOOOOOOO..',
      '..OYYHHHHYYO..',
      '..OYYYYYYYYO..',
      '..OYYYOYYDYO..',
      '..OYYYOYYDYO..',
      '..OYYDDDDDYO..',
      '...OOOOOOOO...',
      '..............',
    ],
  },
  skull_defeat: {
    pal: { O: OUTLINE, W: '#F1F5F9', S: '#94A3B8', R: '#EF4444' },
    rows: [
      '....OOOOOO....',
      '..OOWWWWWWOO..',
      '.OWWWWWWWWWWO.',
      '.OWWROWWORWWO.',
      '.OWWROWWORWWO.',
      '.OWWWWOOWWWWO.',
      '..OWWWWWWWWO..',
      '...OWOOWOOWO..',
      '...OOOOOOOOO..',
      '..............',
      '..............',
      '..............',
    ],
  },
  fox: {
    pal: { O: OUTLINE, F: '#EA580C', L: '#FB923C', W: '#FFF7ED', E: '#181425', N: '#0F172A' },
    rows: [
      '.OO........OO.',
      'OFFO......OFFO',
      'OFWFOOOOOOFWFO',
      'OFFFLLLLLLFFFO',
      '.OFFLLLLLLFFO.',
      '.OFLWWLLWWLFO.',
      '.OFWEWLLWEWFO.',
      '..OWWWFFWWWO..',
      '...OWWWWWWO...',
      '....OWNNWO....',
      '.....OOOO.....',
      '..............',
    ],
  },
  bug: {
    pal: { O: OUTLINE, G: '#10B981', L: '#6EE7B7', D: '#047857', R: '#FACC15' },
    rows: [
      '..OO......OO..',
      '...OO....OO...',
      '....OOOOOO....',
      '...OORRRROO...',
      '.OOGGLLLLGGOO.',
      'OO.OGLLLLGO.OO',
      '...OGGDDGGO...',
      'OO.OGGDDGGO.OO',
      '...OOGGGGOO...',
      '..OO.OOOO.OO..',
      '..............',
      '..............',
    ],
  },
  shield: {
    pal: { O: OUTLINE, B: '#38BDF8', D: '#0284C7', S: '#E2E8F0', Y: '#FACC15' },
    rows: [
      '..OOOOOOOOOO..',
      '.OSSSSSSSSSSO.',
      '.OSBBBBDBBBSO.',
      '.OSBBYYYYBBSO.',
      '.OSBBYBBYBBSO.',
      '.OSBBYYYYBBSO.',
      '..OSBBBBDBSO..',
      '..OSBBBBDBSO..',
      '...OSBBBBSO...',
      '....OSBBSO....',
      '.....OSSO.....',
      '......OO......',
    ],
  },
  trophy: {
    pal: { O: OUTLINE, Y: '#FACC15', H: '#FEF08A', D: '#CA8A04', B: '#92400E' },
    rows: [
      '.OOOOOOOOOOOO.',
      'OYYHHHHHHHHYYO',
      'OYOYYYYYYYYOYO',
      'OO.OYYYYYYO.OO',
      '....OYYYYO....',
      '.....OYYO.....',
      '.....ODDO.....',
      '....OYYYYO....',
      '...OBBBBBBO...',
      '...OOOOOOOO...',
      '..............',
      '..............',
    ],
  },
  cracked_egg: {
    pal: { O: OUTLINE, W: '#F1F5F9', S: '#CBD5E1', R: '#EF4444', Y: '#FACC15' },
    rows: [
      '.....OOOO.....',
      '...OOWWWWOO...',
      '..OWWWWWWWW0..'.replace('0', 'O'),
      '.OWWWWOOWWWWO.',
      '.OWWWOYYOOWWO.',
      '.OWWOYYYYOWWO.',
      '.OWWWOOOOSSWO.',
      '..OWWSSSSWWO..',
      '...OORRRROO...',
      '.....OOOO.....',
      '..............',
      '..............',
    ],
  },
  beak_upg: {
    pal: { O: OUTLINE, Y: '#FACC15', H: '#FEF08A', D: '#D97706', S: '#E2E8F0' },
    rows: [
      '.......OOOO...',
      '.....OOYYYYOO.',
      '....OYYHHHHYYO',
      '...OYYYYYYYYO.',
      '..OSSYYYYDDO..',
      '.OSSSSYYDDO...',
      '.OSSSSOO......',
      '..OOOO........',
      '..............',
      '..............',
      '..............',
      '..............',
    ],
  },
  sparkle_upg: {
    pal: { O: OUTLINE, Y: '#FACC15', H: '#FEF9C3', C: '#38BDF8' },
    rows: [
      '......OO......',
      '.....OYYO.....',
      '.....OHHO.....',
      '..OO.OHHO.OO..',
      '.OYYHOHHHOYYO.',
      'OYHHHHHHHHHHYO',
      '.OYYHOHHHOYYO.',
      '..OO.OHHO.OO..',
      '.....OHHO.....',
      '.....OYYO.....',
      '......OO......',
      '..............',
    ],
  },
  flame_upg: {
    pal: { O: OUTLINE, R: '#EF4444', F: '#F97316', Y: '#FACC15', H: '#FEF08A' },
    rows: [
      '......OO......',
      '.....ORRO.....',
      '....ORFFRO....',
      '...ORFFYFRO...',
      '..ORFFYYFFRO..',
      '..ORFYYYYFRO..',
      '.ORFFYHHYFFRO.',
      '.ORFYYHHYYFRO.',
      '..ORFYYYYFRO..',
      '...OORFFROO...',
      '.....OOOO.....',
      '..............',
    ],
  },
  basket_upg: {
    pal: { O: OUTLINE, Y: '#FACC15', G: '#22C55E', B: '#D97706', D: '#92400E' },
    rows: [
      '...OO.OO.OO...',
      '..OYYOYYOYYO..',
      '.OGYYYYYYYYGO.',
      'OOOOOOOOOOOOOO',
      'OBDBDBDBDBDBDO',
      '.OBBDBDBDBBDO.',
      '.ODBBBBBBBBDO.',
      '..OBDBDBDBDO..',
      '...OOOOOOOO...',
      '..............',
      '..............',
      '..............',
    ],
  },
  farmhand_upg: {
    pal: {
      O: OUTLINE,
      H: '#D97706',
      R: '#EF4444',
      Y: '#FEF08A',
      L: '#FFFFFF',
      P: '#FB7185',
      B: '#F97316',
    },
    rows: [
      '....OOOOOO....',
      '...OHHHHHHO...',
      '.OOOOOOOOOOOO.',
      '.OHHHHRRHHHHO.',
      '..OYYYYYYYYO..',
      '.OYYLLYYLOYYO.',
      '.OYYYYYYOOYBBO',
      '.OYYYYPPYYYYO.',
      '..OYYYYYYYYO..',
      '...OOOOOOOO...',
      '....OB..BO....',
      '..............',
    ],
  },
  twin_beak_upg: {
    pal: { O: OUTLINE, Y: '#FACC15', H: '#FEF08A', D: '#D97706', S: '#E2E8F0', C: '#38BDF8' },
    rows: [
      '......OOOO....',
      '....OOYYYYOO..',
      '...OYYHHHHYYO.',
      '..OSSYYYYDDO..',
      '.OSSSSOOOOOO..',
      '..OOOOOOYYYYOO',
      '....OOYYHHHHYO',
      '...OCCYYYYDDO.',
      '..OCCCCYYDDO..',
      '..OCCCCOO.....',
      '...OOOO.......',
      '..............',
    ],
  },
  foreman_upg: {
    pal: { O: OUTLINE, R: '#EF4444', Y: '#FACC15', H: '#FEF08A', D: '#CA8A04', C: '#38BDF8' },
    rows: [
      '...OO.OO.OO...',
      '..ORRORRORRO..',
      '..ORRRRRRRRO..',
      '.OOOOOOOOOOOO.',
      '.OYYHHHHHHYYO.',
      '.OYHCCCCCCYHO.',
      '.OYYYYYYYYYYO.',
      '..OYYDDDDYYO..',
      '...OOYYYYOO...',
      '.....OOOO.....',
      '..............',
      '..............',
    ],
  },
  silo_upg: {
    pal: { O: OUTLINE, S: '#E2E8F0', Y: '#FACC15', R: '#DC2626', D: '#991B1B' },
    rows: [
      '....OOOOOO....',
      '..OOSSSSSSOO..',
      '.OSSYYYYYYSSO.',
      '.OOOOOOOOOOOO.',
      '..ORRRRRRRRO..',
      '..ORROYYORRO..',
      '..ORROYYORRO..',
      '..ORRDRRDRRO..',
      '..ORRRRRRRRO..',
      '.OODDDDDDDDOO.',
      '.OOOOOOOOOOOO.',
      '..............',
    ],
  },
  cornucopia_upg: {
    pal: { O: OUTLINE, B: '#D97706', D: '#92400E', Y: '#FACC15', H: '#FEF08A', G: '#4ADE80', C: '#38BDF8' },
    rows: [
      '.......OOOO...',
      '.....OOBBBBOO.',
      '...OOBBYYYYBBO',
      '..OBBYYDDDDYBO',
      '.OBBYDDOOOOBO.',
      '.OBYDOOGGYYOO.',
      '..OBOOYHYYGGO.',
      '...OOYYHHYCYO.',
      '....OGGYYYYOO.',
      '.....OOOOOOO..',
      '..............',
      '..............',
    ],
  },
  bolt_upg: {
    pal: { O: OUTLINE, Y: '#FACC15', H: '#FEF9C3', C: '#38BDF8' },
    rows: [
      '......OOOOO...',
      '.....OYYYYO...',
      '....OYYHHO....',
      '...OYYHHO.....',
      '..OYYYYYYYYO..',
      '..OOOOOYYHHO..',
      '.....OYYHHO...',
      '....OYYHO.....',
      '...OYYO.......',
      '...OOO........',
      '..............',
      '..............',
    ],
  },
  scope_upg: {
    pal: { O: OUTLINE, R: '#EF4444', C: '#38BDF8', W: '#F8FAFC' },
    rows: [
      '.....OOOO.....',
      '...OOCRRCOO...',
      '..OC..RR..CO..',
      '.OC...RR...CO.',
      '.ORRRRRRRRRRO.',
      '.ORRRRWWRRRRO.',
      '.OC...RR...CO.',
      '..OC..RR..CO..',
      '...OOCRRCOO...',
      '.....OOOO.....',
      '..............',
      '..............',
    ],
  },
  talon_upg: {
    pal: { O: OUTLINE, S: '#F8FAFC', G: '#94A3B8', R: '#EF4444' },
    rows: [
      '..OO..OO..OO..',
      '.OSSO.OSSOSSO.',
      '.OSSOOSSOOSSO.',
      '..OSSOSSOSSO..',
      '...OSSGGGSO...',
      '...ORRRRRRO...',
      '....ORRRRO....',
      '.....OOOO.....',
      '..............',
      '..............',
      '..............',
      '..............',
    ],
  },
  nest_upg: {
    pal: { O: OUTLINE, W: '#FFFBEB', Y: '#FACC15', B: '#B45309', D: '#78350F' },
    rows: [
      '....OO..OO....',
      '...OWWOOWWO...',
      '..OWWWYYWWWO..',
      '.OOOOOOOOOOOO.',
      'OBDBBBDDBBBDBO',
      'ODBBBBBBBBBBDO',
      '.OBDBBBDDBBDO.',
      '..OOOOOOOOOO..',
      '..............',
      '..............',
      '..............',
      '..............',
    ],
  },
  speed: {
    pal: { O: OUTLINE, G: '#4ADE80', H: '#BBF7D0' },
    rows: [
      '.OO...OO......',
      '.OGOO.OGOO....',
      '.OGHGOOGHGO...',
      '.OGHHGOGHHGO..',
      '.OGHHGOGHHGO..',
      '.OGHGOOGHGO...',
      '.OGOO.OGOO....',
      '.OO...OO......',
      '..............',
      '..............',
      '..............',
      '..............',
    ],
  },
  sound_on: {
    pal: { O: OUTLINE, W: '#F8FAFC', C: '#38BDF8' },
    rows: [
      '.....OO..OO...',
      '....OWO...OCO.',
      '..OOOWO.O..CO.',
      '.OWWWWO.OC.CO.',
      '.OWWWWO.OC.CO.',
      '..OOOWO.O..CO.',
      '....OWO...OCO.',
      '.....OO..OO...',
      '..............',
      '..............',
      '..............',
      '..............',
    ],
  },
  sound_off: {
    pal: { O: OUTLINE, W: '#94A3B8', R: '#EF4444' },
    rows: [
      '.....OO.......',
      '....OWO.OO..OO',
      '..OOOWO..ORRO.',
      '.OWWWWO...RRO.',
      '.OWWWWO..ORRO.',
      '..OOOWO.OO..OO',
      '....OWO.......',
      '.....OO.......',
      '..............',
      '..............',
      '..............',
      '..............',
    ],
  },
  rules: {
    pal: { O: OUTLINE, Y: '#FACC15', W: '#FFFBEB' },
    rows: [
      '....OOOOOO....',
      '...OYYYYYYO...',
      '...OYYOOYYO...',
      '......OOYYO...',
      '.....OYYYO....',
      '.....OYYO.....',
      '.....OOOO.....',
      '.....OYYO.....',
      '.....OOOO.....',
      '..............',
      '..............',
      '..............',
    ],
  },
  menu: {
    pal: { O: OUTLINE, Y: '#FACC15', W: '#F8FAFC' },
    rows: [
      '..............',
      '.OOOOOOOOOOOO.',
      '.OYYYYYYYYYYO.',
      '.OOOOOOOOOOOO.',
      '.OOOOOOOOOOOO.',
      '.OWWWWWWWWWWO.',
      '.OOOOOOOOOOOO.',
      '.OOOOOOOOOOOO.',
      '.OYYYYYYYYYYO.',
      '.OOOOOOOOOOOO.',
      '..............',
      '..............',
    ],
  },
  idle_chick: {
    pal: {
      O: OUTLINE,
      W: '#FEF2F2',
      H: '#FFFFFF',
      P: '#FECACA',
      D: '#DC2626',
      R: '#EF4444',
      Y: '#FDE047',
      B: '#FB923C',
      C: '#38BDF8',
    },
    rows: [
      '....OO....OO..',
      '...ORRO..OCCO.',
      '.OODDDDO..OO..',
      'ORDDDDDDO.....',
      '.OWWHWWWO.....',
      '.OWWWOWWYO....',
      '.OWRRWWWBO....',
      '..OPPPPWO.....',
      '...OWWWO......',
      '...OB.OB......',
      '...OO.OO......',
      '..............',
    ],
  },
  download_app: {
    pal: {
      O: OUTLINE,
      C: '#38BDF8',
      H: '#E0F2FE',
      G: '#4ADE80',
      Y: '#FACC15',
      D: '#1E293B',
    },
    rows: [
      '.....OOOO.....',
      '.....OGGO.....',
      '.....OGGO.....',
      '...OOOGGOOO...',
      '....OGGGGO....',
      '.....OGGO.....',
      '.OOOO.OO.OOOO.',
      '.OCHH....HHCO.',
      '.OCCDDDDDDCCO.',
      '.OCCYYYYYYCCO.',
      '.OOOOOOOOOOOO.',
      '..............',
    ],
  },
};

// ==================== 2. UNIFIED, CLEAN PIXEL CHICKEN GENERATOR ====================
export interface ChickenSpritePair {
  idle: HTMLCanvasElement;
  attack: HTMLCanvasElement;
  portraitUrl: string;
  lockedPortraitUrl: string;
}

export interface StandSpriteSet {
  normalIdle: HTMLCanvasElement;
  normalPunch: HTMLCanvasElement;
  requiemIdle: HTMLCanvasElement;
  requiemPunch: HTMLCanvasElement;
}

function drawStandSpiritPixelArt(requiem: boolean, punchFrame: boolean): HTMLCanvasElement {
  const c = makeCanvas(22, 22);
  const ctx = c.getContext('2d')!;
  const px = (x: number, y: number, col: string, pw = 1, ph = 1) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, pw, ph);
  };

  const out = requiem ? '#3B0764' : '#2E1065';
  const body = requiem ? '#FACC15' : '#A855F7';
  const hi = requiem ? '#FEF9C3' : '#E9D5FF';
  const core = requiem ? '#38BDF8' : '#22D3EE';
  const fistCol = requiem ? '#FFFFFF' : '#F0ABFC';

  // Clean ghostly round Spirit-Chicken silhouette matching the base chicken model!
  px(3, 13, out, 3, 4);
  px(4, 14, core, 2, 2);

  px(7, 6, out, 7, 11);
  px(5, 7, out, 11, 9);
  px(4, 9, out, 13, 5);

  px(7, 7, body, 7, 9);
  px(6, 8, body, 9, 7);
  px(5, 9, body, 11, 5);
  px(8, 7, '#FFFFFF', 4, 1);
  px(6, 13, hi, 9, 2);

  // Small star crest
  px(9, 4, core, 3, 2);
  px(10, 3, '#FFFFFF', 1, 2);

  // Spirit eye & beak
  px(13, 9, out, 2, 3);
  px(13, 9, '#FFFFFF', 1, 1);
  px(16, 10, out, 3, 2);
  px(16, 10, core, 2, 2);

  if (punchFrame) {
    px(17, 7, out, 4, 3);
    px(18, 8, fistCol, 2, 1);
    px(18, 12, out, 4, 3);
    px(19, 13, fistCol, 2, 1);
  } else {
    px(6, 11, out, 4, 3);
    px(7, 12, hi, 2, 1);
  }

  return c;
}

/**
 * Every Chicken shares the same clean 26x26 canvas and classic 13x11 round Chicken model,
 * differentiated by feather/belly colors + 1 simple headpiece + 1 simple held prop!
 */
function drawChickenUnitPixelArt(typeId: ChickenTypeId, attackFrame: boolean): HTMLCanvasElement {
  const def = CHICKEN_DEFS[typeId];
  const w = 26;
  const h = 26;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d')!;

  const px = (x: number, y: number, col: string, pw = 1, ph = 1) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, pw, ph);
  };

  const shiftX = attackFrame ? 1 : 0;
  const hopY = attackFrame ? -1 : 0;
  const bx = 6 + shiftX;
  const by = 9 + hopY;
  const wingY = by + (attackFrame ? 4 : 5);

  // 1. Uniform Ground Shadow
  px(6, 22, 'rgba(15,23,42,0.32)', 14, 2);

  // 2. Minimal Back Wing / Fin Accents (only small clean silhouettes for winged/spiked units)
  if (typeId === 'phoenix' || typeId === 'solar_emperor') {
    px(bx - 3, by + 2, OUTLINE, 4, 6);
    px(bx - 2, by + 3, '#F97316', 2, 4);
  } else if (typeId === 'valkyrie' || typeId === 'archangel_seraph' || typeId === 'omega_god') {
    px(bx - 3, by + 1, OUTLINE, 4, 7);
    px(bx - 2, by + 2, '#FFFFFF', 2, 5);
  } else if (typeId === 'abyss_wyrm' || typeId === 'eternity_weaver') {
    px(bx - 3, by + 1, OUTLINE, 4, 7);
    px(bx - 2, by + 2, typeId === 'abyss_wyrm' ? '#22D3EE' : '#A855F7', 2, 5);
  } else if (typeId === 'mech_zilla') {
    px(bx - 2, by + 2, '#22D3EE', 2, 2);
    px(bx - 3, by + 5, '#67E8F9', 2, 2);
  } else if (typeId === 'complete_cluck') {
    px(bx - 3, by + 1, '#2DD4BF', 2, 4);
    px(bx - 3, by + 6, '#E879F9', 2, 4);
  }

  // 3. Shared Classic 13x11 Round Chicken Body (Feet + Tail + Body + Wing)
  px(bx + 3, by + 11, '#FB923C', 2, 2);
  px(bx + 8, by + 11, '#FB923C', 2, 2);

  const tailY = by + (attackFrame ? 3 : 4);
  px(bx - 2, tailY, OUTLINE, 3, 4);
  px(bx - 1, tailY + 1, def.accentColor, 2, 2);
  px(bx - 1, tailY + 1, def.featherColor, 1, 1);

  px(bx + 3, by, OUTLINE, 7, 11);
  px(bx + 1, by + 1, OUTLINE, 11, 9);
  px(bx, by + 3, OUTLINE, 13, 5);

  px(bx + 3, by + 1, def.featherColor, 7, 9);
  px(bx + 2, by + 2, def.featherColor, 9, 7);
  px(bx + 1, by + 3, def.featherColor, 11, 5);
  px(bx + 4, by + 1, '#FFFFFF', 4, 1);
  px(bx + 2, by + 7, def.bellyColor, 9, 2);
  px(bx + 3, by + 9, def.bellyColor, 7, 1);

  px(bx + 1, wingY, OUTLINE, 5, 4);
  px(bx + 2, wingY + 1, def.bellyColor, 3, 2);
  px(bx + 2, wingY + 1, '#FFFFFF', 2, 1);

  // 4. Clean Unique Hat/Crest + Simple Front Prop per Unit
  switch (typeId) {
    case 'bantam':
      px(bx + 5, by - 2, '#EF4444', 3, 2);
      px(bx + 2, by + 1, '#DC2626', 9, 2);
      px(bx + 5, wingY + 1, '#EF4444', 2, 2);
      break;
    case 'pecker':
      px(bx + 4, by - 2, '#EF4444', 4, 2);
      px(bx + 13, by + 7, '#FACC15', 2, 2);
      break;
    case 'sling_chick':
      px(bx + 2, by - 2, '#16A34A', 7, 2);
      px(bx, by - 1, '#15803D', 3, 1);
      px(bx + 13, by + 5, '#92400E', 2, 4);
      break;
    case 'honey':
      px(bx + 1, by, '#FACC15', 11, 1);
      px(bx + 4, by - 2, '#FDE047', 5, 2);
      px(bx + 13, by + 6, '#F59E0B', 3, 3);
      break;
    case 'boomerang':
      px(bx + 1, by, '#78350F', 11, 1);
      px(bx + 3, by - 2, '#92400E', 7, 2);
      px(bx + 14, by + 3, '#FBBF24', 2, 4);
      px(bx + 15, by + 6, '#FBBF24', 2, 2);
      break;
    case 'chilly':
      px(bx + 3, by - 2, '#38BDF8', 7, 2);
      px(bx + 5, by - 4, '#FFFFFF', 3, 2);
      px(bx + 2, by + 8, '#0284C7', 8, 2);
      break;
    case 'alchemist':
      px(bx + 3, by, '#10B981', 7, 2);
      px(bx + 4, by, '#A7F3D0', 2, 1);
      px(bx + 13, by + 6, '#10B981', 3, 4);
      break;
    case 'ranger':
      px(bx + 2, by - 2, '#15803D', 8, 3);
      px(bx + 12, by + 7, '#334155', 6, 2);
      break;
    case 'cactus_hen':
      px(bx + 5, by - 3, '#16A34A', 3, 3);
      px(bx + 5, by - 5, '#EC4899', 3, 2);
      break;
    case 'lobber':
      px(bx + 2, by - 2, '#4D7C0F', 9, 3);
      px(bx + 13, by + 6, OUTLINE, 4, 4);
      px(bx + 14, by + 7, '#FFFBEB', 2, 2);
      break;
    case 'wizard':
      px(bx + 1, by, '#581C87', 11, 1);
      px(bx + 3, by - 3, '#7E22CE', 7, 3);
      px(bx + 5, by - 5, '#9333EA', 3, 2);
      px(bx + 14, by + 4, '#FEF08A', 2, 5);
      break;
    case 'roost_beacon':
      px(bx + 3, by - 2, '#D97706', 7, 2);
      px(bx + 5, by - 5, '#38BDF8', 3, 3);
      break;
    case 'ninja':
      px(bx + 2, by + 1, '#1E293B', 9, 2);
      px(bx + 6, by + 1, '#E2E8F0', 2, 1);
      px(bx + 14, by + 6, '#E2E8F0', 3, 3);
      break;
    case 'pirate':
      px(bx + 2, by - 3, '#0F172A', 9, 4);
      px(bx + 2, by - 3, '#FACC15', 9, 1);
      px(bx + 13, by + 6, '#334155', 5, 3);
      break;
    case 'bard':
      px(bx, by, '#E11D48', 13, 1);
      px(bx + 4, by - 2, '#FACC15', 5, 2);
      px(bx + 13, by + 6, '#D97706', 4, 3);
      break;
    case 'brew_hen':
      px(bx + 3, by - 2, '#78350F', 7, 2);
      px(bx + 13, by + 6, '#F59E0B', 3, 4);
      px(bx + 14, by + 4, '#FFFFFF', 1, 1);
      break;
    case 'phoenix':
      px(bx + 5, by - 4, '#FACC15', 3, 4);
      px(bx + 6, by - 5, '#F97316', 1, 2);
      px(bx + 2, wingY + 1, '#F97316', 3, 2);
      break;
    case 'mecha':
      px(bx + 3, by + 1, '#0891B2', 7, 2);
      px(bx + 5, by + 1, '#67E8F9', 4, 1);
      px(bx + 13, by + 6, '#22D3EE', 4, 2);
      break;
    case 'iron_spurs':
      px(bx + 2, by + 1, '#DC2626', 9, 2);
      px(bx + 5, by - 2, '#FACC15', 3, 2);
      px(bx + 13, by + 6, '#DC2626', 4, 4);
      px(bx + 14, by + 6, '#FACC15', 2, 2);
      break;
    case 'ramen_chef':
      px(bx + 2, by, '#FFFFFF', 9, 2);
      px(bx + 5, by, '#EF4444', 3, 2);
      px(bx + 13, by + 6, '#DC2626', 4, 3);
      px(bx + 13, by + 5, '#FDE047', 4, 1);
      break;
    case 'bastion_shield':
      px(bx + 3, by - 2, '#94A3B8', 7, 2);
      px(bx + 13, by + 4, '#CBD5E1', 4, 6);
      px(bx + 14, by + 5, '#2563EB', 2, 4);
      break;
    case 'tesla':
      px(bx + 3, by - 4, '#38BDF8', 2, 4);
      px(bx + 8, by - 4, '#38BDF8', 2, 4);
      px(bx + 5, by - 4, '#FEF08A', 3, 1);
      break;
    case 'cowboy_desperado':
      px(bx, by, '#78350F', 13, 1);
      px(bx + 3, by - 2, '#92400E', 7, 2);
      px(bx + 3, by + 8, '#DC2626', 7, 2);
      px(bx + 13, by + 6, '#94A3B8', 4, 2);
      break;
    case 'surge_oracle':
      px(bx + 3, by - 4, '#22D3EE', 2, 4);
      px(bx + 8, by - 4, '#22D3EE', 2, 4);
      px(bx + 14, by + 3, '#06B6D4', 2, 7);
      break;
    case 'viking_jarl':
      px(bx + 2, by - 2, '#64748B', 9, 2);
      px(bx + 1, by - 4, '#FEF3C7', 2, 2);
      px(bx + 10, by - 4, '#FEF3C7', 2, 2);
      px(bx + 14, by + 4, '#38BDF8', 3, 4);
      break;
    case 'chrono':
      px(bx + 2, by, '#78350F', 9, 1);
      px(bx + 4, by - 3, '#92400E', 5, 3);
      px(bx + 14, by + 5, '#2DD4BF', 3, 4);
      break;
    case 'overclock_engie':
      px(bx + 2, by - 2, '#FACC15', 9, 3);
      px(bx + 14, by + 4, '#CBD5E1', 2, 6);
      break;
    case 'cyber_sniper':
      px(bx + 3, by + 1, '#064E3B', 7, 2);
      px(bx + 5, by + 1, '#4ADE80', 4, 1);
      px(bx + 12, by + 7, '#10B981', 6, 2);
      break;
    case 'plague_doctor':
      px(bx + 1, by, '#0F172A', 11, 1);
      px(bx + 3, by - 3, '#1E293B', 7, 3);
      px(bx + 13, by + 6, '#10B981', 3, 4);
      break;
    case 'aegis_mech':
      px(bx + 3, by - 1, '#2563EB', 7, 2);
      px(bx + 2, by - 3, '#FACC15', 3, 2);
      px(bx + 8, by - 3, '#FACC15', 3, 2);
      px(bx + 13, by + 6, '#FB7185', 4, 2);
      break;
    case 'pharaoh_ra':
      px(bx + 2, by - 2, '#2563EB', 9, 3);
      px(bx + 2, by - 1, '#FACC15', 9, 1);
      px(bx + 14, by + 3, '#FACC15', 3, 6);
      break;
    case 'samurai_shogun':
      px(bx + 2, by - 1, '#DC2626', 9, 2);
      px(bx + 5, by - 4, '#FACC15', 3, 3);
      px(bx + 13, by + 6, '#E2E8F0', 5, 2);
      break;
    case 'storm_dj':
      px(bx + 2, by - 2, '#22D3EE', 9, 2);
      px(bx + 1, by, '#EC4899', 2, 3);
      px(bx + 14, by + 4, '#38BDF8', 3, 3);
      break;
    case 'stand_hen':
      px(bx + 2, by - 2, '#1E1B4B', 9, 3);
      px(bx + 2, by - 2, '#FACC15', 9, 1);
      px(bx + 14, by + 3, '#C084FC', 2, 2);
      break;
    case 'paladin_crusader':
      px(bx + 3, by - 2, '#CBD5E1', 7, 2);
      px(bx + 5, by - 3, '#FACC15', 3, 3);
      px(bx + 14, by + 3, '#FACC15', 3, 6);
      break;
    case 'necro_lich':
      px(bx + 3, by - 3, '#F8FAFC', 7, 3);
      px(bx + 5, by - 2, '#10B981', 3, 1);
      px(bx + 14, by + 4, '#6EE7B7', 3, 4);
      break;
    case 'oni_warlord':
      px(bx + 3, by - 4, '#FACC15', 2, 4);
      px(bx + 8, by - 4, '#FACC15', 2, 4);
      px(bx + 14, by + 3, '#475569', 3, 7);
      break;
    case 'valkyrie':
      px(bx + 3, by - 1, '#F59E0B', 7, 2);
      px(bx + 2, by - 3, '#FFFFFF', 2, 2);
      px(bx + 9, by - 3, '#FFFFFF', 2, 2);
      px(bx + 14, by + 2, '#7DD3FC', 2, 8);
      break;
    case 'idol_diva':
      px(bx + 2, by - 2, '#EC4899', 3, 2);
      px(bx + 8, by - 2, '#EC4899', 3, 2);
      px(bx + 5, by - 3, '#FACC15', 3, 2);
      px(bx + 13, by + 5, '#F472B6', 3, 4);
      break;
    case 'tengu_shadow':
      px(bx + 3, by - 3, '#EF4444', 7, 3);
      px(bx + 13, by + 6, '#DC2626', 5, 2);
      break;
    case 'astral_astrologer':
      px(bx + 3, by - 4, '#4338CA', 7, 4);
      px(bx + 5, by - 3, '#FDE047', 2, 2);
      px(bx + 14, by + 4, '#FDE047', 3, 3);
      break;
    case 'star_dread':
      px(bx + 2, by - 2, '#1E293B', 9, 3);
      px(bx + 2, by, '#FACC15', 9, 1);
      px(bx + 13, by + 3, '#38BDF8', 4, 2);
      break;
    case 'leviathan_kraken':
      px(bx + 3, by - 3, '#0F766E', 7, 3);
      px(bx + 5, by - 5, '#22D3EE', 3, 2);
      px(bx + 14, by + 2, '#22D3EE', 3, 8);
      break;
    case 'abyss_wyrm':
      px(bx + 2, by - 4, '#22D3EE', 2, 4);
      px(bx + 9, by - 4, '#22D3EE', 2, 4);
      px(bx + 14, by + 5, '#22D3EE', 3, 3);
      break;
    case 'quasar':
      px(bx + 3, by - 4, '#F472B6', 7, 1);
      px(bx + 4, by - 5, '#22D3EE', 5, 1);
      px(bx + 14, by + 4, '#F472B6', 3, 3);
      break;
    case 'archangel_seraph':
      px(bx + 3, by - 4, '#FEF08A', 7, 2);
      px(bx + 14, by + 2, '#FACC15', 2, 8);
      break;
    case 'chronos_empress':
      px(bx + 3, by - 3, '#FEF08A', 7, 3);
      px(bx + 5, by - 2, '#38BDF8', 3, 1);
      px(bx + 14, by + 2, '#CA8A04', 2, 8);
      break;
    case 'omega_god':
      px(bx + 3, by - 4, '#FFFFFF', 7, 2);
      px(bx + 14, by + 4, '#FACC15', 3, 4);
      break;
    case 'mech_zilla':
      px(bx + 4, by - 4, '#22D3EE', 5, 4);
      px(bx + 14, by + 5, '#67E8F9', 3, 3);
      break;
    case 'gaia_creator':
      px(bx + 2, by - 3, '#16A34A', 2, 3);
      px(bx + 9, by - 3, '#16A34A', 2, 3);
      px(bx + 5, by - 3, '#F472B6', 3, 2);
      px(bx + 14, by + 5, '#4ADE80', 3, 3);
      break;
    case 'void_singularity':
      px(bx + 3, by - 3, '#EC4899', 7, 2);
      px(bx + 14, by + 4, '#A855F7', 4, 4);
      px(bx + 15, by + 5, '#090D16', 2, 2);
      break;
    case 'malevolent_chicken':
      px(bx + 2, by - 3, '#FB7185', 9, 3);
      px(bx + 5, by - 5, '#F43F5E', 3, 2);
      px(bx + 4, by + 2, OUTLINE, 4, 1);
      px(bx + 3, by + 8, '#991B1B', 7, 1);
      px(bx + 14, by + 3, '#E11D48', 2, 6);
      break;
    case 'limitless_chicken':
      px(bx + 2, by - 4, '#FFFFFF', 9, 4);
      px(bx + 5, by - 6, '#E0F2FE', 3, 2);
      px(bx + 2, by + 8, '#0F172A', 9, 2);
      px(bx + 14, by + 5, '#38BDF8', 3, 3);
      break;
    case 'golden_deity':
      px(bx + 3, by - 3, '#FACC15', 7, 3);
      px(bx + 5, by - 3, '#F43F5E', 3, 1);
      px(bx + 14, by + 3, '#FACC15', 2, 7);
      break;
    case 'solar_emperor':
      px(bx + 3, by - 4, '#EA580C', 7, 4);
      px(bx + 5, by - 5, '#FEF08A', 3, 3);
      px(bx + 14, by + 4, '#FDE047', 3, 3);
      break;
    case 'synth_chicken':
      px(bx + 3, by - 3, '#F472B6', 7, 2);
      px(bx + 6, by - 5, '#22D3EE', 2, 2);
      px(bx + 3, by + 2, '#EC4899', 3, 3);
      px(bx + 7, by + 2, '#22D3EE', 5, 1);
      px(bx + 14, by + 3, '#EC4899', 3, 6);
      px(bx + 15, by + 4, '#67E8F9', 1, 4);
      break;
    case 'eternity_weaver':
      px(bx + 3, by - 4, '#22D3EE', 2, 4);
      px(bx + 8, by - 4, '#E879F9', 2, 4);
      px(bx + 14, by + 3, '#A855F7', 2, 7);
      break;
    case 'complete_cluck':
      px(bx + 3, by - 3, '#FACC15', 7, 3);
      px(bx + 4, by - 4, '#2DD4BF', 2, 2);
      px(bx + 7, by - 4, '#E879F9', 2, 2);
      px(bx + 14, by + 2, '#2DD4BF', 2, 8);
      px(bx + 15, by + 3, '#FFFFFF', 1, 6);
      break;
  }

  // 5. Shared Crisp Chicken Face (Eye / Blindfold + Blush + Beak)
  if (typeId === 'limitless_chicken') {
    px(bx + 2, by + 3, '#1E293B', 10, 2);
    if (attackFrame) {
      px(bx + 9, by + 4, '#38BDF8', 2, 1);
    }
  } else {
    px(bx + 9, by + 3, OUTLINE, 2, 3);
    px(bx + 9, by + 3, '#FFFFFF', 1, 1);
    px(bx + 10, by + 5, '#64748B', 1, 1);
    if (typeId === 'malevolent_chicken') {
      px(bx + 9, by + 7, '#EF4444', 2, 1);
    }
  }

  px(bx + 7, by + 6, '#FB7185', 2, 1);
  px(bx + 7, by + 6, '#FDA4AF', 1, 1);

  px(bx + 12, by + 4, OUTLINE, 3, 2);
  px(bx + 12, by + 4, '#FDE047', 2, 1);
  px(bx + 12, by + 5, '#F97316', 2, 1);
  if (attackFrame) {
    px(bx + 12, by + 6, '#FB7185', 2, 1);
  }

  return c;
}

// ==================== 3. UNIFIED ENEMY PIXEL SPRITES (10 BUGS + 9 FOXES) ====================
export interface EnemySpriteSet {
  frames: [HTMLCanvasElement, HTMLCanvasElement];
  flashFrames: [HTMLCanvasElement, HTMLCanvasElement];
  portraitUrl: string;
}

function buildBugSprite(typeId: EnemyTypeId, frameIdx: 0 | 1): HTMLCanvasElement {
  const legShift = frameIdx === 0 ? 0 : 1;

  // Flying Bugs share a clean compact winged-bug model with unique body colors!
  if (typeId === 'hornet' || typeId === 'camo_moth' || typeId === 'firefly_wisp') {
    const wingRow = frameIdx === 0 ? '..OOWW..WWOO..' : '...OOWWWWOO...';
    const body =
      typeId === 'hornet' ? '#FACC15' : typeId === 'camo_moth' ? '#6366F1' : '#F97316';
    const stripe =
      typeId === 'hornet' ? '#1C1917' : typeId === 'camo_moth' ? '#A5B4FC' : '#FEF08A';
    const wing = typeId === 'camo_moth' ? '#C7D2FE' : '#E0F2FE';
    return compileGridSprite(
      [
        wingRow,
        '....OOWWOO....',
        '..OOOOOOOOOO..',
        '.O112211221EO.',
        '.O1122112211O.',
        '..OOOOOOOOOO..',
      ],
      { O: OUTLINE, '1': body, '2': stripe, W: wing, E: '#FFFFFF' }
    );
  }

  // Ground Bugs share a clean rounded carapace + walking legs model with unique color & accent!
  const spec: Record<string, { b: string; s: string; top?: string }> = {
    ant: { b: '#EF4444', s: '#991B1B' },
    aphid: { b: '#3B82F6', s: '#1D4ED8' },
    ladybug: { b: '#F43F5E', s: '#181425' },
    beetle: { b: '#64748B', s: '#CBD5E1', top: '.........OO...' },
    mantis: { b: '#10B981', s: '#6EE7B7', top: '..........OO..' },
    scorpion: { b: '#7E22CE', s: '#C084FC', top: '..OO..........' },
    void_scarab: { b: '#0891B2', s: '#FACC15' },
  };
  const cfg = spec[typeId] ?? spec.ant;
  const topRow = cfg.top ?? (legShift ? '..O..O..O.....' : '.O..O..O......');

  return compileGridSprite(
    [
      topRow,
      '..OOOOOOOOOO..',
      '.O112111211HO.',
      '.O111221111EO.',
      '.O1121112111O.',
      '..OOOOOOOOOO..',
      legShift ? '.O..O..O..O...' : '..O..O..O..O..',
    ],
    { O: OUTLINE, '1': cfg.b, '2': cfg.s, H: '#F8FAFC', E: '#FFFFFF' }
  );
}

function buildFoxBossSprite(typeId: EnemyTypeId, frameIdx: 0 | 1): HTMLCanvasElement {
  const step = frameIdx === 0 ? 0 : 1;

  // All 9 Fox Bosses share the same clean 28x12 Fox silhouette with unique colors & head/wing accents!
  const pal: Record<string, string> = {
    O: OUTLINE,
    F: '#EA580C',
    L: '#FB923C',
    W: '#FFF7ED',
    E: '#FEF08A',
    C: '#FACC15',
    M: '#FB923C',
  };

  if (typeId === 'fox_timber') {
    pal.F = '#7C2D12';
    pal.L = '#9A3412';
    pal.W = '#CBD5E1';
    pal.M = '#94A3B8';
  } else if (typeId === 'fox_phantom') {
    pal.F = '#0F172A';
    pal.L = '#0284C7';
    pal.W = '#67E8F9';
    pal.E = '#F43F5E';
    pal.C = '#22D3EE';
    pal.M = '#0284C7';
  } else if (typeId === 'fox_kitsune') {
    pal.F = '#7E22CE';
    pal.L = '#A855F7';
    pal.W = '#F5D0FE';
    pal.E = '#38BDF8';
    pal.M = '#C084FC';
  } else if (typeId === 'fox_frost') {
    pal.F = '#0284C7';
    pal.L = '#38BDF8';
    pal.W = '#FFFFFF';
    pal.C = '#BAE6FD';
    pal.M = '#E0F2FE';
  } else if (typeId === 'fox_alpha') {
    pal.F = '#B91C1C';
    pal.L = '#EF4444';
    pal.W = '#FEF08A';
    pal.E = '#38BDF8';
    pal.M = '#94A3B8';
  } else if (typeId === 'fox_mecha') {
    pal.F = '#334155';
    pal.L = '#64748B';
    pal.W = '#22D3EE';
    pal.E = '#10B981';
    pal.C = '#F43F5E';
    pal.M = '#10B981';
  } else if (typeId === 'fox_phoenix') {
    pal.F = '#EA580C';
    pal.L = '#F97316';
    pal.W = '#FEF9C3';
    pal.E = '#38BDF8';
    pal.C = '#FACC15';
    pal.M = '#FACC15';
  } else if (typeId === 'fox_cosmic') {
    pal.F = '#4C1D95';
    pal.L = '#7E22CE';
    pal.W = '#22D3EE';
    pal.E = '#FEF08A';
    pal.C = '#22D3EE';
    pal.M = '#A855F7';
  }

  const hasCrown =
    typeId === 'fox_alpha' ||
    typeId === 'fox_frost' ||
    typeId === 'fox_mecha' ||
    typeId === 'fox_cosmic';
  const topRow =
    typeId === 'fox_phoenix'
      ? '..........OCCCCO..OO...OO...'
      : hasCrown
      ? '.................OC.OC.OCO..'
      : '..................OO...OO...';
  const earRow =
    typeId === 'fox_phoenix'
      ? '.........OCCFFCCOOFFO.OFFO..'
      : hasCrown
      ? '.................OCCCCCCCO..'
      : '.................OFFO.OFFO..';

  const legRow1 = step
    ? '.......OO..OO......OO..OO...'
    : '........OO..OO....OO..OO....';
  const legRow2 = step
    ? '.......OFO.OFO.....OFO.OFO..'
    : '........OFO.OFO...OFO.OFO...';

  return compileGridSprite(
    [
      topRow,
      earRow,
      '.OOOO...........OFFFLLLFFFO.',
      'OWWWFOO........OFFLLLLLLLFFO',
      'OWWWWFFOO.....OFFLLLLFEWLLFO',
      '.OWWWWFFFOOOOOFFFMMMMFFWWFFO',
      '..OFFFFFFFFFFFMMMMMMMFFFFWWO',
      '...OOFFFFFFFFMMMMMMMMFFFFOO.',
      '.....OOOOOFFFFWWWWWWFFFOO...',
      '..........OOOOOOOOOOOOO.....',
      legRow1,
      legRow2,
    ],
    pal
  );
}

// ==================== 4. HENHOUSE CLICKER PIXEL SCENE (40x22, ULTRA-CUTE MAMA BORB!) ====================
function buildHenhouseScene(pecking: boolean): HTMLCanvasElement {
  const c = makeCanvas(40, 22);
  const ctx = c.getContext('2d')!;
  const px = (x: number, y: number, col: string, w = 1, h = 1) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };

  // Cozy woven straw nest cushion under Mama Hen
  px(2, 16, OUTLINE, 20, 4);
  px(3, 17, '#D97706', 18, 2);
  px(5, 16, '#FACC15', 14, 1);

  // Ultra-plump Round Mama Borb (leans right & squishes happily when pecking!)
  const hx = pecking ? 7 : 4;
  const hy = pecking ? 6 : 5;

  // Fluffy tail poof
  px(hx - 2, hy + 5, OUTLINE, 3, 4);
  px(hx - 1, hy + 6, '#FDE68A', 2, 2);

  // Rounded marshmallow borb body
  px(hx + 3, hy + 1, OUTLINE, 8, 11);
  px(hx + 1, hy + 2, OUTLINE, 12, 9);
  px(hx, hy + 4, OUTLINE, 14, 6);
  px(hx + 3, hy + 2, '#FFFBEB', 8, 9);
  px(hx + 2, hy + 3, '#FFFBEB', 10, 7);
  px(hx + 1, hy + 4, '#FFFBEB', 12, 5);
  px(hx + 4, hy + 2, '#FFFFFF', 5, 1); // glossy crown highlight
  px(hx + 2, hy + 8, '#FDE68A', 10, 2);

  // Cute stubby wing
  px(hx + 3, hy + (pecking ? 5 : 6), OUTLINE, 5, 4);
  px(hx + 4, hy + (pecking ? 6 : 7), '#FEF3C7', 3, 2);

  // Bouncy ruby heart-comb on head
  px(hx + 4, hy - 1, '#EF4444', 2, 2);
  px(hx + 7, hy - 1, '#EF4444', 2, 2);
  px(hx + 5, hy, '#FB7185', 3, 2);

  // Kawaii Eye (sparkly 2x3 idle, happy ^_^ squint + floating pink heart when pecking!)
  if (pecking) {
    px(hx + 9, hy + 5, OUTLINE, 3, 1);
    px(hx + 9, hy + 6, OUTLINE, 1, 1);
    px(hx + 11, hy + 6, OUTLINE, 1, 1);
    // Tiny pink pixel heart above Mama Hen!
    px(hx + 1, hy - 3, '#FB7185', 1, 2);
    px(hx + 3, hy - 3, '#FB7185', 1, 2);
    px(hx + 2, hy - 2, '#FB7185', 1, 2);
  } else {
    px(hx + 9, hy + 4, OUTLINE, 2, 3);
    px(hx + 9, hy + 4, '#FFFFFF', 1, 1);
  }

  // Rosy strawberry cheek blush + cute chirp beak!
  px(hx + 7, hy + 7, '#FB7185', 2, 1);
  px(hx + 13, hy + 5, OUTLINE, 3, 2);
  px(hx + 13, hy + 5, '#FDE047', 2, 1);
  px(hx + 13, hy + 6, '#F97316', 2, 1);

  // Giant Golden Pixel Corn Cob on right!
  const cx = pecking ? 25 : 26;
  px(cx, 5, OUTLINE, 9, 13);
  px(cx + 1, 6, '#FACC15', 7, 10);
  px(cx + 2, 7, '#FEF08A', 2, 7);
  px(cx + 5, 8, '#CA8A04', 2, 7);
  // Green husk leaves at bottom
  px(cx - 1, 13, '#15803D', 3, 5);
  px(cx + 7, 13, '#15803D', 3, 5);
  px(cx + 1, 15, '#22C55E', 7, 3);

  // Peck impact pixel sparks!
  if (pecking) {
    px(22, 6, '#FEF08A', 2, 2);
    px(23, 13, '#FACC15', 2, 2);
  }
  return c;
}

// ==================== 4.5. GEM EGG CUTSCENE PIXEL SPRITES (4 STAGES: WHOLE -> CRACK 1 -> CRACK 2 -> BURST!) ====================
function buildGemEggStageSprite(stage: 0 | 1 | 2 | 3): HTMLCanvasElement {
  const c = makeCanvas(36, 40);
  const ctx = c.getContext('2d')!;
  const px = (x: number, y: number, col: string, w = 1, h = 1) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };

  // Ambient sparkles around the Gem Egg
  px(5, 8, '#22D3EE', 2, 2);
  px(29, 7, '#FACC15', 2, 2);
  px(4, 28, '#F472B6', 2, 2);
  px(30, 26, '#4ADE80', 2, 2);

  if (stage === 3) {
    // Stage 3: SHATTERED SHELL BURST! Top & bottom crystal shell halves blown apart + radiant starburst!
    // Blinding central light core
    px(11, 12, '#FEF9C3', 14, 14);
    px(8, 15, '#FACC15', 20, 8);
    px(14, 9, '#38BDF8', 8, 20);
    px(13, 14, '#FFFFFF', 10, 10);

    // Top shattered shell cap flying up-left/right
    px(11, 2, OUTLINE, 14, 8);
    px(12, 3, '#EC4899', 6, 6);
    px(18, 3, '#A855F7', 6, 6);
    px(14, 4, '#FFFFFF', 3, 2);
    px(13, 8, '#FACC15', 10, 2);

    // Bottom shattered shell bowl with jagged rim
    px(9, 28, OUTLINE, 18, 9);
    px(10, 29, '#7E22CE', 16, 7);
    px(11, 29, '#22D3EE', 5, 4);
    px(20, 30, '#EC4899', 5, 4);
    px(12, 34, '#FACC15', 12, 2);

    // Flying crystal shards
    px(3, 14, OUTLINE, 4, 4);
    px(4, 15, '#22D3EE', 2, 2);
    px(29, 13, OUTLINE, 4, 4);
    px(30, 14, '#EC4899', 2, 2);
    px(5, 22, '#FACC15', 3, 2);
    px(28, 21, '#A855F7', 3, 2);
    return c;
  }

  // Pedestal shadow
  px(10, 36, 'rgba(15,23,42,0.55)', 16, 3);

  // Intact / Cracking Faceted Crystal Gem Egg Silhouette (ovoid 22x30 centered at x=7..28, y=5..34)
  px(14, 5, OUTLINE, 8, 31);
  px(11, 7, OUTLINE, 14, 27);
  px(9, 10, OUTLINE, 18, 22);
  px(8, 14, OUTLINE, 20, 15);

  // Faceted Crystal Shell Base Colors (Magenta -> Amethyst -> Cyan facets)
  px(14, 6, '#EC4899', 8, 29);
  px(12, 8, '#D946EF', 12, 25);
  px(10, 11, '#A855F7', 16, 20);
  px(9, 15, '#7E22CE', 18, 13);

  // Upper-left specular crystal shine
  px(12, 9, '#F9A8D4', 5, 7);
  px(13, 10, '#FFFFFF', 3, 4);

  // Ornate Golden Filigree Belt & Embedded Gems!
  px(9, 19, '#CA8A04', 18, 4);
  px(10, 20, '#FACC15', 16, 2);
  // Center Diamond Gem
  px(16, 17, OUTLINE, 4, 8);
  px(17, 18, '#22D3EE', 2, 6);
  px(17, 19, '#FFFFFF', 1, 2);
  // Side Emerald & Ruby Studs
  px(11, 19, '#4ADE80', 2, 3);
  px(23, 19, '#F43F5E', 2, 3);

  if (stage >= 1) {
    // Stage 1+: Jagged Hairline Cracks spiderwebbing across shell!
    px(15, 11, OUTLINE, 2, 3);
    px(17, 13, OUTLINE, 2, 3);
    px(14, 15, OUTLINE, 3, 2);
    px(19, 23, OUTLINE, 2, 4);
    px(16, 26, OUTLINE, 3, 3);
    px(15, 12, '#FEF08A', 1, 2);
    px(17, 14, '#FEF08A', 1, 2);
    px(19, 24, '#22D3EE', 1, 3);
  }

  if (stage >= 2) {
    // Stage 2: Deep Blazing Energy Fissures + Escaping Light Rays!
    px(13, 11, '#FFFFFF', 2, 4);
    px(15, 14, '#FEF08A', 4, 3);
    px(18, 16, '#22D3EE', 4, 3);
    px(12, 23, '#FEF08A', 4, 3);
    px(16, 25, '#FFFFFF', 4, 4);
    // Light rays shooting outward from cracks!
    px(4, 12, '#FEF08A', 5, 2);
    px(27, 15, '#22D3EE', 6, 2);
    px(5, 24, '#F472B6', 5, 2);
    px(26, 25, '#FEF08A', 6, 2);
  }

  return c;
}

// ==================== 4.8. MALEVOLENT SHRINE PIXEL SPRITE (32x30) ====================
function buildMalevolentShrineSprite(): HTMLCanvasElement {
  const c = makeCanvas(32, 30);
  const ctx = c.getContext('2d')!;
  const px = (x: number, y: number, col: string, w = 1, h = 1) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };

  // Top spire
  px(14, 1, OUTLINE, 4, 3);
  px(15, 1, '#FACC15', 2, 2);

  // Clean curved slate & crimson roof
  px(2, 4, OUTLINE, 28, 6);
  px(1, 3, OUTLINE, 3, 3);
  px(28, 3, OUTLINE, 3, 3);
  px(2, 3, '#E11D48', 2, 2);
  px(28, 3, '#E11D48', 2, 2);
  px(3, 5, '#1E293B', 26, 3);
  px(5, 5, '#334155', 22, 1);
  px(4, 8, '#DC2626', 24, 2);
  px(14, 6, '#FACC15', 4, 2);

  // Torii columns & dark sanctum core
  px(5, 10, OUTLINE, 22, 14);
  px(6, 10, '#991B1B', 4, 14);
  px(7, 10, '#E11D48', 2, 14);
  px(22, 10, '#991B1B', 4, 14);
  px(23, 10, '#E11D48', 2, 14);
  px(10, 10, '#090D16', 12, 14);
  // Glowing crimson slash mark inside doorway
  px(13, 14, '#E11D48', 6, 6);
  px(15, 13, '#FFFFFF', 2, 8);
  px(12, 16, '#FFFFFF', 8, 2);

  // Clean stone plinth base
  px(3, 24, OUTLINE, 26, 5);
  px(4, 25, '#334155', 24, 3);
  px(6, 25, '#64748B', 20, 1);
  px(12, 24, '#DC2626', 8, 4);

  return c;
}

// ==================== 5. SINGLETON PIXEL ATLAS ====================
export class PixelSpriteAtlas {
  private iconUrls = new Map<PixelIconId, string>();
  private chickenSprites = new Map<ChickenTypeId, ChickenSpritePair>();
  private enemySprites = new Map<EnemyTypeId, EnemySpriteSet>();
  public standSprites: StandSpriteSet | null = null;
  public malevolentShrineSprite: HTMLCanvasElement | null = null;
  public henhouseIdleUrl = '';
  public henhousePeckUrl = '';
  public gemEggStageUrls: [string, string, string, string] = ['', '', '', ''];

  constructor() {
    if (typeof document === 'undefined') return;

    // Bake UI Icons at 2x crisp pixel scale (28x24)
    for (const id of Object.keys(UI_ICON_GRIDS) as PixelIconId[]) {
      const spec = UI_ICON_GRIDS[id];
      const canvas = compileGridSprite(spec.rows, spec.pal, 2);
      this.iconUrls.set(id, canvas.toDataURL());
    }

    // Bake Astral Stand Spirit sprites (Star Feather & Golden Requiem!)
    this.standSprites = {
      normalIdle: drawStandSpiritPixelArt(false, false),
      normalPunch: drawStandSpiritPixelArt(false, true),
      requiemIdle: drawStandSpiritPixelArt(true, false),
      requiemPunch: drawStandSpiritPixelArt(true, true),
    };
    this.malevolentShrineSprite = buildMalevolentShrineSprite();

    // Bake unified 26x26 Chicken Unit sprites + crisp 2x square portraits!
    for (const id of Object.keys(CHICKEN_DEFS) as ChickenTypeId[]) {
      const idle = drawChickenUnitPixelArt(id, false);
      const attack = drawChickenUnitPixelArt(id, true);
      const pDim = Math.max(idle.width, idle.height) * 2;
      const portraitCanvas = makeCanvas(pDim, pDim);
      const pCtx = portraitCanvas.getContext('2d')!;
      if (id === 'stand_hen' && this.standSprites) {
        pCtx.save();
        pCtx.globalAlpha = 0.85;
        pCtx.drawImage(this.standSprites.normalIdle, 0, 0, 36, 36);
        pCtx.restore();
        pCtx.drawImage(idle, 8, 6, 44, 44);
      } else {
        pCtx.drawImage(
          idle,
          Math.floor((pDim - idle.width * 2) / 2),
          Math.floor((pDim - idle.height * 2) / 2),
          idle.width * 2,
          idle.height * 2
        );
      }

      const lockedCanvas = makeFlashSprite(portraitCanvas, '#0F172A');
      this.chickenSprites.set(id, {
        idle,
        attack,
        portraitUrl: portraitCanvas.toDataURL(),
        lockedPortraitUrl: lockedCanvas.toDataURL(),
      });
    }

    // Bake all 19 Enemy sprites (10 Bugs + 9 Giant Foxes) + hit-flash silhouettes + 2x portraits
    const bugIds: EnemyTypeId[] = [
      'ant',
      'aphid',
      'ladybug',
      'hornet',
      'camo_moth',
      'beetle',
      'mantis',
      'firefly_wisp',
      'scorpion',
      'void_scarab',
    ];
    for (const id of bugIds) {
      const f0 = buildBugSprite(id, 0);
      const f1 = buildBugSprite(id, 1);
      const pCan = makeCanvas(f0.width * 2, f0.height * 2);
      pCan.getContext('2d')!.drawImage(f0, 0, 0, f0.width * 2, f0.height * 2);
      this.enemySprites.set(id, {
        frames: [f0, f1],
        flashFrames: [makeFlashSprite(f0), makeFlashSprite(f1)],
        portraitUrl: pCan.toDataURL(),
      });
    }

    const foxIds: EnemyTypeId[] = [
      'fox_scout',
      'fox_timber',
      'fox_phantom',
      'fox_kitsune',
      'fox_frost',
      'fox_alpha',
      'fox_mecha',
      'fox_phoenix',
      'fox_cosmic',
    ];
    for (const id of foxIds) {
      const f0 = buildFoxBossSprite(id, 0);
      const f1 = buildFoxBossSprite(id, 1);
      const pCan = makeCanvas(f0.width * 2, f0.height * 2);
      pCan.getContext('2d')!.drawImage(f0, 0, 0, f0.width * 2, f0.height * 2);
      this.enemySprites.set(id, {
        frames: [f0, f1],
        flashFrames: [makeFlashSprite(f0), makeFlashSprite(f1)],
        portraitUrl: pCan.toDataURL(),
      });
    }

    // Bake Henhouse Clicker centerpiece frames (upscaled 3x -> 120x66 crisp PNGs)
    const idleRaw = buildHenhouseScene(false);
    const peckRaw = buildHenhouseScene(true);
    const idleUp = makeCanvas(120, 66);
    idleUp.getContext('2d')!.drawImage(idleRaw, 0, 0, 120, 66);
    const peckUp = makeCanvas(120, 66);
    peckUp.getContext('2d')!.drawImage(peckRaw, 0, 0, 120, 66);
    this.henhouseIdleUrl = idleUp.toDataURL();
    this.henhousePeckUrl = peckUp.toDataURL();

    // Bake 4 Gem Egg Cutscene Stage Sprites (upscaled 3x -> 108x120 crisp PNGs)
    const stages: [string, string, string, string] = ['', '', '', ''];
    for (const s of [0, 1, 2, 3] as const) {
      const raw = buildGemEggStageSprite(s);
      const up = makeCanvas(raw.width * 3, raw.height * 3);
      up.getContext('2d')!.drawImage(raw, 0, 0, up.width, up.height);
      stages[s] = up.toDataURL();
    }
    this.gemEggStageUrls = stages;
  }

  public getIconUrl(id: PixelIconId): string {
    return this.iconUrls.get(id) ?? '';
  }

  public getChickenSprite(id: ChickenTypeId): ChickenSpritePair | undefined {
    return this.chickenSprites.get(id);
  }

  public getEnemySprite(id: EnemyTypeId): EnemySpriteSet | undefined {
    return this.enemySprites.get(id);
  }
}

export const PIXEL_ATLAS = new PixelSpriteAtlas();
