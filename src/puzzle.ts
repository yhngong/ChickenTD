import { PIXEL_ATLAS } from './sprites';

// Logical 16-bit scene grid (rendered onto a 4x high-DPI backing buffer for razor-sharp text & pixel art!)
export const PUZZLE_CANVAS_W = 260;
export const PUZZLE_CANVAS_H = 170;
export const PUZZLE_RENDER_SCALE = 4;
export const PUZZLE_KEYPAD_CODE = 'COMPLETE';
export const PUZZLE_REDEMPTION_CODE = 'REDEMPTION';
export const PUZZLE_ROAR_CODE = 'ROAR';
export const PUZZLE_SYNTH_CODE = 'SYNTH';
export const PUZZLE_FAIRY_CODE = 'FAIRY';

const BEACH_W = 420;
const BEACH_H = 240;

const OUTLINE = '#181425';

// Battle Box Geometry (Dodge Box vs Wide Menu/Mash Box)
const DODGE_BOX_X = 74;
const DODGE_BOX_Y = 24;
const DODGE_BOX_W = 106;
const DODGE_BOX_H = 94;

const MENU_BOX_X = 12;
const MENU_BOX_Y = 94;
const MENU_BOX_W = 236;
const MENU_BOX_H = 43;

const MASH_DURATION_SEC = 2.4;

export type PuzzleRoomId =
  | 'beach'
  | 'cave'
  | 'boss'
  | 'trex_boss'
  | 'spider_boss'
  | 'fairy_boss';
export type BossFightKind = 'seraphim' | 'trex' | 'spider' | 'fairy';
export type BossBattlePhase = 'menu' | 'act' | 'mash' | 'slash' | 'dodge';
export type TrexBehaviorPhase = 'stalk' | 'roar' | 'charge' | 'recover';

export interface HiddenButtonState {
  id: number;
  x: number;
  y: number;
  pressed: boolean;
  pressAnim: number;
}

interface Aabb {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface FloatingText {
  text: string;
  x: number;
  y: number;
  color: string;
  age: number;
  lifetime: number;
}

interface SandRing {
  x: number;
  y: number;
  color: string;
  age: number;
  lifetime: number;
  maxR: number;
}

interface BoxBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  damage: number;
  color: string;
  coreColor: string;
  age: number;
  grazed: boolean;
  waveAmp?: number;
  waveFreq?: number;
  spinBone?: boolean;
}

interface BoxLaser {
  x1: number;
  y1: number;
  angle: number;
  sweepVel: number;
  length: number;
  damage: number;
  age: number;
  telegraphDuration: number;
  fireDuration: number;
}

interface GazeRingHazard {
  x: number;
  y: number;
  age: number;
  telegraphDuration: number;
}

interface PrismStripHazard {
  axis: 'h' | 'v';
  pos: number;
  halfWidth: number;
  age: number;
  telegraphDuration: number;
  fireDuration: number;
  grazed: boolean;
}

interface TrexBoxJawCharge {
  axis: 'h' | 'v';
  lanePos: number;
  dir: 1 | -1;
  progress: number;
  age: number;
  telegraphDuration: number;
  grazed: boolean;
}

interface QuakeFloorHazard {
  age: number;
  telegraphDuration: number;
  activeDuration: number;
}

interface CyberWebHazard {
  x: number;
  y: number;
  r: number;
  age: number;
  telegraphDuration: number;
  activeDuration: number;
}

export interface GroundTorch {
  id: number;
  x: number;
  y: number;
  age: number;
}

interface ThrownTorch {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  damage: number;
  slowBoss: boolean;
  isMashSpark?: boolean;
  age: number;
}

interface ChickShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

function distToSegment2D(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-6) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

const BEACH_DECOR_SHELLS: readonly { x: number; y: number; kind: 'shell' | 'star' | 'pebble' }[] = [
  { x: 46, y: 132, kind: 'shell' },
  { x: 138, y: 96, kind: 'star' },
  { x: 168, y: 162, kind: 'shell' },
  { x: 256, y: 124, kind: 'pebble' },
  { x: 288, y: 174, kind: 'star' },
  { x: 378, y: 148, kind: 'shell' },
  { x: 192, y: 192, kind: 'shell' },
  { x: 316, y: 88, kind: 'pebble' },
  { x: 52, y: 194, kind: 'star' },
];

const BEACH_LANDMARK_COLLIDERS: readonly Aabb[] = [
  { x0: 65, y0: 96, x1: 87, y1: 112 },
  { x0: 328, y0: 92, x1: 360, y1: 112 },
  { x0: 83, y0: 166, x1: 111, y1: 182 },
];

export class VaultPuzzleGame {
  public playerX = 210;
  public playerY = 144;
  public facingLeft = false;
  public walkPhase = 0;

  private room: PuzzleRoomId = 'beach';
  private camX = 80;
  private camY = 40;

  private buttons: HiddenButtonState[] = [];
  private rockSlideProgress = 0;
  private shakeTimer = 0;
  private keypadAutoArmed = true;
  private keypadOpen = false;
  private completed = false;

  // ==================== SECRET BOSS BATTLE STATE ====================
  public battlePhase: BossBattlePhase = 'menu';
  public menuIndex: 0 | 1 = 0;
  public actIndex: 0 | 1 | 2 = 0;
  public energy = 10; // 0..100 Energy Gauge (+10% every turn!)
  public defendShieldActive = false;
  public torchBoostNextFight = false;
  public activePatternIndex = 0; // Cycles 0 -> 1 -> 2 unique boss signatures!
  private turnCount = 0;
  private flavorText = '';

  // Rapid-Click / Key-Mash Attack State
  public mashClicks = 0;
  public mashTimer = 0;
  private heroMashAnim = 0;
  private slashTimer = 0;
  private dodgeTimer = 0;
  private dodgeElapsed = 0;

  // Smoothly morphing Neon Green Battle Box
  private curBoxX = MENU_BOX_X;
  private curBoxY = MENU_BOX_Y;
  private curBoxW = MENU_BOX_W;
  private curBoxH = MENU_BOX_H;

  // Tiny Yellow Chick inside the Battle Box
  public chickX = DODGE_BOX_X + DODGE_BOX_W * 0.5;
  public chickY = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
  public chickVelY = 0;
  private chickFlapCooldown = 0;
  public chickMovedThisTick = false;
  public chickFacingLeft = false;
  private chickStepPhase = 0;
  private chickGrazeFlash = 0;
  private chickMoveTarget: { x: number; y: number } | null = null;
  private chickShootCooldown = 0;

  // Boss-Specific Arena Gimmick State
  public dinoScanX = DODGE_BOX_X + DODGE_BOX_W - 10;
  private dinoScanDir: 1 | -1 = -1;
  public singularityX = DODGE_BOX_X + DODGE_BOX_W * 0.5;
  public singularityY = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
  public portalWarpCount = 0;
  public fairySelfDestructTriggered = false;
  public fairySelfDestructActive = false;

  // Boss Sprite & Stats (Right side of Battle Screen)
  public bossX = 220;
  public bossY = 64;
  public bossHp = 100;
  public bossMaxHp = 100;
  public playerHp = 100;
  public playerMaxHp = 100;
  public heldTorches = 0;
  private playerInvuln = 0;
  private bossHitFlash = 0;
  private bossTime = 0;
  private patternTimerA = 0.8;
  private patternTimerB = 1.4;
  private patternStep = 0;
  private torchSpawnTimer = 1.1;
  private nextTorchId = 1;

  private boxBullets: BoxBullet[] = [];
  public bossLasers: BoxLaser[] = [];
  private gazeRings: GazeRingHazard[] = [];
  private prismStrips: PrismStripHazard[] = [];
  private trexJawCharges: TrexBoxJawCharge[] = [];
  private quakeHazards: QuakeFloorHazard[] = [];
  private cyberWebs: CyberWebHazard[] = [];
  public groundTorches: GroundTorch[] = [];
  private thrownTorches: ThrownTorch[] = [];
  private chickShots: ChickShot[] = [];
  private playerDefeated = false;

  // T-Rex Specific Battle-Box State ('ROAR')
  public trexPhase: TrexBehaviorPhase = 'stalk';

  // Giant Robot Spider Specific Battle-Box State ('SYNTH')
  public readonly spiderPlayerSpeed = 66;
  public readonly spiderBaseSpeed = 76;
  public spiderSlowTimer = 0;
  private spiderBootTimer = 0;
  public boxSpiderX = DODGE_BOX_X + DODGE_BOX_W - 18;
  public boxSpiderY = DODGE_BOX_Y + 18;

  private heldKeys = new Set<string>();
  private moveTarget: { x: number; y: number } | null = null;
  private popups: FloatingText[] = [];
  private rings: SandRing[] = [];

  public onStatusChange: (() => void) | null = null;
  public onOpenKeypad: (() => void) | null = null;
  public onButtonPressedSound: ((count: number) => void) | null = null;
  public onDoorUnlockedSound: (() => void) | null = null;
  public onBossDefeated: ((bossKind: BossFightKind) => void) | null = null;
  public onPlayerDefeatedInBoss: ((bossKind: BossFightKind) => void) | null = null;

  constructor() {
    this.reset();
  }

  // Backwards-compatible aliases
  public get tp(): number {
    return this.energy;
  }
  public set tp(v: number) {
    this.energy = v;
  }
  public get heldArrows(): number {
    return this.heldTorches;
  }
  public set heldArrows(v: number) {
    this.heldTorches = v;
  }
  public get groundArrows(): GroundTorch[] {
    return this.groundTorches;
  }
  public set groundArrows(v: GroundTorch[]) {
    this.groundTorches = v;
  }

  public reset(): void {
    this.room = 'beach';
    this.playerX = 210;
    this.playerY = 144;
    this.facingLeft = false;
    this.walkPhase = 0;
    this.rockSlideProgress = 0;
    this.shakeTimer = 0;
    this.keypadAutoArmed = true;
    this.keypadOpen = false;
    this.completed = false;
    this.playerDefeated = false;
    this.heldKeys.clear();
    this.moveTarget = null;
    this.chickMoveTarget = null;
    this.popups = [];
    this.rings = [];
    this.clearAllBoxHazards();
    this.thrownTorches = [];
    this.spiderSlowTimer = 0;
    this.spiderBootTimer = 0;
    this.trexPhase = 'stalk';

    this.buttons = [
      { id: 0, x: 76, y: 84, pressed: false, pressAnim: 0 },
      { id: 1, x: 344, y: 80, pressed: false, pressAnim: 0 },
      { id: 2, x: 97, y: 154, pressed: false, pressAnim: 0 },
    ];

    this.syncCameraImmediate();
    if (this.onStatusChange) this.onStatusChange();
  }

  private clearAllBoxHazards(): void {
    this.boxBullets = [];
    this.bossLasers = [];
    this.gazeRings = [];
    this.prismStrips = [];
    this.trexJawCharges = [];
    this.quakeHazards = [];
    this.cyberWebs = [];
    this.groundTorches = [];
    this.chickShots = [];
  }

  public getRoom(): PuzzleRoomId {
    return this.room;
  }

  public getActiveBossKind(): BossFightKind | null {
    if (this.room === 'boss') return 'seraphim';
    if (this.room === 'trex_boss') return 'trex';
    if (this.room === 'spider_boss') return 'spider';
    if (this.room === 'fairy_boss') return 'fairy';
    return null;
  }

  public getBossTurnNumber(): number {
    return this.turnCount + 1;
  }

  public isFairySelfDestructTurn(): boolean {
    return this.room === 'fairy_boss' && this.fairySelfDestructActive;
  }

  public retryCurrentBoss(): void {
    if (this.room === 'trex_boss') {
      this.enterTrexBossRoom();
    } else if (this.room === 'spider_boss') {
      this.enterSpiderBossRoom();
    } else if (this.room === 'fairy_boss') {
      this.enterFairyBossRoom();
    } else {
      this.enterBossRoom();
    }
  }

  private enterCaveRoom(): void {
    this.room = 'cave';
    this.playerX = 130;
    this.playerY = 140;
    this.moveTarget = null;
    this.keypadAutoArmed = true;
    this.camX = 0;
    this.camY = 0;
    if (this.onStatusChange) this.onStatusChange();
  }

  private exitCaveToBeach(): void {
    this.room = 'beach';
    this.playerX = 210;
    this.playerY = 66;
    this.moveTarget = null;
    this.syncCameraImmediate();
    if (this.onStatusChange) this.onStatusChange();
  }

  private getMenuFlavorLine(): string {
    const kind = this.getActiveBossKind();
    const pIdx = this.turnCount % 3;
    if (kind === 'trex') {
      const lines = [
        '* T-Rex stalks to CHOMP you!',
        '* T-Rex stomps a FOSSIL QUAKE!',
        '* T-Rex roars a WIND GALE!',
      ];
      return lines[pIdx];
    }
    if (kind === 'spider') {
      const lines = [
        '* Spider spins NEON LASERS!',
        '* Spider sets SHOCK TRAPS!',
        '* Spider cranks BASS BARS!',
      ];
      return lines[pIdx];
    }
    if (kind === 'fairy') {
      if (this.fairySelfDestructActive) {
        return '* 0 HP! BLACK FAIRY SELF-DESTRUCTS!';
      }
      const lines = [
        '* Black Fairy beats DARK WINGS!',
        '* Black Fairy weaves CURSED FIRE!',
        '* Black Fairy opens VOID RIFTS!',
      ];
      return lines[pIdx];
    }
    const lines = [
      '* Seraphim spins a LASER WHEEL!',
      '* Seraphim spreads SIX WINGS!',
      '* Seraphim aligns a LIGHT GRID!',
    ];
    return lines[pIdx];
  }

  private initBossBattle(): void {
    this.keypadOpen = false;
    this.completed = false;
    this.playerDefeated = false;
    this.heldKeys.clear();
    this.moveTarget = null;
    this.chickMoveTarget = null;
    this.camX = 0;
    this.camY = 0;

    const kind = this.getActiveBossKind() ?? 'seraphim';
    const maxBossHp =
      kind === 'trex' ? 75 : kind === 'spider' ? 115 : kind === 'fairy' ? 220 : 165;
    const maxChickHp = 100;

    this.bossX = 218;
    this.bossY = 64;
    this.bossHp = maxBossHp;
    this.bossMaxHp = maxBossHp;
    this.playerHp = maxChickHp;
    this.playerMaxHp = maxChickHp;
    this.playerInvuln = 0;
    this.energy = 10;
    this.defendShieldActive = false;
    this.torchBoostNextFight = false;
    this.fairySelfDestructTriggered = false;
    this.fairySelfDestructActive = false;
    this.heldTorches = 0;
    this.bossHitFlash = 0;
    this.bossTime = 0;
    this.turnCount = 0;
    this.activePatternIndex = 0;
    this.mashClicks = 0;
    this.mashTimer = 0;
    this.heroMashAnim = 0;

    this.battlePhase = 'menu';
    this.menuIndex = 0;
    this.actIndex = 0;
    this.curBoxX = MENU_BOX_X;
    this.curBoxY = MENU_BOX_Y;
    this.curBoxW = MENU_BOX_W;
    this.curBoxH = MENU_BOX_H;
    this.chickX = DODGE_BOX_X + DODGE_BOX_W * 0.5;
    this.chickY = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
    this.chickVelY = 0;
    this.chickFlapCooldown = 0;
    this.chickMovedThisTick = false;
    this.portalWarpCount = 0;
    this.chickFacingLeft = false;
    this.chickStepPhase = 0;
    this.chickGrazeFlash = 0;
    this.chickShootCooldown = 0;

    this.clearAllBoxHazards();
    this.thrownTorches = [];
    this.rings = [];
    this.spiderSlowTimer = 0;
    this.spiderBootTimer = 0;
    this.trexPhase = 'stalk';

    this.flavorText = this.getMenuFlavorLine();
    this.popups = [];
    if (this.onStatusChange) this.onStatusChange();
  }

  public enterBossRoom(): void {
    this.room = 'boss';
    this.initBossBattle();
  }

  public enterTrexBossRoom(): void {
    this.room = 'trex_boss';
    this.initBossBattle();
  }

  public enterSpiderBossRoom(): void {
    this.room = 'spider_boss';
    this.initBossBattle();
  }

  public enterFairyBossRoom(): void {
    this.room = 'fairy_boss';
    this.initBossBattle();
  }

  public getMashDamage(): number {
    const base = Math.min(36, 7 + Math.round(this.mashClicks * 1.4));
    return this.torchBoostNextFight ? Math.round(base * 1.5) : base;
  }

  public registerMashClick(): boolean {
    if (this.battlePhase !== 'mash' || this.completed || this.playerDefeated) return false;
    this.mashClicks++;
    this.heroMashAnim = 1.0;

    // Visual rapid-peck bolt streaking from Hero Chicken into Boss!
    this.thrownTorches.push({
      x: 54,
      y: 66 + ((this.mashClicks % 3) - 1) * 5,
      targetX: this.bossX + ((this.mashClicks % 3) - 1) * 4,
      targetY: this.bossY + ((this.mashClicks % 2) * 6 - 3),
      damage: 0,
      slowBoss: false,
      isMashSpark: true,
      age: 0,
    });
    if (this.onButtonPressedSound) this.onButtonPressedSound(this.mashClicks);

    // Instant finisher if fast clicking already reached lethal damage!
    if (this.getMashDamage() >= this.bossHp) {
      this.finishMashAttack();
    }
    return true;
  }

  public finishMashAttack(): void {
    if (this.battlePhase !== 'mash') return;
    const dmg = this.getMashDamage();
    const boosted = this.torchBoostNextFight;
    this.torchBoostNextFight = false;
    const isMax = this.mashClicks >= 16 || boosted;
    this.slashTimer = 0.42;
    this.battlePhase = 'slash';
    this.applyBossDamage(dmg, isMax ? '#FACC15' : '#FFFFFF');
  }

  public beginDodgeTurn(preSlowSpider = false, forcedPatternIndex?: number): void {
    this.battlePhase = 'dodge';
    const kind = this.getActiveBossKind();
    this.dodgeTimer =
      kind === 'trex'
        ? 4.8
        : kind === 'spider'
        ? 5.8
        : kind === 'fairy'
        ? this.isFairySelfDestructTurn()
          ? 7.8
          : 6.0
        : 7.0;
    this.dodgeElapsed = 0;
    this.activePatternIndex =
      forcedPatternIndex !== undefined ? forcedPatternIndex % 3 : this.turnCount % 3;
    this.patternStep = 0;
    this.chickMoveTarget = null;
    this.chickShootCooldown = 0;
    this.chickVelY = 0;
    this.chickFlapCooldown = 0;
    this.chickMovedThisTick = false;
    this.portalWarpCount = 0;
    this.heldTorches = 0;
    this.clearAllBoxHazards();
    this.groundTorches = [];

    const cx = DODGE_BOX_X + DODGE_BOX_W * 0.5;
    const cy = DODGE_BOX_Y + DODGE_BOX_H * 0.5;

    if (kind === 'seraphim') {
      if (this.activePatternIndex === 0) {
        // Pattern 0: Portal Wraparound Box + Judgment Crosswheel Spiral!
        this.chickX = cx + 26;
        this.chickY = cy + 24;
        const enraged = this.bossHp <= this.bossMaxHp * 0.5;
        const spin = enraged ? 0.98 : 0.82;
        for (let k = 0; k < 4; k++) {
          this.bossLasers.push({
            x1: cx,
            y1: cy,
            angle: (Math.PI * 0.5) * k,
            sweepVel: spin,
            length: 92,
            damage: 25,
            age: 0,
            telegraphDuration: 0.85,
            fireDuration: 6.0,
          });
        }
        this.patternTimerA = 0.78;
      } else if (this.activePatternIndex === 1) {
        // Pattern 1: Solar Eclipse Spotlight + Levitating Figure-8 Box + Gaze Rings!
        this.chickX = cx;
        this.chickY = cy + 12;
        this.patternTimerA = 0.35;
        this.patternTimerB = 0.85;
      } else {
        // Pattern 2: Orbiting Seraphic Eye Singularity + Prism Lattice!
        this.chickX = cx - 18;
        this.chickY = cy + 16;
        this.singularityX = cx + 19;
        this.singularityY = cy;
        this.patternTimerA = 0.25;
        this.patternTimerB = 0.75;
      }
    } else if (kind === 'trex') {
      this.trexPhase = 'stalk';
      this.chickX = cx;
      this.chickY = cy;
      if (this.activePatternIndex === 0) {
        // Pattern 0: Jaw-Clamp Bone Walls + Hold-Still Amber Dino-Sight Scan!
        this.dinoScanX = DODGE_BOX_X + DODGE_BOX_W - 10;
        this.dinoScanDir = -1;
        this.patternTimerA = 0.55;
      } else if (this.activePatternIndex === 1) {
        // Pattern 1: Heavy Prehistoric Gravity + Flap-Jump Over Quake Spikes!
        this.chickY = cy - 12;
        this.chickVelY = 0;
        this.patternTimerA = 0.7;
        this.patternTimerB = 0.7;
      } else {
        // Pattern 2: Shuddering Roar Gale + Left-Wall Bone Spikes + Boomerangs!
        this.chickX = cx + 20;
        this.trexPhase = 'roar';
        this.patternTimerA = 0.65;
        this.patternTimerB = 2.7;
      }
    } else if (kind === 'spider') {
      this.chickX = DODGE_BOX_X + 24;
      this.chickY = DODGE_BOX_Y + DODGE_BOX_H - 22;
      this.boxSpiderX = DODGE_BOX_X + DODGE_BOX_W - 18;
      this.boxSpiderY = DODGE_BOX_Y + 18;
      this.spiderBootTimer = 0.65;
      this.spiderSlowTimer = preSlowSpider ? 3.8 : 0;
      this.torchSpawnTimer = 1.15;
      this.patternTimerA = 0.7;
      this.patternTimerB = 1.35;
      // Torches spawn in the Spider Battle Box: collect them to shoot & slow the mini-spider!
      this.groundTorches = [
        { id: this.nextTorchId++, x: cx - 8, y: cy + 6, age: 0 },
      ];
    } else if (kind === 'fairy') {
      if (this.isFairySelfDestructTurn()) {
        // 0 HP FINAL SELF-DESTRUCT ATTACK (HEAVY DAMAGE, NOT ONE-SHOT!)
        this.chickX = cx;
        this.chickY = cy + 28;
        for (let k = 0; k < 4; k++) {
          this.bossLasers.push({
            x1: cx,
            y1: cy,
            angle: (Math.PI * 0.5) * k + 0.35,
            sweepVel: 0.68,
            length: 92,
            damage: 45,
            age: 0,
            telegraphDuration: 1.0,
            fireDuration: 4.8,
          });
        }
        this.patternTimerA = 0.8;
        this.patternTimerB = 1.55;
      } else if (this.activePatternIndex === 0) {
        // Pattern 0: Reversing Dragon Wing-Gust + Cursed Black-Flame Breath!
        this.chickX = cx;
        this.chickY = cy;
        this.patternTimerA = 0.55;
        this.patternTimerB = 1.8;
      } else if (this.activePatternIndex === 1) {
        // Pattern 1: Contracting Fairy-Fire Border Cage + Shadow Fang Rings!
        this.chickX = cx;
        this.chickY = cy + 8;
        this.patternTimerA = 0.75;
        this.patternTimerB = 0.95;
      } else {
        // Pattern 2: Swaying Abyssal Box + Dual Void Orbs + Dragon Claw Slashes!
        this.chickX = cx;
        this.chickY = cy + 22;
        this.singularityX = cx + 22;
        this.singularityY = cy;
        this.patternTimerA = 0.65;
        this.patternTimerB = 0.9;
      }
    }
  }

  private endDodgeTurnToMenu(): void {
    this.battlePhase = 'menu';
    this.playerInvuln = 0;
    this.defendShieldActive = false;
    this.clearAllBoxHazards();
    this.chickMoveTarget = null;
    this.trexPhase = 'stalk';
    this.turnCount++;
    // Strictly +10% Energy at the start of every new turn!
    this.energy = Math.min(100, this.energy + 10);
    this.flavorText = this.getMenuFlavorLine();
    if (this.onStatusChange) this.onStatusChange();
  }

  public isBossMode(): boolean {
    return (
      this.room === 'boss' ||
      this.room === 'trex_boss' ||
      this.room === 'spider_boss' ||
      this.room === 'fairy_boss'
    );
  }

  public getPlayerMoveSpeed(): number {
    if (this.isBossMode()) return this.spiderPlayerSpeed;
    return 84;
  }

  public getSpiderCurrentSpeed(): number {
    const enraged = this.bossHp <= this.bossMaxHp * 0.5;
    const base = enraged ? this.spiderBaseSpeed + 6 : this.spiderBaseSpeed;
    if (this.spiderSlowTimer > 0) {
      return Math.round(base * 0.36);
    }
    return base;
  }

  public isPlayerDefeated(): boolean {
    return this.playerDefeated;
  }

  public getDodgeBoxVisualOffset(): { ox: number; oy: number } {
    if (this.battlePhase !== 'dodge') return { ox: 0, oy: 0 };
    const kind = this.getActiveBossKind();
    if (kind === 'trex' && this.activePatternIndex === 2) {
      return {
        ox: -4 + Math.round(Math.sin(this.dodgeElapsed * 28) * 1.5),
        oy: 0,
      };
    }
    if (kind === 'spider' && this.activePatternIndex === 0) {
      return {
        ox: Math.round(Math.sin(this.dodgeElapsed * 2.1) * 20),
        oy: Math.round(Math.cos(this.dodgeElapsed * 4.2) * 5),
      };
    }
    if (kind === 'spider' && this.activePatternIndex === 2) {
      return {
        ox: 0,
        oy: -Math.round(Math.abs(Math.sin(this.dodgeElapsed * Math.PI * 2.2)) * 6),
      };
    }
    if (kind === 'seraphim' && this.activePatternIndex === 1) {
      return {
        ox: Math.round(Math.sin(this.dodgeElapsed * 1.8) * 14),
        oy: Math.round(Math.sin(this.dodgeElapsed * 3.6) * 5),
      };
    }
    if (kind === 'fairy') {
      if (this.isFairySelfDestructTurn()) {
        return {
          ox: Math.round(Math.sin(this.dodgeElapsed * 42) * 2),
          oy: Math.round(Math.cos(this.dodgeElapsed * 37) * 1.5),
        };
      }
      if (this.activePatternIndex === 2) {
        return {
          ox: Math.round(Math.sin(this.dodgeElapsed * 2.0) * 12),
          oy: Math.round(Math.cos(this.dodgeElapsed * 3.0) * 4),
        };
      }
    }
    return { ox: 0, oy: 0 };
  }

  public flapChickJump(): boolean {
    if (
      this.battlePhase !== 'dodge' ||
      this.room !== 'trex_boss' ||
      this.activePatternIndex !== 1 ||
      this.chickFlapCooldown > 0
    ) {
      return false;
    }
    this.chickVelY = -98;
    this.chickFlapCooldown = 0.19;
    this.rings.push({
      x: this.chickX,
      y: this.chickY + 4,
      color: '#FEF08A',
      age: 0,
      lifetime: 0.22,
      maxR: 8,
    });
    if (this.onButtonPressedSound) this.onButtonPressedSound(1);
    return true;
  }

  public setKeyDown(key: string, isDown: boolean): void {
    const k = key.toLowerCase();
    if (isDown) {
      if (this.isBossMode() && !this.completed && !this.playerDefeated) {
        if (this.battlePhase === 'menu') {
          if (k === 'a' || k === 'arrowleft' || k === 'd' || k === 'arrowright') {
            this.menuIndex = this.menuIndex === 0 ? 1 : 0;
            if (this.onButtonPressedSound) this.onButtonPressedSound(1);
            return;
          }
        } else if (this.battlePhase === 'act') {
          if (k === 'a' || k === 'arrowleft') {
            this.actIndex = ((this.actIndex + 2) % 3) as 0 | 1 | 2;
            if (this.onButtonPressedSound) this.onButtonPressedSound(1);
            return;
          }
          if (k === 'd' || k === 'arrowright') {
            this.actIndex = ((this.actIndex + 1) % 3) as 0 | 1 | 2;
            if (this.onButtonPressedSound) this.onButtonPressedSound(1);
            return;
          }
          if (k === 'x' || k === 'escape' || k === 'backspace') {
            this.battlePhase = 'menu';
            if (this.onButtonPressedSound) this.onButtonPressedSound(1);
            return;
          }
        } else if (
          this.battlePhase === 'dodge' &&
          (k === 'w' || k === 'arrowup' || k === ' ' || k === 'z' || k === 'e')
        ) {
          this.flapChickJump();
        }
      }
      this.heldKeys.add(k);
      this.moveTarget = null;
      this.chickMoveTarget = null;
    } else {
      this.heldKeys.delete(k);
    }
  }

  public clearInputs(): void {
    this.heldKeys.clear();
    this.moveTarget = null;
    this.chickMoveTarget = null;
  }

  public setKeypadOpen(open: boolean): void {
    this.keypadOpen = open;
    if (open) {
      this.clearInputs();
    }
  }

  public isKeypadOpen(): boolean {
    return this.keypadOpen;
  }

  public isCompleted(): boolean {
    return this.completed;
  }

  public markCompleted(): void {
    this.completed = true;
    this.keypadOpen = false;
    this.clearInputs();
  }

  public getButtonsPressedCount(): number {
    let n = 0;
    for (const b of this.buttons) {
      if (b.pressed) n++;
    }
    return n;
  }

  public getTotalButtonsCount(): number {
    return this.buttons.length;
  }

  public isDoorUnlocked(): boolean {
    return this.getButtonsPressedCount() >= this.buttons.length;
  }

  public isDoorPassable(): boolean {
    return this.isDoorUnlocked() && this.rockSlideProgress >= 0.75;
  }

  public isNearKeypad(): boolean {
    if (this.room !== 'cave') return false;
    return Math.hypot(this.playerX - 130, this.playerY - 82) <= 28;
  }

  private applyBossDamage(amount: number, color: string): boolean {
    this.bossHp = Math.max(0, this.bossHp - amount);
    this.bossHitFlash = 1.0;
    this.shakeTimer = 0.2;
    this.rings.push({
      x: this.bossX,
      y: this.bossY,
      color,
      age: 0,
      lifetime: 0.4,
      maxR: 22,
    });
    if (this.onDoorUnlockedSound) this.onDoorUnlockedSound();
    if (this.onStatusChange) this.onStatusChange();

    if (this.bossHp <= 0) {
      if (this.room === 'fairy_boss' && !this.fairySelfDestructTriggered) {
        // Reaching 0 HP on Black Fairy triggers its Final Self-Destruct Attack!
        this.bossHp = 0;
        this.fairySelfDestructTriggered = true;
        this.fairySelfDestructActive = true;
        this.shakeTimer = 0.4;
        return false;
      }
      this.completed = true;
      this.clearAllBoxHazards();
      this.thrownTorches = [];
      this.clearInputs();
      const kind = this.getActiveBossKind() ?? 'seraphim';
      if (this.onBossDefeated) this.onBossDefeated(kind);
      return true;
    }
    return false;
  }

  private fireChickPelletInBox(): boolean {
    if (this.heldTorches <= 0 || this.chickShootCooldown > 0) return false;
    this.heldTorches--;
    this.chickShootCooldown = 0.18;
    const dx = this.boxSpiderX - this.chickX;
    const dy = this.boxSpiderY - this.chickY;
    const d = Math.max(1, Math.hypot(dx, dy));
    const spd = 245;
    this.chickShots.push({
      x: this.chickX,
      y: this.chickY - 2,
      vx: (dx / d) * spd,
      vy: (dy / d) * spd,
      age: 0,
    });
    if (this.onButtonPressedSound) this.onButtonPressedSound(1);
    if (this.onStatusChange) this.onStatusChange();
    return true;
  }

  public throwProjectileAtBoss(): boolean {
    if (!this.isBossMode() || this.completed || this.playerDefeated) return false;
    // Never deal damage to the boss during the boss's attack ('dodge') phase!
    if (this.battlePhase === 'dodge') {
      if (this.room === 'spider_boss') {
        return this.fireChickPelletInBox();
      }
      return false;
    }
    return false;
  }

  public throwArrowAtBoss(): boolean {
    return this.throwProjectileAtBoss();
  }

  private executeMenuChoice(choice: 0 | 1): boolean {
    this.menuIndex = choice;
    if (choice === 0) {
      // [FIGHT] -> Rapid-Click / Mash Peck Frenzy!
      this.battlePhase = 'mash';
      this.mashClicks = 1; // Count the opening activation strike as click #1!
      this.mashTimer = MASH_DURATION_SEC;
      this.heroMashAnim = 1.0;
      if (this.onButtonPressedSound) this.onButtonPressedSound(1);
      return true;
    }

    // [ACT] -> Opens the Tactical ACT Menu (HEAL, TORCH, DEFEND)!
    this.battlePhase = 'act';
    if (this.onButtonPressedSound) this.onButtonPressedSound(1);
    return true;
  }

  public executeActChoice(actIdx: 0 | 1 | 2): boolean {
    this.actIndex = actIdx;

    if (actIdx === 0) {
      // ACT 1: [HEAL] -> Costs 30% Energy, restores +20 HP!
      if (this.energy < 30 || this.playerHp >= this.playerMaxHp) {
        return false;
      }
      this.energy = Math.max(0, this.energy - 30);
      this.playerHp = Math.min(this.playerMaxHp, Math.ceil(this.playerHp + 20));
      this.rings.push({
        x: 54,
        y: 74,
        color: '#4ADE80',
        age: 0,
        lifetime: 0.45,
        maxR: 18,
      });
      if (this.onDoorUnlockedSound) this.onDoorUnlockedSound();
      this.beginDodgeTurn(false);
      return true;
    }

    if (actIdx === 1) {
      // ACT 2: [TORCH] -> Costs 20% Energy: ONLY pre-slows Robo-Spider & enhances next FIGHT (1.5x)!
      if (this.energy < 20) {
        return false;
      }
      this.energy = Math.max(0, this.energy - 20);
      this.torchBoostNextFight = true;
      this.rings.push({
        x: 56,
        y: 72,
        color: '#FACC15',
        age: 0,
        lifetime: 0.5,
        maxR: 22,
      });
      if (this.onDoorUnlockedSound) this.onDoorUnlockedSound();
      this.beginDodgeTurn(this.room === 'spider_boss');
      return true;
    }

    // ACT 3: [DEFEND] -> Costs 0% Energy: Reduces incoming damage by 50% this turn!
    this.defendShieldActive = true;
    this.rings.push({
      x: 56,
      y: 74,
      color: '#38BDF8',
      age: 0,
      lifetime: 0.45,
      maxR: 20,
    });
    if (this.onButtonPressedSound) this.onButtonPressedSound(2);
    this.beginDodgeTurn(false);
    return true;
  }

  public pressButtonByIndex(index: number): boolean {
    const b = this.buttons[index];
    if (!b || b.pressed) return false;
    b.pressed = true;
    b.pressAnim = 1.0;

    const count = this.getButtonsPressedCount();
    this.rings.push({
      x: b.x,
      y: b.y,
      color: '#FEF08A',
      age: 0,
      lifetime: 0.45,
      maxR: 18,
    });
    this.popups.push({
      text: `${count} / 3`,
      x: b.x,
      y: b.y - 10,
      color: '#FEF08A',
      age: 0,
      lifetime: 0.9,
    });

    if (this.onButtonPressedSound) {
      this.onButtonPressedSound(count);
    }

    if (count >= this.buttons.length) {
      this.shakeTimer = 0.65;
      this.popups.push({
        text: 'THE ROCK SLID OPEN!',
        x: this.playerX,
        y: this.playerY - 18,
        color: '#4ADE80',
        age: 0,
        lifetime: 1.4,
      });
      if (this.onDoorUnlockedSound) {
        this.onDoorUnlockedSound();
      }
    }

    if (this.onStatusChange) this.onStatusChange();
    return true;
  }

  public tryInteract(): boolean {
    if (this.keypadOpen || this.completed || this.playerDefeated) return false;

    if (this.isBossMode()) {
      if (this.battlePhase === 'menu') {
        return this.executeMenuChoice(this.menuIndex);
      }
      if (this.battlePhase === 'act') {
        return this.executeActChoice(this.actIndex);
      }
      if (this.battlePhase === 'mash') {
        return this.registerMashClick();
      }
      if (this.battlePhase === 'slash') {
        return true;
      }
      // In 'dodge' phase inside the Battle Box: Spider shoots Torches, T-Rex Pattern 1 flap-jumps!
      if (this.room === 'spider_boss') {
        return this.fireChickPelletInBox();
      }
      if (this.room === 'trex_boss' && this.activePatternIndex === 1) {
        return this.flapChickJump();
      }
      return false;
    }

    if (this.room === 'beach') {
      for (let i = 0; i < this.buttons.length; i++) {
        const b = this.buttons[i];
        if (!b.pressed && Math.hypot(this.playerX - b.x, this.playerY - b.y) <= 22) {
          return this.pressButtonByIndex(i);
        }
      }

      if (!this.isDoorUnlocked() && Math.hypot(this.playerX - 210, this.playerY - 60) <= 26) {
        this.popups.push({
          text: `SEALED ROCK (${this.getButtonsPressedCount()}/3)`,
          x: 210,
          y: 44,
          color: '#FDE047',
          age: 0,
          lifetime: 0.9,
        });
        return false;
      }
      return false;
    }

    if (this.room === 'cave' && this.isNearKeypad()) {
      this.keypadAutoArmed = false;
      this.setKeypadOpen(true);
      if (this.onOpenKeypad) this.onOpenKeypad();
      return true;
    }

    return false;
  }

  public handleCanvasPointer(canvasX: number, canvasY: number, isClickStart = false): void {
    if (this.keypadOpen || this.completed || this.playerDefeated) return;

    if (this.isBossMode()) {
      if (this.battlePhase === 'menu') {
        if (canvasY >= 140 && canvasX >= 94) {
          const idx: 0 | 1 = canvasX < 176 ? 0 : 1;
          this.menuIndex = idx;
          if (isClickStart) {
            this.executeMenuChoice(idx);
          }
          return;
        }
        if (isClickStart) {
          this.executeMenuChoice(this.menuIndex);
        }
        return;
      }

      if (this.battlePhase === 'act') {
        if (canvasY >= 140 && canvasX >= 94) {
          if (canvasX < 176) {
            this.menuIndex = 0;
            if (isClickStart) {
              this.executeMenuChoice(0);
            }
          } else {
            this.menuIndex = 1;
            if (isClickStart) {
              this.battlePhase = 'menu';
              if (this.onButtonPressedSound) this.onButtonPressedSound(1);
            }
          }
          return;
        }
        if (canvasY >= MENU_BOX_Y && canvasY <= MENU_BOX_Y + MENU_BOX_H && canvasX >= MENU_BOX_X && canvasX <= MENU_BOX_X + MENU_BOX_W) {
          const relX = canvasX - MENU_BOX_X;
          const idx: 0 | 1 | 2 = relX < 80 ? 0 : relX < 158 ? 1 : 2;
          this.actIndex = idx;
          if (isClickStart) {
            this.executeActChoice(idx);
          }
          return;
        }
        if (isClickStart) {
          this.executeActChoice(this.actIndex);
        }
        return;
      }

      if (this.battlePhase === 'mash') {
        if (isClickStart) {
          this.registerMashClick();
        }
        return;
      }

      if (this.battlePhase === 'dodge') {
        if (isClickStart && this.room === 'spider_boss') {
          this.fireChickPelletInBox();
        }
        if (isClickStart && this.room === 'trex_boss' && this.activePatternIndex === 1) {
          this.flapChickJump();
        }
        const { ox, oy } = this.getDodgeBoxVisualOffset();
        const localX = canvasX - ox;
        const localY = canvasY - oy;
        this.chickMoveTarget = {
          x: Math.max(DODGE_BOX_X + 8, Math.min(DODGE_BOX_X + DODGE_BOX_W - 8, localX)),
          y: Math.max(DODGE_BOX_Y + 8, Math.min(DODGE_BOX_Y + DODGE_BOX_H - 8, localY)),
        };
      }
      return;
    }

    if (this.room === 'cave') {
      if (isClickStart && Math.hypot(canvasX - 130, canvasY - 74) <= 22) {
        if (this.isNearKeypad()) {
          this.tryInteract();
          return;
        }
        this.moveTarget = { x: 130, y: 94 };
        return;
      }
      this.moveTarget = {
        x: Math.max(44, Math.min(PUZZLE_CANVAS_W - 44, canvasX)),
        y: Math.max(54, Math.min(162, canvasY)),
      };
      return;
    }

    const wx = canvasX + this.camX;
    const wy = canvasY + this.camY;
    if (isClickStart) {
      for (let i = 0; i < this.buttons.length; i++) {
        const b = this.buttons[i];
        if (!b.pressed && Math.hypot(wx - b.x, wy - b.y) <= 14) {
          if (Math.hypot(this.playerX - b.x, this.playerY - b.y) <= 24) {
            this.pressButtonByIndex(i);
            return;
          }
          this.moveTarget = { x: b.x, y: b.y };
          return;
        }
      }
    }
    this.moveTarget = {
      x: Math.max(16, Math.min(BEACH_W - 16, wx)),
      y: Math.max(this.isDoorPassable() ? 34 : 56, Math.min(208, wy)),
    };
  }

  private syncCameraImmediate(): void {
    if (this.room !== 'beach') {
      this.camX = 0;
      this.camY = 0;
      return;
    }
    this.camX = Math.max(0, Math.min(BEACH_W - PUZZLE_CANVAS_W, this.playerX - PUZZLE_CANVAS_W * 0.5));
    this.camY = Math.max(0, Math.min(BEACH_H - PUZZLE_CANVAS_H, this.playerY - PUZZLE_CANVAS_H * 0.54));
  }

  private resolveCollisions(nx: number, ny: number): { x: number; y: number } {
    const r = 7;

    if (this.room === 'cave') {
      let x = Math.max(46, Math.min(PUZZLE_CANVAS_W - 46, nx));
      let y = Math.max(52, Math.min(162, ny));
      const b: Aabb = { x0: 118, y0: 66, x1: 142, y1: 82 };
      const cx = Math.max(b.x0, Math.min(b.x1, x));
      const cy = Math.max(b.y0, Math.min(b.y1, y));
      const dx = x - cx;
      const dy = y - cy;
      const dSq = dx * dx + dy * dy;
      if (dSq < r * r) {
        if (dSq > 1e-6) {
          const d = Math.sqrt(dSq);
          x += (dx / d) * (r - d);
          y += (dy / d) * (r - d);
        } else {
          y = b.y1 + r;
        }
      }
      return { x, y };
    }

    let x = Math.max(14, Math.min(BEACH_W - 14, nx));
    let y = Math.min(208, ny);
    const inCaveMouth = this.isDoorPassable() && x >= 200 && x <= 220;
    const minY = inCaveMouth ? 30 : 55;
    y = Math.max(minY, y);

    const rockCollider: Aabb | null = !this.isDoorPassable()
      ? { x0: 193, y0: 24, x1: 227, y1: 57 }
      : { x0: 229, y0: 24, x1: 263, y1: 57 };

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= BEACH_LANDMARK_COLLIDERS.length; i++) {
        const b = i === BEACH_LANDMARK_COLLIDERS.length ? rockCollider : BEACH_LANDMARK_COLLIDERS[i];
        if (!b) continue;
        const cx = Math.max(b.x0, Math.min(b.x1, x));
        const cy = Math.max(b.y0, Math.min(b.y1, y));
        const dx = x - cx;
        const dy = y - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq < r * r) {
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const push = r - dist;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          } else {
            y = b.y0 - r;
          }
        }
      }
    }

    return { x, y };
  }

  public computePlayerDamageTaken(rawDamage: number): number {
    const raw = Math.max(1, rawDamage);
    return Math.max(1, Math.ceil(this.defendShieldActive ? raw * 0.5 : raw));
  }

  private damageChickInBox(rawDamage = 15): void {
    if (this.playerInvuln > 0 || this.playerDefeated || this.completed) return;
    const dmg = this.computePlayerDamageTaken(rawDamage);
    this.playerHp = Math.max(0, Math.ceil(this.playerHp - dmg));
    this.playerInvuln = 1.15;
    this.shakeTimer = this.defendShieldActive ? 0.14 : dmg >= 30 ? 0.35 : 0.22;
    this.rings.push({
      x: this.chickX,
      y: this.chickY,
      color: this.defendShieldActive ? '#38BDF8' : dmg >= 30 ? '#F43F5E' : '#EF4444',
      age: 0,
      lifetime: 0.35,
      maxR: dmg >= 30 ? 18 : 14,
    });
    if (this.defendShieldActive && this.onButtonPressedSound) {
      this.onButtonPressedSound(2);
    }
    if (this.onStatusChange) this.onStatusChange();
    if (this.playerHp <= 0) {
      this.playerDefeated = true;
      this.clearInputs();
      const kind = this.getActiveBossKind() ?? 'seraphim';
      if (this.onPlayerDefeatedInBoss) this.onPlayerDefeatedInBoss(kind);
    }
  }

  private awardGraze(_dt: number, _instantBonus = 0): void {
    if (this.playerInvuln > 0) return;
    // Visual close-call flash only — Energy is strictly +10% every turn!
    this.chickGrazeFlash = 0.14;
  }

  private spawnPickupInBattleBox(): void {
    const cx = DODGE_BOX_X + DODGE_BOX_W * 0.5;
    const cy = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
    for (let tries = 0; tries < 12; tries++) {
      const px = Math.round(DODGE_BOX_X + 16 + Math.random() * (DODGE_BOX_W - 32));
      const py = Math.round(DODGE_BOX_Y + 16 + Math.random() * (DODGE_BOX_H - 32));
      const clearCenter =
        !(this.room === 'boss' && this.activePatternIndex === 0) ||
        Math.hypot(px - cx, py - cy) >= 16;
      if (Math.hypot(px - this.chickX, py - this.chickY) >= 22 && clearCenter) {
        this.groundTorches.push({ id: this.nextTorchId++, x: px, y: py, age: 0 });
        return;
      }
    }
    this.groundTorches.push({
      id: this.nextTorchId++,
      x: DODGE_BOX_X + 22,
      y: DODGE_BOX_Y + 26,
      age: 0,
    });
  }

  private tickThrownTorches(dt: number): boolean {
    let w = 0;
    for (let i = 0; i < this.thrownTorches.length; i++) {
      const tt = this.thrownTorches[i];
      tt.age += dt;
      const dx = tt.targetX - tt.x;
      const dy = tt.targetY - tt.y;
      const dist = Math.hypot(dx, dy);
      const spd = tt.isMashSpark ? 420 : 285;
      if (dist <= 12 || tt.age > 1.0) {
        if (tt.isMashSpark) {
          this.bossHitFlash = 0.55;
          this.shakeTimer = Math.max(this.shakeTimer, 0.05);
          this.rings.push({
            x: tt.targetX,
            y: tt.targetY,
            color: '#FACC15',
            age: 0,
            lifetime: 0.2,
            maxR: 10,
          });
          continue;
        }
        if (tt.slowBoss) {
          this.spiderSlowTimer = 3.5;
        }
        const col = tt.slowBoss ? '#67E8F9' : '#FEF08A';
        if (this.applyBossDamage(tt.damage, col)) {
          return true;
        }
      } else {
        tt.x += (dx / dist) * spd * dt;
        tt.y += (dy / dist) * spd * dt;
        this.thrownTorches[w++] = tt;
      }
    }
    this.thrownTorches.length = w;
    return false;
  }

  private tickBossBattle(dt: number): void {
    if (this.completed || this.playerDefeated) return;

    this.bossTime += dt;
    this.playerInvuln = Math.max(0, this.playerInvuln - dt);
    this.bossHitFlash = Math.max(0, this.bossHitFlash - dt * 5.0);
    this.chickGrazeFlash = Math.max(0, this.chickGrazeFlash - dt);
    this.chickShootCooldown = Math.max(0, this.chickShootCooldown - dt);
    this.chickFlapCooldown = Math.max(0, this.chickFlapCooldown - dt);
    this.spiderSlowTimer = Math.max(0, this.spiderSlowTimer - dt);
    this.heroMashAnim = Math.max(0, this.heroMashAnim - dt * 7.0);

    // Smooth Battle Box Morphing!
    const targetX = this.battlePhase === 'dodge' ? DODGE_BOX_X : MENU_BOX_X;
    const targetY = this.battlePhase === 'dodge' ? DODGE_BOX_Y : MENU_BOX_Y;
    const targetW = this.battlePhase === 'dodge' ? DODGE_BOX_W : MENU_BOX_W;
    const targetH = this.battlePhase === 'dodge' ? DODGE_BOX_H : MENU_BOX_H;
    const morph = Math.min(1, dt * 15);
    this.curBoxX += (targetX - this.curBoxX) * morph;
    this.curBoxY += (targetY - this.curBoxY) * morph;
    this.curBoxW += (targetW - this.curBoxW) * morph;
    this.curBoxH += (targetH - this.curBoxH) * morph;

    this.bossX = this.battlePhase === 'dodge' ? 222 : 212;
    this.bossY = 64 + Math.sin(this.bossTime * 2.6) * 3;

    if (this.tickThrownTorches(dt)) return;

    if (this.battlePhase === 'menu' || this.battlePhase === 'act') {
      return;
    }

    if (this.battlePhase === 'mash') {
      this.mashTimer -= dt;
      if (this.mashTimer <= 0) {
        this.finishMashAttack();
      }
      return;
    }

    if (this.battlePhase === 'slash') {
      this.slashTimer -= dt;
      if (this.slashTimer <= 0 && !this.completed) {
        this.beginDodgeTurn(this.spiderSlowTimer > 0);
      }
      return;
    }

    // ==================== 'dodge' PHASE: TINY YELLOW CHICK IN BATTLE BOX! ====================
    this.dodgeElapsed += dt;
    const kind = this.getActiveBossKind();
    const isTrexGravity = kind === 'trex' && this.activePatternIndex === 1;
    const isTrexClamp = kind === 'trex' && this.activePatternIndex === 0;
    const isTrexRoarSpikes = kind === 'trex' && this.activePatternIndex === 2;
    const isSeraphimPortal = kind === 'seraphim' && this.activePatternIndex === 0;

    const minX = isTrexRoarSpikes ? DODGE_BOX_X + 7 : DODGE_BOX_X + 8;
    const maxX = DODGE_BOX_X + DODGE_BOX_W - 8;
    const clampInset = isTrexClamp ? Math.min(10, this.dodgeElapsed * 7.5) : 0;
    const minY = DODGE_BOX_Y + 8 + clampInset;
    const maxY = isTrexGravity
      ? DODGE_BOX_Y + DODGE_BOX_H - 9
      : DODGE_BOX_Y + DODGE_BOX_H - 8 - clampInset;

    const startTickX = this.chickX;
    const startTickY = this.chickY;

    let ix = 0;
    let iy = 0;
    if (this.heldKeys.has('a') || this.heldKeys.has('arrowleft')) ix -= 1;
    if (this.heldKeys.has('d') || this.heldKeys.has('arrowright')) ix += 1;
    if (this.heldKeys.has('w') || this.heldKeys.has('arrowup')) iy -= 1;
    if (this.heldKeys.has('s') || this.heldKeys.has('arrowdown')) iy += 1;

    const chickSpd = this.getPlayerMoveSpeed();
    if (isTrexGravity) {
      // T-REX GIMMICK (Pattern 1): Heavy Prehistoric Gravity + Multi-Flap Jumping!
      if (ix !== 0) {
        this.chickFacingLeft = ix < 0;
        this.chickX = Math.max(minX, Math.min(maxX, this.chickX + ix * chickSpd * dt));
        this.chickStepPhase += dt * 16;
      } else if (this.chickMoveTarget) {
        const dx = this.chickMoveTarget.x - this.chickX;
        if (Math.abs(dx) > 1.5) {
          this.chickFacingLeft = dx < 0;
          const step = Math.min(Math.abs(dx), chickSpd * dt);
          this.chickX = Math.max(minX, Math.min(maxX, this.chickX + Math.sign(dx) * step));
          this.chickStepPhase += dt * 16;
        }
        if (this.chickMoveTarget.y < this.chickY - 10) {
          this.flapChickJump();
        }
      }
      if (
        this.heldKeys.has('w') ||
        this.heldKeys.has('arrowup') ||
        this.heldKeys.has(' ') ||
        this.heldKeys.has('z') ||
        this.heldKeys.has('e')
      ) {
        this.flapChickJump();
      }
      this.chickVelY = Math.min(135, this.chickVelY + 245 * dt);
      this.chickY = Math.max(minY, Math.min(maxY, this.chickY + this.chickVelY * dt));
      if (this.chickY >= maxY && this.chickVelY > 0) {
        this.chickVelY = 0;
      }
    } else if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
      if (Math.abs(ix) > 0.08) this.chickFacingLeft = ix < 0;
      let nextX = this.chickX + ix * chickSpd * dt;
      let nextY = this.chickY + iy * chickSpd * dt;
      if (isSeraphimPortal) {
        // SERAPHIM GIMMICK (Pattern 0): Portal Wraparound Walls!
        let wrapped = false;
        if (nextX < DODGE_BOX_X + 5) {
          nextX = DODGE_BOX_X + DODGE_BOX_W - 7;
          wrapped = true;
        } else if (nextX > DODGE_BOX_X + DODGE_BOX_W - 5) {
          nextX = DODGE_BOX_X + 7;
          wrapped = true;
        }
        if (nextY < DODGE_BOX_Y + 5) {
          nextY = DODGE_BOX_Y + DODGE_BOX_H - 7;
          wrapped = true;
        } else if (nextY > DODGE_BOX_Y + DODGE_BOX_H - 5) {
          nextY = DODGE_BOX_Y + 7;
          wrapped = true;
        }
        if (wrapped) {
          this.portalWarpCount++;
          this.rings.push(
            { x: this.chickX, y: this.chickY, color: '#C084FC', age: 0, lifetime: 0.25, maxR: 11 },
            { x: nextX, y: nextY, color: '#FACC15', age: 0, lifetime: 0.25, maxR: 11 }
          );
        }
        this.chickX = nextX;
        this.chickY = nextY;
      } else {
        this.chickX = Math.max(minX, Math.min(maxX, nextX));
        this.chickY = Math.max(minY, Math.min(maxY, nextY));
      }
      this.chickStepPhase += dt * 16;
    } else if (this.chickMoveTarget) {
      const dx = this.chickMoveTarget.x - this.chickX;
      const dy = this.chickMoveTarget.y - this.chickY;
      const dist = Math.hypot(dx, dy);
      if (dist <= 2) {
        this.chickMoveTarget = null;
      } else {
        const step = Math.min(dist, chickSpd * dt);
        if (Math.abs(dx) > 0.5) this.chickFacingLeft = dx < 0;
        this.chickX = Math.max(minX, Math.min(maxX, this.chickX + (dx / dist) * step));
        this.chickY = Math.max(minY, Math.min(maxY, this.chickY + (dy / dist) * step));
        this.chickStepPhase += dt * 16;
      }
    } else if (isTrexClamp) {
      this.chickY = Math.max(minY, Math.min(maxY, this.chickY));
    }

    this.chickMovedThisTick =
      Math.hypot(this.chickX - startTickX, this.chickY - startTickY) > 0.28;

    if (
      this.room === 'spider_boss' &&
      this.heldTorches > 0 &&
      (this.heldKeys.has('z') ||
        this.heldKeys.has('e') ||
        this.heldKeys.has('f') ||
        this.heldKeys.has(' '))
    ) {
      this.fireChickPelletInBox();
    }

    // Torches ONLY exist inside the Spider Battle Box: collect them as ammo to shoot & slow the mini-spider!
    if (this.room === 'spider_boss') {
      this.torchSpawnTimer -= dt;
      if (this.groundTorches.length < 2 && this.torchSpawnTimer <= 0) {
        this.torchSpawnTimer = 1.25;
        this.spawnPickupInBattleBox();
      }
      for (let i = this.groundTorches.length - 1; i >= 0; i--) {
        const gt = this.groundTorches[i];
        gt.age += dt;
        if (Math.hypot(this.chickX - gt.x, this.chickY - gt.y) <= 10) {
          this.groundTorches.splice(i, 1);
          this.heldTorches++;
          this.rings.push({
            x: gt.x,
            y: gt.y,
            color: '#FACC15',
            age: 0,
            lifetime: 0.3,
            maxR: 12,
          });
          if (this.onButtonPressedSound) this.onButtonPressedSound(1);
          if (this.onStatusChange) this.onStatusChange();
        }
      }
    }

    const enraged = this.bossHp <= this.bossMaxHp * 0.5;

    if (kind === 'seraphim') {
      this.tickSeraphimBoxPatterns(dt, enraged);
    } else if (kind === 'trex') {
      this.tickTrexBoxPatterns(dt, enraged);
    } else if (kind === 'spider') {
      this.tickSpiderBoxPatterns(dt, enraged);
    } else if (kind === 'fairy') {
      this.tickFairyBoxPatterns(dt);
    }

    // Update Box Bullets (including sinusoidal Bone Boomerangs!) + Grazing!
    let wBul = 0;
    for (let i = 0; i < this.boxBullets.length; i++) {
      const b = this.boxBullets[i];
      b.age += dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.waveAmp && b.waveFreq) {
        b.y += Math.cos(b.age * b.waveFreq) * b.waveAmp * dt;
      }
      const d = Math.hypot(b.x - this.chickX, b.y - this.chickY);
      if (d <= b.r + 2.8) {
        this.damageChickInBox(b.damage);
        continue;
      }
      if (d <= b.r + 12.5) {
        this.awardGraze(dt, b.grazed ? 0 : 3.5);
        b.grazed = true;
      }
      if (
        b.age < 4.5 &&
        b.x >= DODGE_BOX_X - 18 &&
        b.x <= DODGE_BOX_X + DODGE_BOX_W + 18 &&
        b.y >= DODGE_BOX_Y - 18 &&
        b.y <= DODGE_BOX_Y + DODGE_BOX_H + 18
      ) {
        this.boxBullets[wBul++] = b;
      }
    }
    this.boxBullets.length = wBul;

    // Update Sweeping / Rotating Lasers inside the Battle Box!
    const laserSlow = kind === 'spider' && this.spiderSlowTimer > 0 ? 0.45 : 1.0;
    let wLas = 0;
    for (let i = 0; i < this.bossLasers.length; i++) {
      const l = this.bossLasers[i];
      l.age += dt;
      if (l.age >= l.telegraphDuration) {
        l.angle += l.sweepVel * laserSlow * dt;
        const ex = l.x1 + Math.cos(l.angle) * l.length;
        const ey = l.y1 + Math.sin(l.angle) * l.length;
        const d = distToSegment2D(this.chickX, this.chickY, l.x1, l.y1, ex, ey);
        if (d <= 4.6) {
          this.damageChickInBox(l.damage);
        } else if (d <= 14) {
          this.awardGraze(dt);
        }
      }
      if (l.age < l.telegraphDuration + l.fireDuration) {
        this.bossLasers[wLas++] = l;
      }
    }
    this.bossLasers.length = wLas;

    this.dodgeTimer -= dt;
    if (this.dodgeTimer <= 0 && !this.completed && !this.playerDefeated) {
      if (this.isFairySelfDestructTurn()) {
        // Survived Black Fairy's 0 HP Final Self-Destruct -> Victory!
        this.fairySelfDestructActive = false;
        this.completed = true;
        this.clearAllBoxHazards();
        this.thrownTorches = [];
        this.clearInputs();
        if (this.onDoorUnlockedSound) this.onDoorUnlockedSound();
        if (this.onBossDefeated) this.onBossDefeated('fairy');
      } else {
        this.endDodgeTurnToMenu();
      }
    }
  }

  // ==================== BALANCED UNIQUE BOSS ATTACK SIGNATURES ====================

  private tickSeraphimBoxPatterns(dt: number, enraged: boolean): void {
    const cx = DODGE_BOX_X + DODGE_BOX_W * 0.5;
    const cy = DODGE_BOX_Y + DODGE_BOX_H * 0.5;

    if (this.activePatternIndex === 0) {
      // SIGNATURE 1: PORTAL WRAP-BOX + CROSSWHEEL (25 DMG) + SPIRAL EYE VOLLEYS (15 DMG)!
      if (
        (this.dodgeElapsed >= 2.6 && this.dodgeElapsed - dt < 2.6) ||
        (this.dodgeElapsed >= 5.0 && this.dodgeElapsed - dt < 5.0)
      ) {
        for (const l of this.bossLasers) l.sweepVel = -l.sweepVel;
        this.rings.push({ x: cx, y: cy, color: '#FACC15', age: 0, lifetime: 0.28, maxR: 20 });
      }
      if (Math.hypot(this.chickX - cx, this.chickY - cy) <= 7.5) {
        this.damageChickInBox(20);
      }
      this.patternTimerA -= dt;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = enraged ? 0.68 : 0.84;
        const base = (this.bossLasers[0]?.angle ?? 0) + this.patternStep++ * 0.36;
        const count = enraged ? 7 : 6;
        const spd = enraged ? 58 : 50;
        for (let k = 0; k < count; k++) {
          const ang = base + (Math.PI * 2 * k) / count;
          this.boxBullets.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 2.5,
            damage: 15,
            color: k % 2 === 0 ? '#FACC15' : '#FB7185',
            coreColor: '#FFFFFF',
            age: 0,
            grazed: false,
          });
        }
      }
      return;
    }

    if (this.activePatternIndex === 1) {
      // SIGNATURE 2: SOLAR ECLIPSE + FEATHER CROSSFIRE (17 DMG) + GAZE RINGS (19 DMG)!
      this.patternTimerA -= dt;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = enraged ? 0.68 : 0.85;
        const stepNum = this.patternStep++;
        const fromLeft = stepNum % 2 === 0;
        const sx = fromLeft ? DODGE_BOX_X + 2 : DODGE_BOX_X + DODGE_BOX_W - 2;
        const vx = fromLeft ? (enraged ? 72 : 64) : -(enraged ? 72 : 64);
        const gapA = stepNum % 5;
        const gapB = (gapA + 2) % 5;
        for (let row = 0; row < 5; row++) {
          if (row === gapA || (!enraged && row === gapB)) continue;
          const ry = DODGE_BOX_Y + 11 + row * 18;
          this.boxBullets.push({
            x: sx,
            y: ry,
            vx,
            vy: 0,
            r: 2.8,
            damage: 17,
            color: '#FB7185',
            coreColor: '#FEF08A',
            age: 0,
            grazed: false,
          });
        }
      }

      this.patternTimerB -= dt;
      if (this.patternTimerB <= 0) {
        this.patternTimerB = enraged ? 1.05 : 1.3;
        this.gazeRings.push({
          x: this.chickX,
          y: this.chickY,
          age: 0,
          telegraphDuration: enraged ? 0.72 : 0.82,
        });
      }

      let wGaze = 0;
      for (let i = 0; i < this.gazeRings.length; i++) {
        const g = this.gazeRings[i];
        g.age += dt;
        if (g.age >= g.telegraphDuration) {
          if (Math.hypot(this.chickX - g.x, this.chickY - g.y) <= 9.0) {
            this.damageChickInBox(19);
          }
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI * 2 * k) / 6 + 0.25;
            this.boxBullets.push({
              x: g.x,
              y: g.y,
              vx: Math.cos(ang) * 58,
              vy: Math.sin(ang) * 58,
              r: 2.5,
              damage: 16,
              color: '#E11D48',
              coreColor: '#FFFFFF',
              age: 0,
              grazed: false,
            });
          }
          continue;
        }
        this.gazeRings[wGaze++] = g;
      }
      this.gazeRings.length = wGaze;
      return;
    }

    // SIGNATURE 3: ORBITING SERAPHIC EYE (21 DMG) + PRISM LATTICE (23 DMG) + EYE BOLTS (15 DMG)!
    const orbitAng = this.dodgeElapsed * 1.65;
    this.singularityX = cx + Math.cos(orbitAng) * 19;
    this.singularityY = cy + Math.sin(orbitAng) * 19;
    const gdx = this.singularityX - this.chickX;
    const gdy = this.singularityY - this.chickY;
    const gd = Math.hypot(gdx, gdy);
    if (gd > 1) {
      const pull = enraged ? 16 : 13;
      this.chickX = Math.max(
        DODGE_BOX_X + 8,
        Math.min(DODGE_BOX_X + DODGE_BOX_W - 8, this.chickX + (gdx / gd) * pull * dt)
      );
      this.chickY = Math.max(
        DODGE_BOX_Y + 8,
        Math.min(DODGE_BOX_Y + DODGE_BOX_H - 8, this.chickY + (gdy / gd) * pull * dt)
      );
    }
    if (this.dodgeElapsed >= 0.75 && gd <= 5.2) {
      this.damageChickInBox(21);
    }

    this.patternTimerA -= dt;
    if (this.patternTimerA <= 0) {
      this.patternTimerA = enraged ? 0.85 : 1.05;
      const step = this.patternStep++;
      const shiftX = (step % 3) * 18;
      const shiftY = ((step + 1) % 3) * 18;
      const tele = enraged ? 0.62 : 0.7;
      this.prismStrips.push(
        {
          axis: 'v',
          pos: DODGE_BOX_X + 20 + shiftX,
          halfWidth: 5.5,
          age: 0,
          telegraphDuration: tele,
          fireDuration: 0.3,
          grazed: false,
        },
        {
          axis: 'v',
          pos: DODGE_BOX_X + DODGE_BOX_W - 20 - ((step % 2) * 16),
          halfWidth: 5.5,
          age: 0,
          telegraphDuration: tele,
          fireDuration: 0.3,
          grazed: false,
        },
        {
          axis: 'h',
          pos: DODGE_BOX_Y + 20 + shiftY,
          halfWidth: 5.5,
          age: 0,
          telegraphDuration: tele,
          fireDuration: 0.3,
          grazed: false,
        }
      );
    }

    this.patternTimerB -= dt;
    if (this.patternTimerB <= 0) {
      this.patternTimerB = enraged ? 0.85 : 1.05;
      const cornerIdx = Math.floor(this.dodgeElapsed * 2.5) % 4;
      const ox = cornerIdx % 2 === 0 ? DODGE_BOX_X + 4 : DODGE_BOX_X + DODGE_BOX_W - 4;
      const oy = cornerIdx < 2 ? DODGE_BOX_Y + 4 : DODGE_BOX_Y + DODGE_BOX_H - 4;
      const aim = Math.atan2(this.chickY - oy, this.chickX - ox);
      const spd = enraged ? 64 : 56;
      this.boxBullets.push({
        x: ox,
        y: oy,
        vx: Math.cos(aim) * spd,
        vy: Math.sin(aim) * spd,
        r: 2.6,
        damage: 15,
        color: '#FACC15',
        coreColor: '#FFFFFF',
        age: 0,
        grazed: false,
      });
    }

    let wPrism = 0;
    for (let i = 0; i < this.prismStrips.length; i++) {
      const ps = this.prismStrips[i];
      ps.age += dt;
      if (ps.age >= ps.telegraphDuration && ps.age < ps.telegraphDuration + ps.fireDuration) {
        const d =
          ps.axis === 'v' ? Math.abs(this.chickX - ps.pos) : Math.abs(this.chickY - ps.pos);
        if (d <= ps.halfWidth + 1.8) {
          this.damageChickInBox(23);
        } else if (d <= ps.halfWidth + 10) {
          this.awardGraze(dt, ps.grazed ? 0 : 4);
          ps.grazed = true;
        }
      }
      if (ps.age < ps.telegraphDuration + ps.fireDuration) {
        this.prismStrips[wPrism++] = ps;
      }
    }
    this.prismStrips.length = wPrism;
  }

  private tickTrexBoxPatterns(dt: number, enraged: boolean): void {
    if (this.activePatternIndex === 0) {
      // SIGNATURE 1 (EASIEST): JAW-CLAMP BONE WALLS + DINO-SIGHT SCAN (13 DMG) + AMBUSH JAWS (16 DMG)!
      if (this.dodgeElapsed >= 0.5) {
        const scanSpd = enraged ? 45 : 37;
        this.dinoScanX += this.dinoScanDir * scanSpd * dt;
        if (this.dinoScanX <= DODGE_BOX_X + 10) {
          this.dinoScanX = DODGE_BOX_X + 10;
          this.dinoScanDir = 1;
        } else if (this.dinoScanX >= DODGE_BOX_X + DODGE_BOX_W - 10) {
          this.dinoScanX = DODGE_BOX_X + DODGE_BOX_W - 10;
          this.dinoScanDir = -1;
        }
        if (Math.abs(this.chickX - this.dinoScanX) <= 4.2 && this.chickMovedThisTick) {
          this.damageChickInBox(13);
        }
      }

      this.patternTimerA -= dt;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = enraged ? 1.45 : 1.7;
        const side = this.patternStep++ % 4;
        const horiz = side % 2 === 0;
        const dir: 1 | -1 = side === 0 || side === 3 ? -1 : 1;
        const clampPad = 22;
        const lanePos = horiz
          ? Math.max(DODGE_BOX_Y + clampPad, Math.min(DODGE_BOX_Y + DODGE_BOX_H - clampPad, this.chickY))
          : Math.max(DODGE_BOX_X + 18, Math.min(DODGE_BOX_X + DODGE_BOX_W - 18, this.chickX));
        this.trexJawCharges.push({
          axis: horiz ? 'h' : 'v',
          lanePos,
          dir,
          progress: -18,
          age: 0,
          telegraphDuration: enraged ? 0.8 : 0.9,
          grazed: false,
        });
      }
    } else if (this.activePatternIndex === 1) {
      // SIGNATURE 2 (EASIEST): HEAVY GRAVITY + QUAKE FLOOR SPIKES (14 DMG) + FALLING FOSSILS (9 DMG)!
      this.patternTimerA -= dt;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = enraged ? 2.1 : 2.45;
        this.quakeHazards.push({
          age: 0,
          telegraphDuration: 0.9,
          activeDuration: 0.45,
        });
      }
      this.patternTimerB -= dt;
      if (this.patternTimerB <= 0) {
        this.patternTimerB = enraged ? 0.7 : 0.86;
        const rx = DODGE_BOX_X + 14 + Math.random() * (DODGE_BOX_W - 28);
        this.boxBullets.push({
          x: rx,
          y: DODGE_BOX_Y + 2,
          vx: (Math.random() - 0.5) * 6,
          vy: enraged ? 46 : 39,
          r: 2.5,
          damage: 9,
          color: '#E2E8F0',
          coreColor: '#F59E0B',
          age: 0,
          grazed: false,
          spinBone: true,
        });
      }

      let wQuake = 0;
      for (let i = 0; i < this.quakeHazards.length; i++) {
        const q = this.quakeHazards[i];
        const wasTele = q.age < q.telegraphDuration;
        q.age += dt;
        if (wasTele && q.age >= q.telegraphDuration) {
          this.shakeTimer = 0.14;
        }
        if (q.age >= q.telegraphDuration && q.age < q.telegraphDuration + q.activeDuration) {
          if (this.chickY >= DODGE_BOX_Y + DODGE_BOX_H - 13) {
            this.damageChickInBox(14);
          } else if (this.chickY >= DODGE_BOX_Y + DODGE_BOX_H - 22) {
            this.awardGraze(dt);
          }
        }
        if (q.age < q.telegraphDuration + q.activeDuration) {
          this.quakeHazards[wQuake++] = q;
        }
      }
      this.quakeHazards.length = wQuake;
    } else {
      // SIGNATURE 3 (EASIEST): ROAR GALE + LEFT SPIKES (12 DMG) + BONE BOOMERANGS (11 DMG)!
      this.trexPhase = 'roar';
      this.chickX = Math.max(DODGE_BOX_X + 7, this.chickX - (enraged ? 16 : 13) * dt);
      if (this.chickX <= DODGE_BOX_X + 8.0) {
        this.damageChickInBox(12);
      }

      this.patternTimerA -= dt;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = enraged ? 0.92 : 1.12;
        const sy = DODGE_BOX_Y + 20 + ((this.patternStep++ * 29) % (DODGE_BOX_H - 40));
        this.boxBullets.push({
          x: DODGE_BOX_X + DODGE_BOX_W - 2,
          y: sy,
          vx: enraged ? -48 : -41,
          vy: 0,
          r: 2.5,
          damage: 11,
          color: '#E2E8F0',
          coreColor: '#FFFFFF',
          age: 0,
          grazed: false,
          waveAmp: 14,
          waveFreq: 4.0,
          spinBone: true,
        });
      }

      this.patternTimerB -= dt;
      if (this.patternTimerB <= 0) {
        this.patternTimerB = 3.0;
        this.trexJawCharges.push({
          axis: 'h',
          lanePos: this.chickY,
          dir: -1,
          progress: -18,
          age: 0,
          telegraphDuration: 0.9,
          grazed: false,
        });
      }
    }

    // Advance any active T-Rex Jaw Charges
    let anyCharging = false;
    let anyRoaring = this.activePatternIndex === 2;
    let wJaw = 0;
    for (let i = 0; i < this.trexJawCharges.length; i++) {
      const jc = this.trexJawCharges[i];
      jc.age += dt;
      const span = jc.axis === 'h' ? DODGE_BOX_W : DODGE_BOX_H;
      if (jc.age < jc.telegraphDuration) {
        anyRoaring = true;
      } else {
        anyCharging = true;
        const chargeSpd = enraged ? 142 : 126;
        jc.progress += chargeSpd * dt;

        const jx =
          jc.axis === 'h'
            ? jc.dir < 0
              ? DODGE_BOX_X + DODGE_BOX_W - jc.progress
              : DODGE_BOX_X + jc.progress
            : jc.lanePos;
        const jy =
          jc.axis === 'h'
            ? jc.lanePos
            : jc.dir > 0
            ? DODGE_BOX_Y + jc.progress
            : DODGE_BOX_Y + DODGE_BOX_H - jc.progress;

        const dx = Math.abs(this.chickX - jx);
        const dy = Math.abs(this.chickY - jy);
        if (dx <= 9.5 && dy <= 7.5) {
          this.damageChickInBox(16);
        } else if (dx <= 20 && dy <= 17) {
          this.awardGraze(dt, jc.grazed ? 0 : 6);
          jc.grazed = true;
        }

        if (jc.progress >= span + 14) {
          this.shakeTimer = 0.1;
          continue;
        }
      }
      this.trexJawCharges[wJaw++] = jc;
    }
    this.trexJawCharges.length = wJaw;
    this.trexPhase = anyCharging ? 'charge' : anyRoaring ? 'roar' : 'stalk';
  }

  private getEqualizerBarHeights(colIdx: number): { topH: number; botH: number } {
    const wave = Math.sin(this.dodgeElapsed * 2.8 + colIdx * 0.82);
    const centerOffset = wave * 16; // Balanced undulating safe channel!
    const safeGap = 56;
    const midY = DODGE_BOX_H * 0.5 + centerOffset;
    const topH = Math.max(4, Math.round(midY - safeGap * 0.5));
    const botH = Math.max(4, Math.round(DODGE_BOX_H - (midY + safeGap * 0.5)));
    return { topH, botH };
  }

  private tickSpiderBoxPatterns(dt: number, enraged: boolean): void {
    this.spiderBootTimer = Math.max(0, this.spiderBootTimer - dt);

    // 1. Update Fired Torch Shots -> Home onto Chasing Mini-Spider to SLOW it down (0 damage)!
    let wShot = 0;
    for (let i = 0; i < this.chickShots.length; i++) {
      const cs = this.chickShots[i];
      cs.age += dt;
      const hdx = this.boxSpiderX - cs.x;
      const hdy = this.boxSpiderY - cs.y;
      const hd = Math.max(1, Math.hypot(hdx, hdy));
      const spd = 250;
      cs.vx = (hdx / hd) * spd;
      cs.vy = (hdy / hd) * spd;
      cs.x += cs.vx * dt;
      cs.y += cs.vy * dt;
      if (Math.hypot(cs.x - this.boxSpiderX, cs.y - this.boxSpiderY) <= 12) {
        this.spiderSlowTimer = 4.0;
        this.rings.push({
          x: this.boxSpiderX,
          y: this.boxSpiderY,
          color: '#22D3EE',
          age: 0,
          lifetime: 0.35,
          maxR: 14,
        });
        continue;
      }
      if (
        cs.age < 1.2 &&
        cs.x >= DODGE_BOX_X &&
        cs.x <= DODGE_BOX_X + DODGE_BOX_W &&
        cs.y >= DODGE_BOX_Y &&
        cs.y <= DODGE_BOX_Y + DODGE_BOX_H
      ) {
        this.chickShots[wShot++] = cs;
      }
    }
    this.chickShots.length = wShot;

    // 2. Chasing Robot Spider inside the Battle Box (13 DMG bite, slowed by Torches!)
    if (this.spiderBootTimer <= 0) {
      const dx = this.chickX - this.boxSpiderX;
      const dy = this.chickY - this.boxSpiderY;
      const dist = Math.hypot(dx, dy);
      const spd = this.getSpiderCurrentSpeed();
      if (dist > 1) {
        this.boxSpiderX = Math.max(
          DODGE_BOX_X + 10,
          Math.min(DODGE_BOX_X + DODGE_BOX_W - 10, this.boxSpiderX + (dx / dist) * spd * dt)
        );
        this.boxSpiderY = Math.max(
          DODGE_BOX_Y + 10,
          Math.min(DODGE_BOX_Y + DODGE_BOX_H - 10, this.boxSpiderY + (dy / dist) * spd * dt)
        );
      }

      const touchDist = Math.hypot(this.chickX - this.boxSpiderX, this.chickY - this.boxSpiderY);
      if (touchDist <= 8.2) {
        const hadInvuln = this.playerInvuln > 0;
        this.damageChickInBox(13);
        if (!hadInvuln && dist > 0.5) {
          this.boxSpiderX = Math.max(
            DODGE_BOX_X + 10,
            Math.min(DODGE_BOX_X + DODGE_BOX_W - 10, this.boxSpiderX - (dx / dist) * 26)
          );
          this.boxSpiderY = Math.max(
            DODGE_BOX_Y + 10,
            Math.min(DODGE_BOX_Y + DODGE_BOX_H - 10, this.boxSpiderY - (dy / dist) * 26)
          );
        }
      } else if (touchDist <= 16) {
        this.awardGraze(dt);
      }
    }

    const slowRate = this.spiderSlowTimer > 0 ? 0.55 : 1.0;

    if (this.activePatternIndex === 0) {
      // SIGNATURE 1: GLIDING BOX + DIAGONAL X-MATRIX SYNTH LASERS (21 DMG)!
      this.patternTimerA -= dt * slowRate;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = enraged ? 1.65 : 2.05;
        const topCorner = this.patternStep++ % 2 === 0;
        const ly = topCorner ? DODGE_BOX_Y + 4 : DODGE_BOX_Y + DODGE_BOX_H - 4;
        const aim = Math.atan2(this.chickY - ly, this.chickX - (DODGE_BOX_X + DODGE_BOX_W));
        this.bossLasers.push({
          x1: DODGE_BOX_X + DODGE_BOX_W,
          y1: ly,
          angle: aim,
          sweepVel: topCorner ? 0.24 : -0.24,
          length: 190,
          damage: 21,
          age: 0,
          telegraphDuration: 0.85,
          fireDuration: 0.6,
        });
      }
    } else if (this.activePatternIndex === 1) {
      // SIGNATURE 2: ELASTIC SILK TETHER + ELECTRO-WEBS (15 DMG) + LASER (21 DMG)!
      const cx = DODGE_BOX_X + DODGE_BOX_W * 0.5;
      const cy = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
      if (this.spiderSlowTimer <= 0) {
        const tdx = cx - this.chickX;
        const tdy = cy - this.chickY;
        const td = Math.hypot(tdx, tdy);
        if (td > 4) {
          const pullSpd = enraged ? 19 : 16;
          this.chickX = Math.max(
            DODGE_BOX_X + 8,
            Math.min(DODGE_BOX_X + DODGE_BOX_W - 8, this.chickX + (tdx / td) * pullSpd * dt)
          );
          this.chickY = Math.max(
            DODGE_BOX_Y + 8,
            Math.min(DODGE_BOX_Y + DODGE_BOX_H - 8, this.chickY + (tdy / td) * pullSpd * dt)
          );
        }
      }

      this.patternTimerA -= dt * slowRate;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = enraged ? 1.55 : 1.85;
        this.cyberWebs.push({
          x: Math.max(DODGE_BOX_X + 18, Math.min(DODGE_BOX_X + DODGE_BOX_W - 18, this.chickX)),
          y: Math.max(DODGE_BOX_Y + 18, Math.min(DODGE_BOX_Y + DODGE_BOX_H - 18, this.chickY)),
          r: 14,
          age: 0,
          telegraphDuration: 0.85,
          activeDuration: 1.4,
        });
      }
      this.patternTimerB -= dt * slowRate;
      if (this.patternTimerB <= 0) {
        this.patternTimerB = 2.0;
        const aim = Math.atan2(this.chickY - this.boxSpiderY, this.chickX - this.boxSpiderX);
        this.bossLasers.push({
          x1: DODGE_BOX_X + DODGE_BOX_W,
          y1: this.boxSpiderY,
          angle: Math.atan2(this.chickY - this.boxSpiderY, this.chickX - (DODGE_BOX_X + DODGE_BOX_W)),
          sweepVel: aim >= 0 ? 0.18 : -0.18,
          length: 180,
          damage: 21,
          age: 0,
          telegraphDuration: 0.85,
          fireDuration: 0.5,
        });
      }

      let wWeb = 0;
      for (let i = 0; i < this.cyberWebs.length; i++) {
        const cw = this.cyberWebs[i];
        cw.age += dt;
        if (cw.age >= cw.telegraphDuration && cw.age < cw.telegraphDuration + cw.activeDuration) {
          const d = Math.hypot(this.chickX - cw.x, this.chickY - cw.y);
          if (d <= cw.r) {
            this.damageChickInBox(15);
          } else if (d <= cw.r + 9) {
            this.awardGraze(dt);
          }
        }
        if (cw.age < cw.telegraphDuration + cw.activeDuration) {
          this.cyberWebs[wWeb++] = cw;
        }
      }
      this.cyberWebs.length = wWeb;
    } else {
      // SIGNATURE 3: SYNTHWAVE EQUALIZER WALLS (17 DMG) + OPTIC LASER (21 DMG)!
      if (this.dodgeElapsed >= 0.65) {
        const colW = (DODGE_BOX_W - 4) / 6;
        const colIdx = Math.max(0, Math.min(5, Math.floor((this.chickX - (DODGE_BOX_X + 2)) / colW)));
        const { topH, botH } = this.getEqualizerBarHeights(colIdx);
        if (
          this.chickY <= DODGE_BOX_Y + 2 + topH + 1.5 ||
          this.chickY >= DODGE_BOX_Y + DODGE_BOX_H - 2 - botH - 1.5
        ) {
          this.damageChickInBox(17);
        }
      }

      this.patternTimerA -= dt * slowRate;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = 2.05;
        const ly = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
        const aim = Math.atan2(this.chickY - ly, this.chickX - (DODGE_BOX_X + DODGE_BOX_W));
        this.bossLasers.push({
          x1: DODGE_BOX_X + DODGE_BOX_W,
          y1: ly,
          angle: aim,
          sweepVel: 0.18,
          length: 180,
          damage: 21,
          age: 0,
          telegraphDuration: 0.85,
          fireDuration: 0.5,
        });
      }
    }
  }

  private tickFairyBoxPatterns(dt: number): void {
    const cx = DODGE_BOX_X + DODGE_BOX_W * 0.5;
    const cy = DODGE_BOX_Y + DODGE_BOX_H * 0.5;

    // ==================== 0 HP FINAL SELF-DESTRUCT ATTACK (HEAVY DMG: 33..45, NOT 1-SHOT!) ====================
    if (this.isFairySelfDestructTurn()) {
      // Reverse the 4-spoke Meltdown Crosswheel midway through!
      if (this.dodgeElapsed >= 3.2 && this.dodgeElapsed - dt < 3.2) {
        for (const l of this.bossLasers) l.sweepVel = -0.7;
        this.rings.push({ x: cx, y: cy, color: '#F43F5E', age: 0, lifetime: 0.32, maxR: 24 });
      }
      if (this.dodgeElapsed >= 0.85 && Math.hypot(this.chickX - cx, this.chickY - cy) <= 8.0) {
        this.damageChickInBox(45);
      }

      // Balanced 8-Way Cursed Black-Flame Spiral Volleys (33 DMG)!
      this.patternTimerA -= dt;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = 0.78;
        const step = this.patternStep++;
        const base = (this.bossLasers[0]?.angle ?? 0) + step * 0.32;
        const count = 8;
        const spd = 52;
        for (let k = 0; k < count; k++) {
          const ang = base + (Math.PI * 2 * k) / count;
          this.boxBullets.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 2.6,
            damage: 33,
            color: k % 2 === 0 ? '#F43F5E' : '#C084FC',
            coreColor: '#09090B',
            age: 0,
            grazed: false,
          });
        }
      }

      // Telegraphed Outer Abyssal Rift Strips (41 DMG) + Shadow Fang Rings (37 DMG)!
      this.patternTimerB -= dt;
      if (this.patternTimerB <= 0) {
        this.patternTimerB = 1.5;
        if (Math.floor(this.dodgeElapsed) % 2 === 0) {
          this.prismStrips.push(
            {
              axis: 'v',
              pos: DODGE_BOX_X + 19,
              halfWidth: 5.5,
              age: 0,
              telegraphDuration: 0.78,
              fireDuration: 0.28,
              grazed: false,
            },
            {
              axis: 'v',
              pos: DODGE_BOX_X + DODGE_BOX_W - 19,
              halfWidth: 5.5,
              age: 0,
              telegraphDuration: 0.78,
              fireDuration: 0.28,
              grazed: false,
            }
          );
        } else {
          this.gazeRings.push({
            x: this.chickX,
            y: this.chickY,
            age: 0,
            telegraphDuration: 0.85,
          });
        }
      }

      this.advanceFairyStripsAndRings(dt, true);
      return;
    }

    // ==================== NORMAL GIANT BLACK DRAGON GIMMICKS (17..27 DMG) ====================
    if (this.activePatternIndex === 0) {
      // GIMMICK 1: Reversing Dragon Wing-Gust + Cursed Fireballs (17 DMG) + Breath Lasers (27 DMG)!
      const wingDir = Math.floor(this.dodgeElapsed / 2.1) % 2 === 0 ? -1 : 1;
      this.chickX = Math.max(
        DODGE_BOX_X + 8,
        Math.min(DODGE_BOX_X + DODGE_BOX_W - 8, this.chickX + wingDir * 15 * dt)
      );

      this.patternTimerA -= dt;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = 0.74;
        const step = this.patternStep++;
        const sy = DODGE_BOX_Y + 15 + ((step * 25) % (DODGE_BOX_H - 30));
        this.boxBullets.push({
          x: DODGE_BOX_X + DODGE_BOX_W - 2,
          y: sy,
          vx: -56,
          vy: 0,
          r: 2.6,
          damage: 17,
          color: '#A855F7',
          coreColor: '#09090B',
          age: 0,
          grazed: false,
          waveAmp: 14,
          waveFreq: 4.2,
        });
      }

      this.patternTimerB -= dt;
      if (this.patternTimerB <= 0) {
        this.patternTimerB = 1.95;
        const top = Math.floor(this.dodgeElapsed) % 2 === 0;
        const ly = top ? DODGE_BOX_Y + 6 : DODGE_BOX_Y + DODGE_BOX_H - 6;
        const aim = Math.atan2(this.chickY - ly, this.chickX - (DODGE_BOX_X + DODGE_BOX_W));
        this.bossLasers.push({
          x1: DODGE_BOX_X + DODGE_BOX_W,
          y1: ly,
          angle: aim,
          sweepVel: top ? 0.2 : -0.2,
          length: 190,
          damage: 27,
          age: 0,
          telegraphDuration: 0.85,
          fireDuration: 0.55,
        });
      }
      return;
    }

    if (this.activePatternIndex === 1) {
      // GIMMICK 2: Contracting Fairy-Fire Cage (21 DMG) + Shadow Fang Rings (23 DMG) + Bolts (19 DMG)!
      const cageInset = Math.round(3 + (0.5 - 0.5 * Math.cos(this.dodgeElapsed * 1.9)) * 8);
      if (
        this.dodgeElapsed >= 0.6 &&
        (this.chickX <= DODGE_BOX_X + 2 + cageInset ||
          this.chickX >= DODGE_BOX_X + DODGE_BOX_W - 2 - cageInset ||
          this.chickY <= DODGE_BOX_Y + 2 + cageInset ||
          this.chickY >= DODGE_BOX_Y + DODGE_BOX_H - 2 - cageInset)
      ) {
        this.damageChickInBox(21);
      }

      this.patternTimerA -= dt;
      if (this.patternTimerA <= 0) {
        this.patternTimerA = 1.2;
        this.gazeRings.push({
          x: this.chickX,
          y: this.chickY,
          age: 0,
          telegraphDuration: 0.8,
        });
      }

      this.patternTimerB -= dt;
      if (this.patternTimerB <= 0) {
        this.patternTimerB = 0.9;
        const ang = Math.atan2(this.chickY - (DODGE_BOX_Y + 4), this.chickX - cx);
        this.boxBullets.push({
          x: cx + ((this.patternStep++ % 3) - 1) * 26,
          y: DODGE_BOX_Y + 4,
          vx: Math.cos(ang) * 54,
          vy: Math.sin(ang) * 54,
          r: 2.6,
          damage: 19,
          color: '#E879F9',
          coreColor: '#09090B',
          age: 0,
          grazed: false,
        });
      }

      this.advanceFairyStripsAndRings(dt, false);
      return;
    }

    // GIMMICK 3: Swaying Abyssal Box + Dual Void Orbs (22 DMG) + Claw Rift Strips (25 DMG)!
    const ang = this.dodgeElapsed * 1.65;
    const orb1X = cx + Math.cos(ang) * 24;
    const orb1Y = cy + Math.sin(ang) * 20;
    const orb2X = cx - Math.cos(ang) * 24;
    const orb2Y = cy - Math.sin(ang) * 20;
    this.singularityX = orb1X;
    this.singularityY = orb1Y;

    for (const [ox, oy] of [
      [orb1X, orb1Y],
      [orb2X, orb2Y],
    ]) {
      const dx = ox - this.chickX;
      const dy = oy - this.chickY;
      const d = Math.hypot(dx, dy);
      if (d > 1) {
        this.chickX = Math.max(
          DODGE_BOX_X + 8,
          Math.min(DODGE_BOX_X + DODGE_BOX_W - 8, this.chickX + (dx / d) * 9.5 * dt)
        );
        this.chickY = Math.max(
          DODGE_BOX_Y + 8,
          Math.min(DODGE_BOX_Y + DODGE_BOX_H - 8, this.chickY + (dy / d) * 9.5 * dt)
        );
      }
      if (this.dodgeElapsed >= 0.75 && d <= 5.2) {
        this.damageChickInBox(22);
      }
    }

    this.patternTimerA -= dt;
    if (this.patternTimerA <= 0) {
      this.patternTimerA = 1.05;
      const step = this.patternStep++;
      const shiftX = (step % 3) * 20;
      const shiftY = ((step + 1) % 3) * 18;
      this.prismStrips.push(
        {
          axis: 'v',
          pos: DODGE_BOX_X + 24 + shiftX,
          halfWidth: 5.5,
          age: 0,
          telegraphDuration: 0.7,
          fireDuration: 0.28,
          grazed: false,
        },
        {
          axis: 'h',
          pos: DODGE_BOX_Y + 22 + shiftY,
          halfWidth: 5.5,
          age: 0,
          telegraphDuration: 0.7,
          fireDuration: 0.28,
          grazed: false,
        }
      );
    }

    this.advanceFairyStripsAndRings(dt, false);
  }

  private advanceFairyStripsAndRings(dt: number, isFinale: boolean): void {
    let wGaze = 0;
    for (let i = 0; i < this.gazeRings.length; i++) {
      const g = this.gazeRings[i];
      g.age += dt;
      if (g.age >= g.telegraphDuration) {
        if (Math.hypot(this.chickX - g.x, this.chickY - g.y) <= 8.8) {
          this.damageChickInBox(isFinale ? 37 : 23);
        }
        const spokes = 6;
        for (let k = 0; k < spokes; k++) {
          const ang = (Math.PI * 2 * k) / spokes + 0.25;
          this.boxBullets.push({
            x: g.x,
            y: g.y,
            vx: Math.cos(ang) * (isFinale ? 54 : 56),
            vy: Math.sin(ang) * (isFinale ? 54 : 56),
            r: 2.5,
            damage: isFinale ? 33 : 19,
            color: isFinale ? '#F43F5E' : '#C084FC',
            coreColor: '#09090B',
            age: 0,
            grazed: false,
          });
        }
        continue;
      }
      this.gazeRings[wGaze++] = g;
    }
    this.gazeRings.length = wGaze;

    let wPrism = 0;
    for (let i = 0; i < this.prismStrips.length; i++) {
      const ps = this.prismStrips[i];
      ps.age += dt;
      if (ps.age >= ps.telegraphDuration && ps.age < ps.telegraphDuration + ps.fireDuration) {
        const d =
          ps.axis === 'v' ? Math.abs(this.chickX - ps.pos) : Math.abs(this.chickY - ps.pos);
        if (d <= ps.halfWidth + 1.8) {
          this.damageChickInBox(isFinale ? 41 : 25);
        } else if (d <= ps.halfWidth + 10) {
          this.awardGraze(dt);
          ps.grazed = true;
        }
      }
      if (ps.age < ps.telegraphDuration + ps.fireDuration) {
        this.prismStrips[wPrism++] = ps;
      }
    }
    this.prismStrips.length = wPrism;
  }

  public tick(dtSec: number): void {
    const dt = Math.max(0.001, Math.min(0.08, dtSec));

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.isBossMode()) {
      this.tickBossBattle(dt);
      this.tickPopupsAndRings(dt);
      return;
    }

    if (this.room === 'beach') {
      if (this.isDoorUnlocked() && this.rockSlideProgress < 1) {
        this.rockSlideProgress = Math.min(1, this.rockSlideProgress + dt * 1.25);
      }
      for (const b of this.buttons) {
        if (b.pressAnim > 0) {
          b.pressAnim = Math.max(0, b.pressAnim - dt * 3.2);
        }
      }
    }

    if (!this.keypadOpen && !this.completed && !this.playerDefeated) {
      let ix = 0;
      let iy = 0;
      if (this.heldKeys.has('a') || this.heldKeys.has('arrowleft')) ix -= 1;
      if (this.heldKeys.has('d') || this.heldKeys.has('arrowright')) ix += 1;
      if (this.heldKeys.has('w') || this.heldKeys.has('arrowup')) iy -= 1;
      if (this.heldKeys.has('s') || this.heldKeys.has('arrowdown')) iy += 1;

      const speed = 84;
      if (ix !== 0 || iy !== 0) {
        const len = Math.hypot(ix, iy);
        ix /= len;
        iy /= len;
        if (Math.abs(ix) > 0.08) this.facingLeft = ix < 0;
        const next = this.resolveCollisions(
          this.playerX + ix * speed * dt,
          this.playerY + iy * speed * dt
        );
        this.playerX = next.x;
        this.playerY = next.y;
        this.walkPhase += dt * 12;
      } else if (this.moveTarget) {
        const dx = this.moveTarget.x - this.playerX;
        const dy = this.moveTarget.y - this.playerY;
        const dist = Math.hypot(dx, dy);
        if (dist <= 2.5) {
          this.moveTarget = null;
        } else {
          const step = Math.min(dist, speed * dt);
          if (Math.abs(dx) > 1) this.facingLeft = dx < 0;
          const prevX = this.playerX;
          const prevY = this.playerY;
          const next = this.resolveCollisions(
            this.playerX + (dx / dist) * step,
            this.playerY + (dy / dist) * step
          );
          this.playerX = next.x;
          this.playerY = next.y;
          this.walkPhase += dt * 12;
          if (Math.hypot(this.playerX - prevX, this.playerY - prevY) < 0.1) {
            this.moveTarget = null;
          }
        }
      }

      if (this.room === 'beach') {
        for (let i = 0; i < this.buttons.length; i++) {
          const b = this.buttons[i];
          if (!b.pressed && Math.hypot(this.playerX - b.x, this.playerY - b.y) <= 11) {
            this.pressButtonByIndex(i);
          }
        }
        if (
          this.isDoorPassable() &&
          Math.abs(this.playerX - 210) <= 12 &&
          this.playerY <= 43
        ) {
          this.enterCaveRoom();
          return;
        }
      } else if (this.room === 'cave') {
        if (this.playerY >= 156) {
          this.exitCaveToBeach();
          return;
        }
        const kpDist = Math.hypot(this.playerX - 130, this.playerY - 84);
        if (kpDist > 22) {
          this.keypadAutoArmed = true;
        } else if (this.keypadAutoArmed && kpDist <= 14) {
          this.keypadAutoArmed = false;
          this.setKeypadOpen(true);
          if (this.onOpenKeypad) this.onOpenKeypad();
        }
      }
    }

    if (this.room === 'beach') {
      const targetCamX = Math.max(
        0,
        Math.min(BEACH_W - PUZZLE_CANVAS_W, this.playerX - PUZZLE_CANVAS_W * 0.5)
      );
      const targetCamY = Math.max(
        0,
        Math.min(BEACH_H - PUZZLE_CANVAS_H, this.playerY - PUZZLE_CANVAS_H * 0.54)
      );
      const lerp = Math.min(1, dt * 10);
      this.camX += (targetCamX - this.camX) * lerp;
      this.camY += (targetCamY - this.camY) * lerp;
    } else {
      this.camX = 0;
      this.camY = 0;
    }

    this.tickPopupsAndRings(dt);
  }

  private tickPopupsAndRings(dt: number): void {
    let wPop = 0;
    for (let i = 0; i < this.popups.length; i++) {
      const p = this.popups[i];
      p.age += dt;
      if (p.age < p.lifetime) {
        p.y -= dt * 14;
        this.popups[wPop++] = p;
      }
    }
    this.popups.length = wPop;

    let wRing = 0;
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      r.age += dt;
      if (r.age < r.lifetime) {
        this.rings[wRing++] = r;
      }
    }
    this.rings.length = wRing;
  }

  // ==================== PIXEL ART RENDERING ====================

  private sideShift(worldX: number): number {
    const center = this.camX + PUZZLE_CANVAS_W * 0.5;
    return Math.max(-3, Math.min(3, Math.round((worldX - center) * 0.03)));
  }

  private drawTinyYellowChick(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    facingLeft: boolean,
    nowSec: number,
    inBox: boolean
  ): void {
    if (inBox && this.playerInvuln > 0 && Math.floor(nowSec * 18) % 2 === 1) {
      return;
    }
    const x = Math.round(cx);
    const y = Math.round(cy);

    if (inBox && this.chickGrazeFlash > 0) {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 6, y - 6, 12, 12);
    }

    ctx.save();
    ctx.translate(x, y);
    if (facingLeft) {
      ctx.scale(-1, 1);
    }

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(-3, -4, 6, 8);
    ctx.fillRect(-4, -3, 8, 6);

    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2, -3, 4, 6);
    ctx.fillRect(-3, -2, 6, 4);
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(-2, -3, 3, 2);
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(-2, 2, 4, 1);

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(1, -2, 1, 2);

    ctx.fillStyle = '#F97316';
    ctx.fillRect(4, -1, 2, 2);

    const step = inBox && Math.sin(this.chickStepPhase) > 0.25 ? 1 : 0;
    ctx.fillStyle = '#FB923C';
    ctx.fillRect(-2, 4 - step, 1, 1);
    ctx.fillRect(1, 4, 1, 1);

    ctx.restore();
  }

  private drawPixelTorchSprite(
    ctx: CanvasRenderingContext2D,
    tx: number,
    ty: number,
    nowSec: number,
    seed = 0
  ): void {
    const flick = Math.floor(nowSec * 10 + seed) % 2 === 0;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(tx - 2, ty - 1, 4, 7);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(tx - 1, ty, 2, 5);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(tx - 3, ty - 6, 6, 5);
    ctx.fillStyle = flick ? '#F97316' : '#EA580C';
    ctx.fillRect(tx - 2, ty - 5, 4, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(tx - 1, ty - (flick ? 6 : 5), 2, 3);
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(tx - 1, ty - 4, 2, 1);
  }

  private drawPixelBoneSpearSprite(ctx: CanvasRenderingContext2D, sx: number, sy: number): void {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(sx - 2, sy - 5, 4, 10);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(sx - 1, sy - 1, 2, 5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(sx - 2, sy - 5, 4, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 1, sy - 5, 2, 2);
  }

  private drawPixelShockBoltSprite(
    ctx: CanvasRenderingContext2D,
    bx: number,
    by: number,
    nowSec: number,
    seed = 0
  ): void {
    const pulse = Math.floor(nowSec * 10 + seed) % 2 === 0;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(bx - 3, by - 3, 6, 6);
    ctx.fillStyle = pulse ? '#0284C7' : '#EC4899';
    ctx.fillRect(bx - 2, by - 2, 4, 4);
    ctx.fillStyle = '#67E8F9';
    ctx.fillRect(bx - 1, by - 1, 2, 2);
  }

  private drawMiniChasingSpiderInBox(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const sx = Math.round(this.boxSpiderX);
    const sy = Math.round(this.boxSpiderY);
    const slowed = this.spiderSlowTimer > 0;
    const legWiggle = Math.floor(nowSec * (slowed ? 5 : 16)) % 2;

    ctx.fillStyle = slowed ? '#67E8F9' : '#EC4899';
    for (let i = -1; i <= 1; i++) {
      const ly = sy + i * 3;
      ctx.fillRect(sx - 8, ly + (i % 2 === 0 ? legWiggle : -legWiggle), 3, 1);
      ctx.fillRect(sx + 5, ly + (i % 2 === 0 ? -legWiggle : legWiggle), 3, 1);
    }

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(sx - 5, sy - 5, 10, 10);
    ctx.fillStyle = slowed ? '#0284C7' : '#334155';
    ctx.fillRect(sx - 4, sy - 4, 8, 8);
    ctx.fillStyle = slowed ? '#67E8F9' : '#EF4444';
    ctx.fillRect(sx - 3, sy, 2, 2);
    ctx.fillRect(sx + 1, sy, 2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 1, sy - 2, 2, 2);

    if (slowed && Math.floor(nowSec * 12) % 2 === 0) {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx - 6, sy - 6, 12, 12);
    }
  }

  private drawChargingTrexJawsInBox(
    ctx: CanvasRenderingContext2D,
    jc: TrexBoxJawCharge,
    nowSec: number
  ): void {
    if (jc.age < jc.telegraphDuration) {
      const blink = Math.floor(nowSec * 18) % 2 === 0;
      ctx.fillStyle = blink ? 'rgba(239, 68, 68, 0.28)' : 'rgba(250, 204, 21, 0.16)';
      ctx.strokeStyle = blink ? '#EF4444' : '#FACC15';
      ctx.lineWidth = 1;
      if (jc.axis === 'h') {
        const y0 = Math.round(jc.lanePos) - 10;
        ctx.fillRect(DODGE_BOX_X + 2, y0, DODGE_BOX_W - 4, 20);
        ctx.strokeRect(DODGE_BOX_X + 2.5, y0 + 0.5, DODGE_BOX_W - 5, 19);
      } else {
        const x0 = Math.round(jc.lanePos) - 10;
        ctx.fillRect(x0, DODGE_BOX_Y + 2, 20, DODGE_BOX_H - 4);
        ctx.strokeRect(x0 + 0.5, DODGE_BOX_Y + 2.5, 19, DODGE_BOX_H - 5);
      }
      return;
    }

    const jx =
      jc.axis === 'h'
        ? Math.round(
            jc.dir < 0 ? DODGE_BOX_X + DODGE_BOX_W - jc.progress : DODGE_BOX_X + jc.progress
          )
        : Math.round(jc.lanePos);
    const jy =
      jc.axis === 'h'
        ? Math.round(jc.lanePos)
        : Math.round(
            jc.dir > 0 ? DODGE_BOX_Y + jc.progress : DODGE_BOX_Y + DODGE_BOX_H - jc.progress
          );
    const snap = (Math.floor(nowSec * 22) % 2) * 3;

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(jx - 11, jy - 9 - snap, 22, 8);
    ctx.fillRect(jx - 10, jy + 1 + snap, 20, 7);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(jx - 10, jy - 8 - snap, 20, 6);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(jx - 9, jy + 2 + snap, 18, 5);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(jx - 4, jy - 6 - snap, 3, 2);
    ctx.fillStyle = '#FFFFFF';
    for (let tx = -8; tx <= 6; tx += 4) {
      ctx.fillRect(jx + tx, jy - 2 - snap, 2, 3);
      ctx.fillRect(jx + tx + 1, jy - 1 + snap, 2, 3);
    }
  }

  private drawSeraphimPixelBoss(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const hoverY = this.bossY + Math.sin(nowSec * 3.2) * 2.2;
    const cx = this.bossX;
    const flash = this.bossHitFlash > 0.2;

    // 1. Twin Revolving Golden Ophanim Throne Rings behind Seraphim
    const ringSpin = Math.sin(nowSec * 1.6) * 0.16;
    for (const tilt of [-0.46 + ringSpin, 0.46 - ringSpin]) {
      ctx.save();
      ctx.translate(cx, hoverY);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 7.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#F59E0B';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      // Orbiting Ruby Eye-Gems on the Ophanim Rings
      for (let a = 0; a < 4; a++) {
        const ang = nowSec * 1.8 + a * (Math.PI * 0.5);
        const ex = Math.cos(ang) * 20;
        const ey = Math.sin(ang) * 7.5;
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(ex, ey, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Radiant Curved Elliptical Crown Halo + Starlight Gleam
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, hoverY - 18.5, 9.5, 2.7, 0, 0, Math.PI * 2);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = flash ? '#FFFFFF' : '#FACC15';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = '#FEF9C3';
    ctx.lineWidth = 0.6;
    ctx.stroke();
    // 4-Point Celestial Crown Star above Halo
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(cx, hoverY - 24);
    ctx.quadraticCurveTo(cx + 0.8, hoverY - 21.5, cx + 3, hoverY - 21);
    ctx.quadraticCurveTo(cx + 0.8, hoverY - 20.5, cx, hoverY - 18);
    ctx.quadraticCurveTo(cx - 0.8, hoverY - 20.5, cx - 3, hoverY - 21);
    ctx.quadraticCurveTo(cx - 0.8, hoverY - 21.5, cx, hoverY - 24);
    ctx.fill();
    ctx.restore();

    // 3. Six Sweeping Curved Multi-Feathered Angelic Wings (ZERO Rectangles!)
    const wingSpecs = [
      { dy: -5.5, reach: 24, lift: -13, drop: 2, feathers: 4, ph: 0.0, tipCol: '#FACC15', hasEye: false },
      { dy: 0.5, reach: 30, lift: -7, drop: 7, feathers: 5, ph: 0.85, tipCol: '#FB7185', hasEye: true },
      { dy: 6.5, reach: 22, lift: 2, drop: 13, feathers: 4, ph: 1.7, tipCol: '#FACC15', hasEye: false },
    ];

    for (const w of wingSpecs) {
      const flapRad = Math.sin(nowSec * 6.5 - w.ph) * 0.13;
      for (const dir of [-1, 1] as const) {
        ctx.save();
        ctx.translate(cx + dir * 5.5, hoverY + w.dy);
        ctx.scale(dir, 1);
        ctx.rotate(flapRad);

        // Outer Curved Primary Wing Silhouette with Scalloped Pointed Feathers
        ctx.beginPath();
        ctx.moveTo(0, -2.2);
        // Graceful S-curved leading wing arch out to wingtip!
        ctx.bezierCurveTo(
          w.reach * 0.32,
          w.lift - 3,
          w.reach * 0.72,
          w.lift,
          w.reach,
          w.lift * 0.35
        );
        // Individual curved pointed primary flight feathers fanning back to root!
        for (let f = 0; f < w.feathers; f++) {
          const t0 = f / w.feathers;
          const t1 = (f + 1) / w.feathers;
          const tipX = w.reach * (1 - t0 * 0.74);
          const tipY = w.lift * 0.35 + (w.drop - w.lift * 0.35) * t0;
          const notchX = w.reach * (1 - (t0 + 0.55 / w.feathers) * 0.78) - 2.6;
          const notchY = w.lift * 0.35 + (w.drop - w.lift * 0.35) * ((t0 + t1) * 0.5) - 0.8;
          const nextX = f === w.feathers - 1 ? 0 : w.reach * (1 - t1 * 0.74);
          const nextY = f === w.feathers - 1 ? 3.2 : w.lift * 0.35 + (w.drop - w.lift * 0.35) * t1;
          ctx.quadraticCurveTo(tipX - 1.2, tipY + 1.8, notchX, notchY);
          ctx.quadraticCurveTo(notchX + 1.4, nextY - 0.6, nextX, nextY);
        }
        ctx.closePath();

        ctx.fillStyle = flash ? '#FFFFFF' : w.tipCol;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Inner Cream-Ivory Secondary Feather Layer (curved inner fan)
        ctx.beginPath();
        ctx.moveTo(0, -1.6);
        ctx.bezierCurveTo(
          w.reach * 0.28,
          w.lift * 0.82 - 2,
          w.reach * 0.62,
          w.lift * 0.75,
          w.reach * 0.78,
          w.lift * 0.25 + 1
        );
        ctx.quadraticCurveTo(w.reach * 0.42, w.drop * 0.62, 0, 2.2);
        ctx.closePath();
        ctx.fillStyle = flash ? '#FFFFFF' : '#FFFBEB';
        ctx.fill();

        // Golden Shoulder Covert Arch + Feather Quill Lines
        ctx.beginPath();
        ctx.moveTo(0, -1.5);
        ctx.quadraticCurveTo(w.reach * 0.24, w.lift * 0.55 - 1.5, w.reach * 0.46, w.lift * 0.2);
        ctx.quadraticCurveTo(w.reach * 0.22, 1.2, 0, 1.4);
        ctx.closePath();
        ctx.fillStyle = flash ? '#FFFFFF' : '#FDE68A';
        ctx.fill();

        // Watching Crimson Seraphic Wing-Eye on the Grand Middle Wings
        if (w.hasEye && !flash) {
          const ex = w.reach * 0.36;
          const ey = w.lift * 0.18 + 0.8;
          ctx.fillStyle = '#DC2626';
          ctx.beginPath();
          ctx.ellipse(ex, ey, 2.6, 1.5, -0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(ex, ey, 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#090D16';
          ctx.fillRect(ex - 0.3, ey - 1.1, 0.6, 2.2);
        }

        ctx.restore();
      }
    }

    // 4. Flowing Curved Golden-Trimmed Celestial Ribbons / Stoles below Core
    for (const dir of [-1, 1] as const) {
      const sway = Math.sin(nowSec * 4.2 + dir) * 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + dir * 2, hoverY + 7);
      ctx.bezierCurveTo(
        cx + dir * 6,
        hoverY + 12,
        cx + dir * 3 + sway,
        hoverY + 17,
        cx + dir * 7 + sway,
        hoverY + 21
      );
      ctx.quadraticCurveTo(cx + dir * 3 + sway, hoverY + 18, cx + dir * 0.5, hoverY + 9);
      ctx.closePath();
      ctx.fillStyle = flash ? '#FFFFFF' : '#FACC15';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // 5. Sculpted Teardrop-Mandorla Seraphic Core & Golden Filigree Frame
    ctx.beginPath();
    ctx.moveTo(cx, hoverY - 11.5);
    ctx.bezierCurveTo(cx + 10.5, hoverY - 7, cx + 10.5, hoverY + 7, cx, hoverY + 11.5);
    ctx.bezierCurveTo(cx - 10.5, hoverY + 7, cx - 10.5, hoverY - 7, cx, hoverY - 11.5);
    ctx.closePath();
    ctx.fillStyle = flash ? '#FFFFFF' : '#FFFBEB';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, hoverY - 9.2);
    ctx.bezierCurveTo(cx + 7.8, hoverY - 5, cx + 7.8, hoverY + 5, cx, hoverY + 9.2);
    ctx.bezierCurveTo(cx - 7.8, hoverY + 5, cx - 7.8, hoverY - 5, cx, hoverY - 9.2);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // 6. Detailed Almond-Curved All-Seeing Central Eye
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 6.8, hoverY);
    ctx.quadraticCurveTo(cx, hoverY - 5.6, cx + 6.8, hoverY);
    ctx.quadraticCurveTo(cx, hoverY + 5.6, cx - 6.8, hoverY);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.clip();

    // Layered Crimson -> Amber -> Gold Iris
    ctx.fillStyle = flash ? '#FACC15' : '#DC2626';
    ctx.beginPath();
    ctx.arc(cx - 0.5, hoverY, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(cx - 0.5, hoverY, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(cx - 0.5, hoverY, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Sharp Vertical Slit Pupil + Twin Starlight Specular Highlights
    ctx.fillStyle = '#090D16';
    ctx.beginPath();
    ctx.ellipse(cx - 0.6, hoverY, 0.85, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 2.2, hoverY - 1.3, 0.9, 0, Math.PI * 2);
    ctx.arc(cx + 1.1, hoverY + 1.1, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawTrexPixelBoss(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const cx = Math.round(this.bossX - (this.trexPhase === 'charge' ? 5 : 0));
    const cy = Math.round(this.bossY + 6);
    const flash = this.bossHitFlash > 0.2;
    const isCharging = this.trexPhase === 'charge';
    const isRoaring = this.trexPhase === 'roar';
    const stomp = Math.floor(nowSec * (isCharging ? 16 : 6)) % 2;
    const jawGap = isRoaring ? 5 : isCharging ? 2 + (Math.floor(nowSec * 18) % 2) * 3 : (Math.floor(nowSec * 5) % 2) * 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(-1, 1);

    const bodyDark = flash ? '#E2E8F0' : '#15803D';
    const bodyMain = flash ? '#FFFFFF' : '#22C55E';

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(-19, -4, 14, 7);
    ctx.fillStyle = bodyDark;
    ctx.fillRect(-18, -3, 12, 5);

    const legA = stomp === 0 ? 0 : -2;
    const legB = stomp === 0 ? -2 : 0;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(-8, 3 + legA, 6, 8);
    ctx.fillRect(-1, 3 + legB, 6, 8);
    ctx.fillStyle = bodyDark;
    ctx.fillRect(-7, 4 + legA, 4, 6);
    ctx.fillStyle = bodyMain;
    ctx.fillRect(0, 4 + legB, 4, 6);

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(-10, -10, 17, 14);
    ctx.fillStyle = bodyMain;
    ctx.fillRect(-9, -9, 15, 12);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(-4, -2, 9, 5);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(-8, -12, 3, 2);
    ctx.fillRect(-3, -12, 3, 2);

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(5, -3, 5, 4);
    ctx.fillStyle = bodyMain;
    ctx.fillRect(5, -2, 4, 2);

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(1, -19, 17, 10);
    ctx.fillStyle = bodyMain;
    ctx.fillRect(2, -18, 15, 8);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(6, -16, 3, 3);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(7, -15, 2, 2);
    ctx.fillStyle = '#FFFFFF';
    for (let tx = 6; tx <= 15; tx += 3) {
      ctx.fillRect(tx, -9, 2, 2);
    }

    const jy = -8 + jawGap;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(3, jy, 14, 5);
    ctx.fillStyle = bodyDark;
    ctx.fillRect(4, jy + 1, 12, 3);
    ctx.fillStyle = '#FFFFFF';
    for (let tx = 7; tx <= 14; tx += 4) {
      ctx.fillRect(tx, jy - 1, 2, 2);
    }

    ctx.restore();
  }

  private drawRobotSpiderPixelBoss(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const cx = Math.round(this.bossX);
    const cy = Math.round(this.bossY + 4);
    const flash = this.bossHitFlash > 0.2;
    const slowed = this.spiderSlowTimer > 0;
    const gaitSpeed = slowed ? 5 : 15;

    const legRows = [-6, -2, 2, 6];
    for (let i = 0; i < 4; i++) {
      const liftL = Math.round(Math.sin(nowSec * gaitSpeed + i * 1.6) * 2);
      const liftR = Math.round(Math.cos(nowSec * gaitSpeed + i * 1.6) * 2);
      const ly = cy + legRows[i];

      ctx.fillStyle = OUTLINE;
      ctx.fillRect(cx - 17, ly - 3 + liftL, 9, 3);
      ctx.fillRect(cx - 20, ly - 1 + liftL, 4, 6);
      ctx.fillStyle = flash ? '#FFFFFF' : slowed ? '#38BDF8' : '#64748B';
      ctx.fillRect(cx - 16, ly - 2 + liftL, 7, 1);
      ctx.fillStyle = slowed ? '#67E8F9' : '#EC4899';
      ctx.fillRect(cx - 19, ly + liftL, 2, 4);

      ctx.fillStyle = OUTLINE;
      ctx.fillRect(cx + 8, ly - 3 + liftR, 9, 3);
      ctx.fillRect(cx + 16, ly - 1 + liftR, 4, 6);
      ctx.fillStyle = flash ? '#FFFFFF' : slowed ? '#38BDF8' : '#64748B';
      ctx.fillRect(cx + 9, ly - 2 + liftR, 7, 1);
      ctx.fillStyle = slowed ? '#67E8F9' : '#EC4899';
      ctx.fillRect(cx + 17, ly + liftR, 2, 4);
    }

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(cx - 9, cy - 13, 18, 10);
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E293B';
    ctx.fillRect(cx - 8, cy - 12, 16, 8);
    ctx.fillStyle = slowed ? '#22D3EE' : '#EC4899';
    ctx.fillRect(cx - 5, cy - 10, 10, 4);

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(cx - 8, cy - 5, 16, 12);
    ctx.fillStyle = flash ? '#FFFFFF' : '#334155';
    ctx.fillRect(cx - 7, cy - 4, 14, 10);
    ctx.fillStyle = slowed ? '#67E8F9' : '#EF4444';
    ctx.fillRect(cx - 5, cy + 1, 2, 2);
    ctx.fillRect(cx - 2, cy + 2, 2, 3);
    ctx.fillRect(cx + 1, cy + 2, 2, 3);
    ctx.fillRect(cx + 4, cy + 1, 2, 2);

    if (slowed) {
      ctx.strokeStyle = Math.floor(nowSec * 14) % 2 === 0 ? '#22D3EE' : '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 14, cy - 12, 28, 20);
    }
  }

  private drawBattleText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    sizePx: number,
    color: string,
    align: CanvasTextAlign = 'left',
    outlineWidth = 2.4
  ): void {
    ctx.font = `800 ${sizePx}px "Verdana", "Trebuchet MS", system-ui, sans-serif`;
    ctx.textAlign = align;
    if (typeof ctx.strokeText === 'function' && outlineWidth > 0) {
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.lineWidth = outlineWidth;
      ctx.strokeStyle = '#090D16';
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  private drawFluffyCloud(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale = 1,
    goldTrim = false
  ): void {
    const x = Math.round(cx);
    const y = Math.round(cy);
    const w = Math.round(28 * scale);
    const h = Math.round(9 * scale);
    const domeW = Math.round(16 * scale);
    const domeH = Math.round(6 * scale);
    ctx.fillStyle = goldTrim ? '#BAE6FD' : '#CBD5E1';
    ctx.fillRect(x - (w >> 1), y + 2, w, h - 2);
    ctx.fillStyle = goldTrim ? '#FFFBEB' : '#F8FAFC';
    ctx.fillRect(x - (w >> 1), y, w, h - 1);
    ctx.fillRect(x - (domeW >> 1) - Math.round(3 * scale), y - domeH + 2, domeW, domeH);
    ctx.fillRect(x - Math.round(2 * scale), y - domeH + 4, Math.round(12 * scale), domeH - 2);
    ctx.fillStyle = goldTrim ? '#FEF08A' : '#FFFFFF';
    ctx.fillRect(x - (domeW >> 1) - Math.round(2 * scale), y - domeH + 2, domeW - 2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - (w >> 1) + 2, y, w - 4, 3);
  }

  private drawSeraphimSkyBackground(ctx: CanvasRenderingContext2D, nowSec: number): void {
    // 1. Radiant Celestial Sky Gradient Bands (y = 0..141)
    const skyBands: [number, number, string][] = [
      [0, 22, '#0284C7'],
      [22, 24, '#0EA5E9'],
      [46, 26, '#38BDF8'],
      [72, 24, '#7DD3FC'],
      [96, 20, '#BAE6FD'],
      [116, 25, '#FEF3C7'],
    ];
    for (const [sy, sh, col] of skyBands) {
      ctx.fillStyle = col;
      ctx.fillRect(-6, sy, PUZZLE_CANVAS_W + 12, sh);
    }

    // 2. Blazing Golden Sun & Heavenly Sunbeams!
    const sunX = 130;
    const sunY = 30;
    const pulse = Math.round(Math.sin(nowSec * 2.6) * 2);

    // Soft golden sunbeam shafts fanning down across the sky
    ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
    for (const beamOffset of [-64, -30, 0, 30, 64]) {
      for (let step = 0; step < 6; step++) {
        const by = sunY + 12 + step * 14;
        const bx = sunX + Math.round((beamOffset * (step + 1)) / 5);
        const bw = 10 + step * 4;
        ctx.fillRect(bx - (bw >> 1), by, bw, 14);
      }
    }

    // Outer sun halo rings
    ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
    ctx.fillRect(sunX - 28 - pulse, sunY - 26 - pulse, 56 + pulse * 2, 52 + pulse * 2);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.36)';
    ctx.fillRect(sunX - 21, sunY - 20, 42, 40);

    // Pixel sun rays (8-way alternating gold/ivory spikes)
    const rayFlip = Math.floor(nowSec * 4) % 2 === 0;
    ctx.fillStyle = rayFlip ? '#FEF08A' : '#FACC15';
    ctx.fillRect(sunX - 2, sunY - 24 - pulse, 4, 6);
    ctx.fillRect(sunX - 2, sunY + 18 + pulse, 4, 6);
    ctx.fillRect(sunX - 25 - pulse, sunY - 2, 6, 4);
    ctx.fillRect(sunX + 19 + pulse, sunY - 2, 6, 4);
    ctx.fillStyle = rayFlip ? '#F59E0B' : '#FEF08A';
    ctx.fillRect(sunX - 18, sunY - 17, 4, 4);
    ctx.fillRect(sunX + 14, sunY - 17, 4, 4);
    ctx.fillRect(sunX - 18, sunY + 13, 4, 4);
    ctx.fillRect(sunX + 14, sunY + 13, 4, 4);

    //Layered Pixel Sun Disk
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(sunX - 15, sunY - 13, 30, 26);
    ctx.fillRect(sunX - 13, sunY - 15, 26, 30);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sunX - 13, sunY - 11, 26, 22);
    ctx.fillRect(sunX - 11, sunY - 13, 22, 26);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sunX - 9, sunY - 9, 18, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sunX - 5, sunY - 5, 10, 10);

    // 3. Gently Drifting Sky Clouds
    const skyClouds = [
      { baseX: 34, y: 26, spd: 5.5, scale: 0.9 },
      { baseX: 98, y: 52, spd: 4.0, scale: 0.8 },
      { baseX: 176, y: 22, spd: 6.2, scale: 1.0 },
      { baseX: 232, y: 58, spd: 4.6, scale: 0.85 },
    ];
    for (const sc of skyClouds) {
      const cx = ((sc.baseX + nowSec * sc.spd) % 300) - 20;
      this.drawFluffyCloud(ctx, cx, sc.y, sc.scale, true);
    }

    // 4. Billowing Golden-White Cloud Floor (y = 98..141)
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(-6, 112, PUZZLE_CANVAS_W + 12, 30);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(-6, 105, PUZZLE_CANVAS_W + 12, 24);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(-6, 100, PUZZLE_CANVAS_W + 12, 18);
    for (let cx = 6; cx <= PUZZLE_CANVAS_W + 18; cx += 28) {
      const bob = Math.round(Math.sin(nowSec * 1.8 + cx * 0.08));
      this.drawFluffyCloud(ctx, cx, 99 + bob, 1.12, true);
    }
  }

  private drawPixelSkyBird(
    ctx: CanvasRenderingContext2D,
    bx: number,
    by: number,
    wingsUp: boolean,
    color = '#1E293B'
  ): void {
    const x = Math.round(bx);
    const y = Math.round(by);
    ctx.fillStyle = color;
    if (wingsUp) {
      // Crisp pixel 'V' gliding silhouette with raised wingtips
      ctx.fillRect(x - 4, y - 2, 2, 1);
      ctx.fillRect(x - 2, y - 1, 2, 1);
      ctx.fillRect(x, y, 2, 1);
      ctx.fillRect(x + 2, y - 1, 2, 1);
      ctx.fillRect(x + 4, y - 2, 2, 1);
    } else {
      // Arched 'M' downbeat flap silhouette
      ctx.fillRect(x - 4, y + 1, 2, 1);
      ctx.fillRect(x - 2, y - 1, 2, 1);
      ctx.fillRect(x, y, 2, 1);
      ctx.fillRect(x + 2, y - 1, 2, 1);
      ctx.fillRect(x + 4, y + 1, 2, 1);
    }
  }

  private drawTrexPlainsBackground(ctx: CanvasRenderingContext2D, nowSec: number): void {
    // 1. Bright Open Prehistoric Sky (y = 0..84)
    const skyBands: [number, number, string][] = [
      [0, 20, '#0284C7'],
      [20, 22, '#0EA5E9'],
      [42, 22, '#38BDF8'],
      [64, 20, '#BAE6FD'],
    ];
    for (const [sy, sh, col] of skyBands) {
      ctx.fillStyle = col;
      ctx.fillRect(-6, sy, PUZZLE_CANVAS_W + 12, sh);
    }

    // Warm distant morning sun & light horizon clouds
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(62, 14, 14, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(65, 17, 8, 8);
    this.drawFluffyCloud(ctx, ((42 + nowSec * 3.2) % 296) - 18, 28, 0.78, false);
    this.drawFluffyCloud(ctx, ((168 + nowSec * 2.6) % 296) - 18, 22, 0.72, false);

    // 2. Flock of Soaring Birds in the Sky!
    const birds = [
      { baseX: 28, y: 18, spd: 11, phase: 0.0 },
      { baseX: 42, y: 24, spd: 11, phase: 0.8 },
      { baseX: 54, y: 15, spd: 11, phase: 1.6 },
      { baseX: 142, y: 31, spd: 8.5, phase: 2.1 },
      { baseX: 156, y: 26, spd: 8.5, phase: 0.5 },
      { baseX: 214, y: 19, spd: 9.8, phase: 1.3 },
    ];
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      const bx = ((b.baseX + nowSec * b.spd) % 292) - 16;
      const by = b.y + Math.round(Math.sin(nowSec * 3 + b.phase) * 1.5);
      const wingsUp = Math.floor(nowSec * 6.5 + b.phase * 2) % 2 === 0;
      this.drawPixelSkyBird(ctx, bx, by, wingsUp, '#0F172A');
    }

    // 3. Distant Rolling Foothills (y = 70..84)
    ctx.fillStyle = '#15803D';
    const hills = [
      [-8, 75, 68, 12],
      [48, 71, 76, 16],
      [114, 74, 72, 13],
      [176, 69, 92, 18],
    ];
    for (const [hx, hy, hw, hh] of hills) {
      ctx.fillRect(hx, hy, hw, hh);
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(hx + 4, hy, hw - 8, 3);
      ctx.fillStyle = '#15803D';
    }

    // 4. Lush Prehistoric Grassy Plain (y = 83..141)
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(-6, 82, PUZZLE_CANVAS_W + 12, 4);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(-6, 86, PUZZLE_CANVAS_W + 12, 18);
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(-6, 104, PUZZLE_CANVAS_W + 12, 20);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(-6, 124, PUZZLE_CANVAS_W + 12, 18);

    // Subtle sunlit dirt/savanna trail patches under combatants
    ctx.fillStyle = '#A16207';
    ctx.fillRect(28, 76, 36, 7);
    ctx.fillRect(194, 76, 44, 8);
    ctx.fillStyle = '#CA8A04';
    ctx.fillRect(31, 77, 30, 4);
    ctx.fillRect(198, 77, 36, 5);

    // Swaying pixel grass blades, small stones & wildflowers across the plain
    const breeze = Math.round(Math.sin(nowSec * 3.2));
    for (let gy = 89; gy <= 133; gy += 11) {
      for (let gx = 10; gx < PUZZLE_CANVAS_W - 8; gx += 22) {
        const jx = gx + ((gy * 7) % 9);
        ctx.fillStyle = '#86EFAC';
        ctx.fillRect(jx + breeze, gy - 3, 1, 4);
        ctx.fillRect(jx + 2 + breeze, gy - 4, 1, 5);
        ctx.fillRect(jx + 4, gy - 2, 1, 3);
        if ((gx + gy) % 3 === 0) {
          ctx.fillStyle = (gx + gy) % 2 === 0 ? '#FACC15' : '#FB923C';
          ctx.fillRect(jx + 6, gy - 2, 2, 2);
        }
      }
    }
  }

  private drawSpiderCyberBackground(ctx: CanvasRenderingContext2D, nowSec: number): void {
    // 1. Synthwave Twilight Sky & Twinkling Stars (y = 0..88)
    const skyBands: [number, number, string][] = [
      [0, 22, '#090514'],
      [22, 22, '#1E1B4B'],
      [44, 22, '#4C1D95'],
      [66, 22, '#831843'],
    ];
    for (const [sy, sh, col] of skyBands) {
      ctx.fillStyle = col;
      ctx.fillRect(-6, sy, PUZZLE_CANVAS_W + 12, sh);
    }

    for (let s = 0; s < 14; s++) {
      const sx = (s * 43 + 11) % (PUZZLE_CANVAS_W - 8);
      const sy = (s * 17 + 5) % 40;
      ctx.fillStyle = (Math.floor(nowSec * 4) + s) % 3 === 0 ? '#67E8F9' : '#FFFFFF';
      ctx.fillRect(sx, sy, 1, 1);
    }

    // 2. Striped Retro Synth Sun on the Horizon
    const sunX = 130;
    const sunY = 64;
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sunX - 18, sunY - 18, 36, 12);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(sunX - 20, sunY - 5, 40, 8);
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(sunX - 18, sunY + 5, 36, 8);

    // 3. Cyber-Metropolis Skyscraper Silhouettes + Neon Windows
    const towers: [number, number, number][] = [
      [0, 56, 24],
      [22, 46, 20],
      [40, 60, 22],
      [60, 50, 24],
      [84, 66, 20],
      [158, 64, 22],
      [178, 48, 24],
      [200, 56, 20],
      [218, 42, 24],
      [240, 54, 24],
    ];
    for (let t = 0; t < towers.length; t++) {
      const [tx, ty, tw] = towers[t];
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(tx, ty, tw, 88 - ty);
      ctx.fillStyle = t % 2 === 0 ? '#22D3EE' : '#F472B6';
      for (let wy = ty + 4; wy < 84; wy += 6) {
        for (let wx = tx + 3; wx < tx + tw - 4; wx += 5) {
          if ((wx + wy + t) % 2 === 0) {
            ctx.fillRect(wx, wy, 2, 2);
          }
        }
      }
    }

    // 4. Glowing Perspective Synth Deck Floor (y = 88..141)
    ctx.fillStyle = '#0B0719';
    ctx.fillRect(-6, 88, PUZZLE_CANVAS_W + 12, 53);
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(-6, 88, PUZZLE_CANVAS_W + 12, 2);

    const scrollY = (nowSec * 14) % 10;
    ctx.fillStyle = 'rgba(236, 72, 153, 0.35)';
    for (let y = 92 + scrollY; y < 141; y += 10) {
      ctx.fillRect(-6, Math.round(y), PUZZLE_CANVAS_W + 12, 1);
    }
    ctx.fillStyle = 'rgba(34, 211, 238, 0.32)';
    for (let x = 10; x < PUZZLE_CANVAS_W; x += 26) {
      ctx.fillRect(x, 90, 1, 51);
    }
  }

  private drawBlackFairyAbyssBackground(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const meltdown = this.isFairySelfDestructTurn() && this.battlePhase === 'dodge';
    // 1. Deep Shattered Abyssal Sky (y = 0..92)
    const skyBands: [number, number, string][] = [
      [0, 22, '#05030A'],
      [22, 24, '#120722'],
      [46, 24, meltdown ? '#3B0726' : '#210C3A'],
      [70, 22, meltdown ? '#5B0E2D' : '#36104C'],
    ];
    for (const [sy, sh, col] of skyBands) {
      ctx.fillStyle = col;
      ctx.fillRect(-6, sy, PUZZLE_CANVAS_W + 12, sh);
    }

    // 2. Giant Crimson-Violet Eclipse Ring in the Sky
    const ex = 128;
    const ey = 38;
    const pulse = Math.round(Math.sin(nowSec * (meltdown ? 16 : 3.5)) * 2);
    ctx.fillStyle = meltdown ? '#F43F5E' : '#A855F7';
    ctx.fillRect(ex - 18 - pulse, ey - 16 - pulse, 36 + pulse * 2, 32 + pulse * 2);
    ctx.fillStyle = meltdown ? '#FEF08A' : '#E879F9';
    ctx.fillRect(ex - 15, ey - 13, 30, 26);
    ctx.fillStyle = '#05030A';
    ctx.fillRect(ex - 12, ey - 10, 24, 20);

    // 3. Jagged Obsidian Dragon-Spire Mountains
    const spires: [number, number, number][] = [
      [4, 62, 28],
      [28, 50, 30],
      [54, 64, 26],
      [158, 60, 28],
      [182, 46, 32],
      [210, 56, 30],
      [236, 48, 28],
    ];
    ctx.fillStyle = '#090612';
    for (const [sx, topY, sw] of spires) {
      ctx.fillRect(sx, topY + 10, sw, 92 - (topY + 10));
      ctx.fillRect(sx + 4, topY + 4, sw - 8, 8);
      ctx.fillRect(sx + 9, topY, sw - 18, 6);
    }

    // Rising Violet / Crimson Ash Embers
    for (let i = 0; i < 12; i++) {
      const px = (i * 23 + Math.round(Math.sin(nowSec * 2 + i) * 6)) % PUZZLE_CANVAS_W;
      const py = 88 - Math.floor((nowSec * (meltdown ? 34 : 15) + i * 19) % 84);
      ctx.fillStyle = i % 2 === 0 ? '#E879F9' : '#F43F5E';
      ctx.fillRect(px, py, 2, 2);
    }

    // 4. Scorched Obsidian Crag Floor with Glowing Fissures (y = 90..141)
    ctx.fillStyle = '#070510';
    ctx.fillRect(-6, 90, PUZZLE_CANVAS_W + 12, 51);
    ctx.fillStyle = meltdown ? '#F43F5E' : '#9333EA';
    ctx.fillRect(-6, 90, PUZZLE_CANVAS_W + 12, 2);
    ctx.fillStyle = meltdown ? 'rgba(244, 63, 94, 0.45)' : 'rgba(168, 85, 247, 0.35)';
    for (let fx = 12; fx < PUZZLE_CANVAS_W; fx += 34) {
      ctx.fillRect(fx, 96, 14, 1);
      ctx.fillRect(fx + 8, 104, 12, 1);
    }
  }

  private drawBlackFairyDragonBoss(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const meltdown = this.isFairySelfDestructTurn();
    const jitter = meltdown ? Math.sin(nowSec * 52) * 1.8 : 0;
    const cx = this.bossX + 2 + jitter;
    const cy = this.bossY + 6;
    const flash = this.bossHitFlash > 0.2;
    const wingBeat = Math.sin(nowSec * (meltdown ? 13 : 4.6));

    const scaleDark = flash ? '#CBD5E1' : '#09090B';
    const scaleMid = flash ? '#F8FAFC' : '#18181B';
    const scaleHighlight = flash ? '#FFFFFF' : '#27272A';
    const flameEdge = meltdown
      ? Math.floor(nowSec * 16) % 2 === 0
        ? '#F43F5E'
        : '#FEF08A'
      : '#9333EA';
    const flameBright = meltdown ? '#FFFFFF' : '#E879F9';

    // Helper to draw a curved scalloped Bat-Fairy Dragon Wing (Far & Near Wing)
    const drawDragonWing = (
      ox: number,
      oy: number,
      spanX: number,
      archY: number,
      scaleFactor: number,
      alpha: number
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ox, oy);
      ctx.scale(scaleFactor, scaleFactor);

      const tipX = spanX;
      const tipY = archY - 6;
      const f1x = spanX * 0.92;
      const f1y = archY + 6;
      const f2x = spanX * 0.62;
      const f2y = archY + 13;
      const f3x = spanX * 0.3;
      const f3y = archY + 15;

      // Curved Wing-Arm Leading Edge + Deeply Scalloped Bat-Wing Membranes
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(spanX * 0.22, archY - 12, spanX * 0.65, archY - 13, tipX, tipY);
      ctx.quadraticCurveTo(spanX * 0.86, archY - 1, f1x, f1y);
      ctx.quadraticCurveTo(spanX * 0.74, archY + 5, f2x, f2y);
      ctx.quadraticCurveTo(spanX * 0.44, archY + 8, f3x, f3y);
      ctx.quadraticCurveTo(spanX * 0.14, 7, -1, 4);
      ctx.closePath();

      ctx.fillStyle = scaleDark;
      ctx.fill();
      ctx.strokeStyle = flameEdge;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Glowing Curved Fairy-Vein Finger Spars inside the Membrane
      ctx.strokeStyle = flameBright;
      ctx.lineWidth = 0.9;
      for (const [fx, fy] of [
        [f1x, f1y],
        [f2x, f2y],
        [f3x, f3y],
      ]) {
        ctx.beginPath();
        ctx.moveTo(spanX * 0.45, archY - 9);
        ctx.quadraticCurveTo(fx * 0.72, (archY - 6 + fy) * 0.5, fx, fy);
        ctx.stroke();
      }

      // Hooked Ivory Wing-Thumb Claw at the Wing Bend
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(spanX * 0.44, archY - 10.5);
      ctx.quadraticCurveTo(spanX * 0.48, archY - 15.5, spanX * 0.54, archY - 14);
      ctx.quadraticCurveTo(spanX * 0.49, archY - 11.5, spanX * 0.47, archY - 9.5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    // 1. Far Wing (sweeping behind neck) & Whipping S-Curved Spiked Tail
    drawDragonWing(cx - 5, cy - 11, -18, -11 - wingBeat * 4, 0.88, 0.92);

    const tailSway = Math.sin(nowSec * 5.2) * 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy + 5);
    ctx.bezierCurveTo(cx + 18, cy + 12, cx + 22, cy - 2 + tailSway, cx + 29, cy + 2 + tailSway);
    ctx.bezierCurveTo(cx + 22, cy + 4 + tailSway, cx + 17, cy + 16, cx + 6, cy + 9);
    ctx.closePath();
    ctx.fillStyle = scaleDark;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Curved Spade-Barbed Fairy-Flame Tail Blade
    const tx = cx + 29;
    const ty = cy + 2 + tailSway;
    ctx.beginPath();
    ctx.moveTo(tx - 2, ty);
    ctx.quadraticCurveTo(tx + 2, ty - 4.5, tx + 6.5, ty - 0.5);
    ctx.quadraticCurveTo(tx + 2, ty + 4, tx - 2, ty + 1.5);
    ctx.closePath();
    ctx.fillStyle = flameEdge;
    ctx.fill();

    // 2. Sculpted S-Curved Dragon Torso, Arched Serpentine Neck & Dorsal Spines
    ctx.beginPath();
    // Throat & S-curved chest front (arching down from jaw to belly)
    ctx.moveTo(cx - 11, cy - 16);
    ctx.bezierCurveTo(cx - 15, cy - 9, cx - 15, cy + 3, cx - 7, cy + 10);
    // Curved underbelly to haunch
    ctx.quadraticCurveTo(cx + 3, cy + 13, cx + 11, cy + 7);
    // Muscular arched back & serpentine neck rear up to occiput
    ctx.bezierCurveTo(cx + 13, cy - 3, cx + 4, cy - 9, cx - 3, cy - 20);
    ctx.closePath();
    ctx.fillStyle = scaleMid;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Inner Obsidian Scale Shadow Plate
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 12);
    ctx.bezierCurveTo(cx - 10, cy - 4, cx - 8, cy + 5, cx + 1, cy + 8);
    ctx.bezierCurveTo(cx + 9, cy + 5, cx + 8, cy - 5, cx - 2, cy - 15);
    ctx.closePath();
    ctx.fillStyle = scaleDark;
    ctx.fill();

    // Segmented Glowing Violet/Crimson Throat & Belly Scutes
    ctx.strokeStyle = flameEdge;
    ctx.lineWidth = 1.1;
    for (let s = 0; s < 5; s++) {
      const sy = cy - 9 + s * 3.8;
      const sx = cx - 12.2 + Math.abs(s - 2) * 0.9;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 3.2, sy + 1.1, sx + 5.5, sy + 0.2);
      ctx.stroke();
    }

    // Swept Curved Dorsal Spines along Neck & Back
    ctx.fillStyle = flameEdge;
    for (const [ spX, spY, spH ] of [
      [cx - 3, cy - 19, 4.5],
      [cx + 1, cy - 14, 5.0],
      [cx + 5, cy - 8, 4.5],
      [cx + 9, cy - 1, 4.0],
    ]) {
      ctx.beginPath();
      ctx.moveTo(spX - 1.5, spY + 1);
      ctx.quadraticCurveTo(spX + 2.5, spY - spH, spX + 4.5, spY - spH + 1.5);
      ctx.quadraticCurveTo(spX + 1.8, spY - 0.5, spX + 1, spY + 2.5);
      ctx.closePath();
      ctx.fill();
    }

    // Blazing Abyssal Dragon Heart Core (fractures wildly at 0 HP Self-Destruct!)
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy - 5.5);
    ctx.quadraticCurveTo(cx + 2.5, cy - 2, cx - 2, cy + 4.5);
    ctx.quadraticCurveTo(cx - 7.5, cy - 1, cx - 3, cy - 5.5);
    ctx.closePath();
    ctx.fillStyle = flameEdge;
    ctx.fill();
    ctx.fillStyle = flameBright;
    ctx.beginPath();
    ctx.arc(cx - 2.6, cy - 0.8, meltdown ? 2.6 : 1.8, 0, Math.PI * 2);
    ctx.fill();

    // 3. Fore & Hind Muscular Legs with Curved 3-Toed Dragon Talons
    for (const lx of [cx - 8, cx + 4]) {
      ctx.beginPath();
      ctx.moveTo(lx - 2, cy + 7);
      ctx.quadraticCurveTo(lx - 4, cy + 11, lx - 5, cy + 13);
      ctx.lineTo(lx + 2, cy + 13);
      ctx.quadraticCurveTo(lx + 3, cy + 10, lx + 2, cy + 7);
      ctx.closePath();
      ctx.fillStyle = scaleHighlight;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Curved Hooked Ivory Claws
      ctx.fillStyle = '#F8FAFC';
      for (let c = 0; c < 3; c++) {
        const clx = lx - 5.5 + c * 2.4;
        ctx.beginPath();
        ctx.moveTo(clx + 1.5, cy + 12.2);
        ctx.quadraticCurveTo(clx - 1.2, cy + 13.5, clx - 1.6, cy + 15.2);
        ctx.quadraticCurveTo(clx + 0.6, cy + 14.4, clx + 2.2, cy + 13);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 4. Near Foreground Curved Bat-Fairy Dragon Wing (sweeping grandly up & right)
    drawDragonWing(cx + 1, cy - 9, 25, -13 + wingBeat * 5.5, 1.0, 1.0);

    // 5. Detailed Horned Dragon Skull with a Curved Reptilian Snout & Hooked Jaws!
    const hx = cx - 9;
    const hy = cy - 19;
    const jawAngle = meltdown ? 0.34 : 0.1 + Math.max(0, Math.sin(nowSec * 4.2)) * 0.16;

    // Swept-Back S-Curved Twin Obsidian Crown Horns
    for (const [dy, len, lift] of [
      [-3.5, 15, -9.5],
      [-1.0, 12, -5.5],
    ]) {
      ctx.beginPath();
      ctx.moveTo(hx + 2, hy + dy);
      ctx.bezierCurveTo(hx + 7, hy + dy + lift * 0.8, hx + 11, hy + dy + lift * 0.4, hx + len, hy + dy + lift);
      ctx.bezierCurveTo(hx + 11, hy + dy + lift * 0.2 + 2.2, hx + 6, hy + dy + 2.2, hx + 1, hy + dy + 2.6);
      ctx.closePath();
      ctx.fillStyle = scaleDark;
      ctx.fill();
      ctx.strokeStyle = flameEdge;
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }

    // Articulated Curved Lower Jaw + Glowing Dragonfire Maw
    ctx.save();
    ctx.translate(hx - 1, hy + 2.5);
    ctx.rotate(-jawAngle);
    if (jawAngle > 0.14) {
      ctx.fillStyle = flameBright;
      ctx.beginPath();
      ctx.ellipse(-6.5, -1.2, 5.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(2, -0.5);
    // Curved lower mandible tapering out to an upturned chin-hook!
    ctx.bezierCurveTo(-4, 3.8, -11, 3.4, -14.8, 0.2);
    ctx.quadraticCurveTo(-13.8, -1.6, -12.2, -0.4);
    ctx.quadraticCurveTo(-6, 1.2, 1.5, -2.0);
    ctx.closePath();
    ctx.fillStyle = scaleMid;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Lower Curved Fang
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-11.5, 0.2);
    ctx.quadraticCurveTo(-11.2, -2.4, -10.2, -2.6);
    ctx.lineTo(-9.6, 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Sculpted Upper Dragon Skull + Curved Nasal Bridge & Hooked Snout!
    ctx.beginPath();
    // Occiput & fierce brow ridge
    ctx.moveTo(hx + 4.5, hy + 1.5);
    ctx.bezierCurveTo(hx + 5, hy - 4.5, hx - 1, hy - 6.5, hx - 5.5, hy - 4.2);
    // Smoothly curved reptilian snout bridge arching down to hooked predatory snout-tip!
    ctx.bezierCurveTo(hx - 10.5, hy - 3.8, hx - 15.5, hy - 1.5, hx - 17.2, hy + 1.8);
    // Hooked upper beak/fang point curving down at the tip of the snout!
    ctx.quadraticCurveTo(hx - 16.5, hy + 3.6, hx - 14.6, hy + 1.6);
    // Curved upper gumline sweeping back to cheek horn
    ctx.bezierCurveTo(hx - 10.5, hy + 0.8, hx - 5, hy + 2.2, hx + 2.5, hy + 2.6);
    // Swept cheek spike
    ctx.lineTo(hx + 5.8, hy + 3.4);
    ctx.closePath();

    ctx.fillStyle = scaleMid;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Dark Snout Scale Ridge & Flared Glowing Nostril
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy - 3.2);
    ctx.quadraticCurveTo(hx - 10.5, hy - 2.6, hx - 15.5, hy + 0.4);
    ctx.strokeStyle = scaleHighlight;
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.fillStyle = flameBright;
    ctx.beginPath();
    ctx.ellipse(hx - 13.2, hy - 0.4, 1.1, 0.65, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Curved Interlocking Upper White Dragon Fangs
    ctx.fillStyle = '#FFFFFF';
    for (const fx of [hx - 12.2, hx - 8.2, hx - 4.8]) {
      ctx.beginPath();
      ctx.moveTo(fx - 1.0, hy + 1.2);
      ctx.quadraticCurveTo(fx - 0.6, hy + 3.8, fx + 0.2, hy + 3.9);
      ctx.lineTo(fx + 0.9, hy + 1.4);
      ctx.closePath();
      ctx.fill();
    }

    // Slanted Fierce Glowing Dragon Eye + Vertical Slit Pupil
    ctx.beginPath();
    ctx.moveTo(hx - 6.8, hy - 1.6);
    ctx.quadraticCurveTo(hx - 3.8, hy - 3.8, hx - 0.8, hy - 2.2);
    ctx.quadraticCurveTo(hx - 3.6, hy - 0.2, hx - 6.8, hy - 1.6);
    ctx.closePath();
    ctx.fillStyle = meltdown ? '#FFFFFF' : '#F43F5E';
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(hx - 4.0, hy - 1.9, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090D16';
    ctx.fillRect(hx - 4.3, hy - 3.0, 0.65, 2.2);
  }

  private renderBossBattle(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const kind = this.getActiveBossKind() ?? 'seraphim';
    const shakeX = this.shakeTimer > 0 ? Math.round(Math.sin(this.shakeTimer * 55) * 2) : 0;

    ctx.save();
    ctx.translate(shakeX, 0);

    // 1. Boss-Specific Scenic Pixel-Art Background!
    if (kind === 'trex') {
      this.drawTrexPlainsBackground(ctx, nowSec);
    } else if (kind === 'spider') {
      this.drawSpiderCyberBackground(ctx, nowSec);
    } else if (kind === 'fairy') {
      this.drawBlackFairyAbyssBackground(ctx, nowSec);
    } else {
      this.drawSeraphimSkyBackground(ctx, nowSec);
    }

    // 2. Left High-Contrast ENERGY Gauge Card (replaces TP)!
    ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
    ctx.fillRect(2, 3, 46, 86);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1;
    ctx.strokeRect(2.5, 3.5, 45, 85);

    this.drawBattleText(ctx, 'ENERGY', 25, 12, 7.2, '#67E8F9', 'center', 2.2);
    this.drawBattleText(
      ctx,
      `${Math.floor(this.energy)}%`,
      25,
      22,
      8.2,
      this.energy >= 30 ? '#FEF08A' : this.energy >= 20 ? '#67E8F9' : '#FFFFFF',
      'center',
      2.4
    );

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(17, 26, 16, 58);
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1;
    ctx.strokeRect(17.5, 26.5, 15, 57);
    const nrgH = Math.round(55 * (this.energy / 100));
    if (nrgH > 0) {
      ctx.fillStyle = this.energy >= 100 ? '#FEF08A' : this.energy >= 20 ? '#22D3EE' : '#0284C7';
      ctx.fillRect(18, 27 + (55 - nrgH), 14, nrgH);
    }

    // 3. Left Hero Chicken Party Member (stands on cloud / grass / cyber deck!)
    const heroSpr = PIXEL_ATLAS.getChickenSprite('pecker') ?? PIXEL_ATLAS.getChickenSprite('bantam');
    if (heroSpr) {
      const mashing = this.battlePhase === 'mash' && this.heroMashAnim > 0.2;
      const attacking = this.battlePhase === 'slash' || mashing;
      const lunge = this.battlePhase === 'slash' ? 9 : mashing ? 5 : 0;
      const hx = (this.battlePhase === 'dodge' ? 54 : 56) + lunge;
      const hy = (this.battlePhase === 'dodge' ? 78 : 76) + Math.round(Math.sin(nowSec * 3.5));
      ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
      ctx.fillRect(hx - 9, hy + 2, 18, 3);
      ctx.drawImage(attacking ? heroSpr.attack : heroSpr.idle, hx - 13, hy - 22);
      if (this.torchBoostNextFight) {
        this.drawPixelTorchSprite(ctx, hx + 11, hy - 7, nowSec, 7);
      }
    }

    // 4. Top-Right Boss Name & HP Card + Right Boss Sprite!
    const bossTitle =
      kind === 'trex'
        ? 'T-REX'
        : kind === 'spider'
        ? 'ROBO-SPIDER'
        : kind === 'fairy'
        ? 'BLACK FAIRY'
        : 'SERAPHIM';
    const bossBarCol =
      kind === 'trex'
        ? '#22C55E'
        : kind === 'spider'
        ? '#EC4899'
        : kind === 'fairy'
        ? this.isFairySelfDestructTurn()
          ? '#F43F5E'
          : '#A855F7'
        : '#EF4444';

    ctx.fillStyle = 'rgba(9, 13, 22, 0.9)';
    ctx.fillRect(156, 3, 101, 21);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1;
    ctx.strokeRect(156.5, 3.5, 100, 20);

    this.drawBattleText(ctx, bossTitle, 206.5, 13, 8.0, '#FEF08A', 'center', 2.4);

    ctx.fillStyle = '#334155';
    ctx.fillRect(162, 16, 89, 5);
    ctx.fillStyle = bossBarCol;
    ctx.fillRect(162, 16, Math.max(0, Math.round(89 * (this.bossHp / this.bossMaxHp))), 5);

    if (kind === 'trex') {
      this.drawTrexPixelBoss(ctx, nowSec);
    } else if (kind === 'spider') {
      this.drawRobotSpiderPixelBoss(ctx, nowSec);
    } else if (kind === 'fairy') {
      this.drawBlackFairyDragonBoss(ctx, nowSec);
    } else {
      this.drawSeraphimPixelBoss(ctx, nowSec);
    }

    if (this.battlePhase === 'slash' && this.slashTimer > 0) {
      const p = 1 - this.slashTimer / 0.45;
      ctx.strokeStyle = p < 0.5 ? '#FFFFFF' : '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.bossX - 18, this.bossY - 18);
      ctx.lineTo(this.bossX - 18 + p * 36, this.bossY - 18 + p * 36);
      ctx.stroke();
    }

    // 5. Morphing & Gimmick-Shifting Battle Box!
    const bx = Math.round(this.curBoxX);
    const by = Math.round(this.curBoxY);
    const bw = Math.round(this.curBoxW);
    const bh = Math.round(this.curBoxH);
    const { ox: boxOx, oy: boxOy } = this.getDodgeBoxVisualOffset();

    ctx.save();
    ctx.translate(boxOx, boxOy);

    // Cyber-Glitch Window Trail when Robo-Spider hijacks & slides the Battle Box!
    if (this.battlePhase === 'dodge' && kind === 'spider' && this.activePatternIndex === 0) {
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 3.5, by + 1.5, bw - 2, bh - 2);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.strokeRect(bx + 3.5, by - 1.5, bw - 2, bh - 2);
    }

    ctx.fillStyle = 'rgba(5, 8, 18, 0.96)';
    ctx.fillRect(bx, by, bw, bh);

    const isPortalBox =
      this.battlePhase === 'dodge' && kind === 'seraphim' && this.activePatternIndex === 0;
    const isGravityBox =
      this.battlePhase === 'dodge' && kind === 'trex' && this.activePatternIndex === 1;
    const isBassBox =
      this.battlePhase === 'dodge' && kind === 'spider' && this.activePatternIndex === 2;
    const isFairyFinaleBox = this.battlePhase === 'dodge' && this.isFairySelfDestructTurn();
    const isFairyBox = this.battlePhase === 'dodge' && kind === 'fairy';

    ctx.strokeStyle =
      this.chickGrazeFlash > 0
        ? '#67E8F9'
        : this.playerInvuln > 0.85
        ? '#EF4444'
        : isFairyFinaleBox
        ? Math.floor(nowSec * 16) % 2 === 0
          ? '#F43F5E'
          : '#FFFFFF'
        : isFairyBox
        ? '#A855F7'
        : isPortalBox
        ? Math.floor(nowSec * 10) % 2 === 0
          ? '#C084FC'
          : '#FACC15'
        : isGravityBox
        ? '#F59E0B'
        : isBassBox
        ? Math.floor(nowSec * 8) % 2 === 0
          ? '#EC4899'
          : '#22D3EE'
        : '#22C55E';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);

    // Portal Gate Markers on all 4 walls during Seraphim Wraparound Turn!
    if (isPortalBox) {
      ctx.fillStyle = Math.floor(nowSec * 12) % 2 === 0 ? '#FACC15' : '#E879F9';
      ctx.fillRect(bx, by + Math.round(bh * 0.5) - 10, 3, 20);
      ctx.fillRect(bx + bw - 3, by + Math.round(bh * 0.5) - 10, 3, 20);
      ctx.fillRect(bx + Math.round(bw * 0.5) - 10, by, 20, 3);
      ctx.fillRect(bx + Math.round(bw * 0.5) - 10, by + bh - 3, 20, 3);
    }

    if (this.battlePhase === 'menu') {
      this.drawBattleText(ctx, this.flavorText, bx + 9, by + 17, 8.6, '#FFFFFF', 'left', 2.4);
      const nextPat = this.turnCount % 3;
      const subHint =
        kind === 'fairy'
          ? nextPat === 0
            ? '* Wing Gusts! Drain to 0 HP for Finale!'
            : nextPat === 1
            ? '* Cursed Fire Cage! Stay inside border!'
            : '* Dual Void Orbs! Resist gravity pull!'
          : kind === 'trex'
          ? nextPat === 0
            ? '* Dino-Sight: HOLD STILL in amber scan!'
            : nextPat === 1
            ? '* Heavy Gravity: W / UP / SPACE to FLAP!'
            : '* Roar Gale: Fight wind off left spikes!'
          : kind === 'spider'
          ? nextPat === 0
            ? '* Moving Box! Grab TORCH to slow spider!'
            : nextPat === 1
            ? '* Web Tether! Shoot spider to SNAP web!'
            : '* Bass Bounce! Ride gap & grab TORCHES!'
          : nextPat === 0
          ? '* Portal Walls: Walk thru edges to WARP!'
          : nextPat === 1
          ? '* Solar Eclipse: Watch glowing Gaze Rings!'
          : '* Eye Vortex: Resist pull & Prism beams!';
      this.drawBattleText(ctx, subHint, bx + 9, by + 33, 7.6, '#67E8F9', 'left', 2.4);
    } else if (this.battlePhase === 'act') {
      const actOpts: { label: string; cost: string; x: number; col: string; ready: boolean }[] = [
        {
          label: 'HEAL',
          cost: '30% EN',
          x: bx + 5,
          col: '#4ADE80',
          ready: this.energy >= 30 && this.playerHp < this.playerMaxHp,
        },
        {
          label: 'TORCH',
          cost: '20% EN',
          x: bx + 82,
          col: '#FACC15',
          ready: this.energy >= 20,
        },
        {
          label: 'DEFEND',
          cost: '0% EN',
          x: bx + 159,
          col: '#38BDF8',
          ready: true,
        },
      ];
      for (let i = 0; i < actOpts.length; i++) {
        const opt = actOpts[i];
        const sel = this.actIndex === i;
        ctx.fillStyle = sel ? '#312E81' : '#0F172A';
        ctx.fillRect(opt.x, by + 4, 72, 21);
        ctx.strokeStyle = sel ? '#FEF08A' : opt.ready ? opt.col : '#475569';
        ctx.lineWidth = sel ? 1.5 : 1;
        ctx.strokeRect(opt.x + 0.5, by + 4.5, 71, 20);
        this.drawBattleText(
          ctx,
          opt.label,
          opt.x + 36,
          by + 13,
          7.6,
          opt.ready ? (sel ? '#FEF08A' : opt.col) : '#94A3B8',
          'center',
          2.2
        );
        this.drawBattleText(
          ctx,
          opt.cost,
          opt.x + 36,
          by + 22,
          6.2,
          opt.ready ? '#E2E8F0' : '#64748B',
          'center',
          1.8
        );
      }
      const actDesc =
        this.actIndex === 0
          ? this.playerHp >= this.playerMaxHp
            ? '* HEAL: HP is already full!'
            : '* HEAL: Restore +20 HP (30% Energy)'
          : this.actIndex === 1
          ? kind === 'spider'
            ? '* TORCH: Pre-slow spider + 1.5x FIGHT!'
            : '* TORCH: Enhance next FIGHT (1.5x)!'
          : '* DEFEND: Halve DMG this turn (rounds up)!';
      this.drawBattleText(ctx, actDesc, bx + 8, by + 36, 7.5, '#67E8F9', 'left', 2.2);
    } else if (this.battlePhase === 'mash') {
      // RAPID-CLICK / KEY-MASH PECK FRENZY BOX!
      const dmg = this.getMashDamage();
      const mashRatio = Math.min(1, this.mashClicks / 18);
      const timeRatio = Math.max(0, this.mashTimer / MASH_DURATION_SEC);

      this.drawBattleText(
        ctx,
        'CLICK AS FAST AS YOU CAN!',
        bx + bw * 0.5,
        by + 13,
        8.6,
        Math.floor(nowSec * 14) % 2 === 0 ? '#FEF08A' : '#FB923C',
        'center',
        2.5
      );

      // Frenzy Power Bar
      const barX = bx + 12;
      const barW = bw - 24;
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(barX, by + 17, barW, 14);
      ctx.fillStyle = mashRatio >= 0.85 ? '#E11D48' : mashRatio >= 0.5 ? '#D97706' : '#0284C7';
      ctx.fillRect(barX, by + 17, Math.round(barW * mashRatio), 14);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX + 0.5, by + 17.5, barW - 1, 13);

      this.drawBattleText(
        ctx,
        `PECKS: ${this.mashClicks}  (${dmg} DMG)`,
        bx + bw * 0.5,
        by + 27,
        8.2,
        '#FFFFFF',
        'center',
        2.6
      );

      // Remaining Mash Time Thin Bar at bottom of box
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(barX, by + 35, Math.round(barW * timeRatio), 4);
    } else if (this.battlePhase === 'dodge') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx + 2, by + 2, bw - 4, bh - 4);
      ctx.clip();

      // Pattern-Specific Arena Gimmicks & Background VFX inside Battle Box
      if (kind === 'seraphim' && this.activePatternIndex === 0) {
        // Golden Halo Core at center of Judgment Crosswheel
        const cx = DODGE_BOX_X + DODGE_BOX_W * 0.5;
        const cy = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(cx - 5, cy - 5, 10, 10);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - 3, cy - 3, 6, 6);
      } else if (kind === 'seraphim' && this.activePatternIndex === 1) {
        // SERAPHIM GIMMICK: Balanced Solar Eclipse Shroud + Wide Golden Halo Spotlight!
        const sx = Math.round(this.chickX);
        const sy = Math.round(this.chickY);
        const hr = 29;
        ctx.fillStyle = 'rgba(2, 4, 14, 0.72)';
        if (sy - hr > by + 2) {
          ctx.fillRect(bx + 2, by + 2, bw - 4, sy - hr - (by + 2));
        }
        if (sy + hr < by + bh - 2) {
          ctx.fillRect(bx + 2, sy + hr, bw - 4, by + bh - 2 - (sy + hr));
        }
        if (sx - hr > bx + 2) {
          ctx.fillRect(bx + 2, sy - hr, sx - hr - (bx + 2), hr * 2);
        }
        if (sx + hr < bx + bw - 2) {
          ctx.fillRect(sx + hr, sy - hr, bx + bw - 2 - (sx + hr), hr * 2);
        }
        // Pixel-art octagonal spotlight bevels + golden rim
        ctx.fillRect(sx - hr, sy - hr, 7, 7);
        ctx.fillRect(sx + hr - 7, sy - hr, 7, 7);
        ctx.fillRect(sx - hr, sy + hr - 7, 7, 7);
        ctx.fillRect(sx + hr - 7, sy + hr - 7, 7, 7);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.38)';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx - hr + 0.5, sy - hr + 0.5, hr * 2 - 1, hr * 2 - 1);
      } else if (kind === 'seraphim' && this.activePatternIndex === 2) {
        // SERAPHIM GIMMICK: Orbiting Seraphic Eye Singularity + Inward Gravity Rings!
        const ex = Math.round(this.singularityX);
        const ey = Math.round(this.singularityY);
        const pullRad = Math.round(18 - ((nowSec * 22) % 13));
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(ex - pullRad, ey - pullRad, pullRad * 2, pullRad * 2);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(ex - 7, ey - 4, 14, 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(ex - 5, ey - 3, 10, 6);
        ctx.fillStyle = '#E11D48';
        ctx.fillRect(ex - 1, ey - 3, 2, 6);
      } else if (kind === 'trex' && this.activePatternIndex === 0) {
        // T-REX GIMMICK: Chomping Jaw-Clamp Ceiling/Floor Teeth + Hold-Still Amber Dino-Sight Scan!
        const clampH = Math.round(Math.min(10, this.dodgeElapsed * 7.5));
        if (clampH > 0) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(bx + 2, by + 2, bw - 4, clampH);
          ctx.fillRect(bx + 2, by + bh - 2 - clampH, bw - 4, clampH);
          ctx.fillStyle = '#F8FAFC';
          for (let tx = bx + 4; tx < bx + bw - 6; tx += 8) {
            ctx.fillRect(tx, by + clampH, 5, 4);
            ctx.fillRect(tx + 2, by + bh - 4 - clampH, 5, 4);
          }
        }
        if (this.dodgeElapsed >= 0.25) {
          const sx = Math.round(this.dinoScanX);
          const active = this.dodgeElapsed >= 0.45;
          ctx.fillStyle = active ? 'rgba(245, 158, 11, 0.28)' : 'rgba(245, 158, 11, 0.12)';
          ctx.fillRect(sx - 4, by + 2 + clampH, 8, bh - 4 - clampH * 2);
          if (active) {
            ctx.fillStyle = '#F59E0B';
            ctx.fillRect(sx - 1, by + 2 + clampH, 2, bh - 4 - clampH * 2);
          }
          // Glowing Amber Slit-Pupil Dino Eye at top of scanline!
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(sx - 4, by + 3 + clampH, 8, 5);
          ctx.fillStyle = '#7C2D12';
          ctx.fillRect(sx - 1, by + 3 + clampH, 2, 5);
        }
      } else if (kind === 'trex' && this.activePatternIndex === 1) {
        // T-REX GIMMICK: Prehistoric Stone Floor Slab under Heavy Gravity!
        ctx.fillStyle = '#78350F';
        ctx.fillRect(bx + 2, by + bh - 5, bw - 4, 3);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(bx + 2, by + bh - 6, bw - 4, 1);
      } else if (kind === 'trex' && this.activePatternIndex === 2) {
        // Primal Roar Wind Streaks + Left-Wall Bone Spikes!
        ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
        for (let wy = by + 12; wy < by + bh - 8; wy += 16) {
          const wx = bx + bw - ((Math.floor(nowSec * 95) + wy * 7) % bw);
          ctx.fillRect(wx, wy, 12, 1);
        }
        for (let sy = by + 6; sy < by + bh - 8; sy += 9) {
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(bx + 2, sy, 4, 5);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bx + 6, sy + 1, 2, 3);
        }
      } else if (kind === 'spider' && this.activePatternIndex === 1) {
        // ROBO-SPIDER GIMMICK: Central Cyber-Silk Node + Elastic Pink Silk Tether to Chick!
        const cx = DODGE_BOX_X + DODGE_BOX_W * 0.5;
        const cy = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
        const snapped = this.spiderSlowTimer > 0;
        if (!snapped) {
          ctx.strokeStyle = Math.floor(nowSec * 16) % 2 === 0 ? '#EC4899' : '#F472B6';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(this.chickX, this.chickY);
          ctx.stroke();
        }
        ctx.fillStyle = snapped ? '#22D3EE' : '#EC4899';
        ctx.fillRect(cx - 4, cy - 4, 8, 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - 2, cy - 2, 4, 4);
      } else if (kind === 'spider' && this.activePatternIndex === 2) {
        // Synthwave Equalizer Bars pulsing along top & bottom of Battle Box!
        const colW = (DODGE_BOX_W - 4) / 6;
        const warnOnly = this.dodgeElapsed < 0.55;
        for (let c = 0; c < 6; c++) {
          const { topH, botH } = this.getEqualizerBarHeights(c);
          const ex = Math.round(DODGE_BOX_X + 2 + c * colW);
          const ew = Math.ceil(colW) - 2;
          ctx.fillStyle = warnOnly
            ? 'rgba(236, 72, 153, 0.32)'
            : c % 2 === 0
            ? '#EC4899'
            : '#22D3EE';
          ctx.fillRect(ex, DODGE_BOX_Y + 2, ew, topH);
          ctx.fillRect(ex, DODGE_BOX_Y + DODGE_BOX_H - 2 - botH, ew, botH);
        }
      } else if (kind === 'fairy') {
        const cx = DODGE_BOX_X + DODGE_BOX_W * 0.5;
        const cy = DODGE_BOX_Y + DODGE_BOX_H * 0.5;
        if (this.isFairySelfDestructTurn()) {
          // 0 HP Final Self-Destruct Unstable Core + Top Countdown Strip!
          const remRatio = Math.max(0, this.dodgeTimer / 7.8);
          ctx.fillStyle = '#F43F5E';
          ctx.fillRect(bx + 3, by + 3, Math.round((bw - 6) * remRatio), 3);
          const pulse = Math.floor(nowSec * 20) % 2 === 0;
          ctx.fillStyle = pulse ? '#F43F5E' : '#C084FC';
          ctx.fillRect(cx - 6, cy - 6, 12, 12);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cx - 3, cy - 3, 6, 6);
        } else if (this.activePatternIndex === 0) {
          // Reversing Wing-Gust Ash Streaks!
          const wingDir = Math.floor(this.dodgeElapsed / 2.1) % 2 === 0 ? -1 : 1;
          ctx.fillStyle = 'rgba(192, 132, 252, 0.32)';
          for (let wy = by + 10; wy < by + bh - 8; wy += 15) {
            const prog = (Math.floor(nowSec * 100) + wy * 9) % bw;
            const wx = wingDir < 0 ? bx + bw - prog : bx + prog;
            ctx.fillRect(wx, wy, 11, 1);
          }
        } else if (this.activePatternIndex === 1) {
          // Contracting Cursed Fairy-Fire Border Cage!
          const cage = Math.round(3 + (0.5 - 0.5 * Math.cos(this.dodgeElapsed * 1.9)) * 8);
          ctx.fillStyle =
            Math.floor(nowSec * 14) % 2 === 0
              ? 'rgba(168, 85, 247, 0.42)'
              : 'rgba(244, 63, 94, 0.34)';
          ctx.fillRect(bx + 2, by + 2, bw - 4, cage);
          ctx.fillRect(bx + 2, by + bh - 2 - cage, bw - 4, cage);
          ctx.fillRect(bx + 2, by + 2 + cage, cage, bh - 4 - cage * 2);
          ctx.fillRect(bx + bw - 2 - cage, by + 2 + cage, cage, bh - 4 - cage * 2);
        } else {
          // Dual Counter-Orbiting Abyssal Black-Hole Orbs!
          const ang = this.dodgeElapsed * 1.9;
          const orb2X = cx - Math.cos(ang) * 23;
          const orb2Y = cy - Math.sin(ang) * 20;
          for (const [ox, oy] of [
            [Math.round(this.singularityX), Math.round(this.singularityY)],
            [Math.round(orb2X), Math.round(orb2Y)],
          ]) {
            ctx.strokeStyle = '#C084FC';
            ctx.lineWidth = 1;
            ctx.strokeRect(ox - 8, oy - 8, 16, 16);
            ctx.fillStyle = '#A855F7';
            ctx.fillRect(ox - 5, oy - 5, 10, 10);
            ctx.fillStyle = '#05030A';
            ctx.fillRect(ox - 3, oy - 3, 6, 6);
          }
        }
      }

      // Heaven's Prism Lattice / Abyssal Rift Strips
      for (const ps of this.prismStrips) {
        const firing = ps.age >= ps.telegraphDuration;
        if (!firing) {
          ctx.fillStyle =
            Math.floor(nowSec * 18) % 2 === 0
              ? kind === 'fairy'
                ? 'rgba(192, 132, 252, 0.34)'
                : 'rgba(250, 204, 21, 0.28)'
              : 'rgba(244, 63, 94, 0.22)';
          if (ps.axis === 'v') {
            ctx.fillRect(ps.pos - ps.halfWidth, by + 2, ps.halfWidth * 2, bh - 4);
          } else {
            ctx.fillRect(bx + 2, ps.pos - ps.halfWidth, bw - 4, ps.halfWidth * 2);
          }
        } else {
          ctx.fillStyle = kind === 'fairy' ? '#A855F7' : '#E11D48';
          if (ps.axis === 'v') {
            ctx.fillRect(ps.pos - ps.halfWidth, by + 2, ps.halfWidth * 2, bh - 4);
            ctx.fillStyle = kind === 'fairy' ? '#F43F5E' : '#FFFFFF';
            ctx.fillRect(ps.pos - 3, by + 2, 6, bh - 4);
          } else {
            ctx.fillRect(bx + 2, ps.pos - ps.halfWidth, bw - 4, ps.halfWidth * 2);
            ctx.fillStyle = kind === 'fairy' ? '#F43F5E' : '#FFFFFF';
            ctx.fillRect(bx + 2, ps.pos - 3, bw - 4, 6);
          }
        }
      }

      // Shrinking Gaze / Shadow Fang Rings
      for (const g of this.gazeRings) {
        const rem = Math.max(0, 1 - g.age / g.telegraphDuration);
        const rad = Math.round(6 + rem * 18);
        ctx.strokeStyle =
          Math.floor(nowSec * 18) % 2 === 0
            ? kind === 'fairy'
              ? '#C084FC'
              : '#EF4444'
            : kind === 'fairy'
            ? '#F43F5E'
            : '#FACC15';
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(g.x) - rad, Math.round(g.y) - rad, rad * 2, rad * 2);
      }

      // Quake Floor Spikes (T-Rex Pattern 1)
      for (const q of this.quakeHazards) {
        if (q.age < q.telegraphDuration) {
          ctx.fillStyle =
            Math.floor(nowSec * 18) % 2 === 0
              ? 'rgba(239, 68, 68, 0.35)'
              : 'rgba(250, 204, 21, 0.2)';
          ctx.fillRect(bx + 2, by + bh - 15, bw - 4, 13);
        } else {
          for (let sx = bx + 4; sx < bx + bw - 6; sx += 8) {
            ctx.fillStyle = '#E2E8F0';
            ctx.fillRect(sx, by + bh - 14, 6, 12);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(sx + 2, by + bh - 16, 2, 4);
          }
        }
      }

      // Electrified Cyber-Web Zones (Spider Pattern 1)
      for (const cw of this.cyberWebs) {
        const firing = cw.age >= cw.telegraphDuration;
        ctx.strokeStyle = firing
          ? Math.floor(nowSec * 16) % 2 === 0
            ? '#EC4899'
            : '#67E8F9'
          : 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = firing ? 2 : 1;
        ctx.strokeRect(Math.round(cw.x - cw.r), Math.round(cw.y - cw.r), cw.r * 2, cw.r * 2);
        if (firing) {
          ctx.beginPath();
          ctx.moveTo(cw.x - cw.r, cw.y - cw.r);
          ctx.lineTo(cw.x + cw.r, cw.y + cw.r);
          ctx.moveTo(cw.x + cw.r, cw.y - cw.r);
          ctx.lineTo(cw.x - cw.r, cw.y + cw.r);
          ctx.stroke();
        }
      }

      // Laser Warning Telegraphs
      for (const l of this.bossLasers) {
        if (l.age < l.telegraphDuration) {
          ctx.save();
          ctx.strokeStyle =
            Math.floor(nowSec * 16) % 2 === 0
              ? kind === 'spider'
                ? '#EC4899'
                : '#EF4444'
              : '#FACC15';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(l.x1, l.y1);
          ctx.lineTo(l.x1 + Math.cos(l.angle) * l.length, l.y1 + Math.sin(l.angle) * l.length);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Collectible Torches inside the Spider Battle Box (slows the chasing spider, 0 Boss DMG)!
      for (const gt of this.groundTorches) {
        const gx = Math.round(gt.x);
        const gy = Math.round(gt.y + Math.sin(nowSec * 6 + gt.id));
        this.drawPixelTorchSprite(ctx, gx, gy, nowSec, gt.id);
      }

      // T-Rex Snapping Jaw Charges inside the Battle Box!
      for (const jc of this.trexJawCharges) {
        this.drawChargingTrexJawsInBox(ctx, jc, nowSec);
      }

      // Chasing Mini Robo-Spider + Fired Torch Shots inside the Battle Box!
      if (kind === 'spider') {
        for (const cs of this.chickShots) {
          this.drawPixelTorchSprite(ctx, Math.round(cs.x), Math.round(cs.y) + 2, nowSec, 3);
        }
        this.drawMiniChasingSpiderInBox(ctx, nowSec);
      }

      // Enemy Bullets & Spinning Bones
      for (const b of this.boxBullets) {
        const px = Math.round(b.x);
        const py = Math.round(b.y);
        if (b.spinBone) {
          const vert = Math.floor(b.age * 14) % 2 === 0;
          ctx.fillStyle = b.color;
          ctx.fillRect(px - (vert ? 1 : 4), py - (vert ? 4 : 1), vert ? 3 : 8, vert ? 8 : 3);
        } else {
          ctx.fillStyle = b.color;
          ctx.fillRect(px - 3, py - 3, 6, 6);
          ctx.fillStyle = b.coreColor;
          ctx.fillRect(px - 1, py - 1, 2, 2);
        }
      }

      // Active Firing Lasers
      for (const l of this.bossLasers) {
        if (l.age >= l.telegraphDuration) {
          const ex = l.x1 + Math.cos(l.angle) * l.length;
          const ey = l.y1 + Math.sin(l.angle) * l.length;
          const outer =
            kind === 'spider' ? '#EC4899' : kind === 'fairy' ? '#A855F7' : '#E11D48';
          const mid =
            kind === 'spider' ? '#22D3EE' : kind === 'fairy' ? '#F43F5E' : '#FACC15';
          for (const [col, w] of [
            [outer, 5],
            [mid, 3],
            ['#FFFFFF', 1],
          ] as [string, number][]) {
            ctx.strokeStyle = col;
            ctx.lineWidth = w;
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(ex, ey);
            ctx.stroke();
          }
        }
      }

      // THE TINY YELLOW CHICK INSIDE THE BATTLE BOX!
      if (this.defendShieldActive) {
        ctx.strokeStyle = Math.floor(nowSec * 12) % 2 === 0 ? '#67E8F9' : '#38BDF8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(Math.round(this.chickX) - 7.5, Math.round(this.chickY) - 7.5, 15, 15);
      }
      this.drawTinyYellowChick(
        ctx,
        this.chickX,
        this.chickY,
        this.chickFacingLeft,
        nowSec,
        true
      );
      if (kind === 'spider' && this.heldTorches > 0) {
        const torchOffsetX = this.chickFacingLeft ? -6 : 6;
        this.drawPixelTorchSprite(
          ctx,
          Math.round(this.chickX + torchOffsetX),
          Math.round(this.chickY + 1),
          nowSec,
          5
        );
      }

      ctx.restore();
    }

    ctx.restore(); // End Battle Box visual offset (boxOx, boxOy)

    // Thrown Torches / Spears / Shock Bolts / Mash Peck Sparks flying into the Boss!
    for (const tt of this.thrownTorches) {
      const tx = Math.round(tt.x);
      const ty = Math.round(tt.y);
      if (tt.isMashSpark) {
        ctx.fillStyle = kind === 'fairy' ? '#C084FC' : '#FACC15';
        ctx.fillRect(tx - 3, ty - 2, 6, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(tx - 1, ty - 1, 3, 2);
      } else if (kind === 'trex') {
        this.drawPixelBoneSpearSprite(ctx, tx, ty);
      } else if (kind === 'spider') {
        this.drawPixelShockBoltSprite(ctx, tx, ty, nowSec, 2);
      } else {
        this.drawPixelTorchSprite(ctx, tx, ty, nowSec, 2);
      }
    }

    for (const r of this.rings) {
      const rad = Math.round(r.maxR * (r.age / r.lifetime));
      const rx = this.battlePhase === 'dodge' ? r.x + boxOx : r.x;
      const ry = this.battlePhase === 'dodge' ? r.y + boxOy : r.y;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(
        Math.round(rx - rad),
        Math.round(ry - rad * 0.6),
        rad * 2,
        Math.round(rad * 1.2)
      );
    }

    ctx.restore();

    // 6. Bottom Party Status & Action Command Strip (y = 140..170)
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 140, PUZZLE_CANVAS_W, 30);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(0, 140, PUZZLE_CANVAS_W, 2);

    this.drawTinyYellowChick(ctx, 11, 155, false, nowSec, false);
    this.drawBattleText(
      ctx,
      `HP ${Math.ceil(this.playerHp)}/${this.playerMaxHp}`,
      21,
      152,
      7.6,
      '#FEF08A',
      'left',
      2.4
    );
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(21, 156, 66, 7);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(21, 156, Math.round(66 * (this.playerHp / this.playerMaxHp)), 7);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1;
    ctx.strokeRect(21.5, 156.5, 65, 6);

    const btns: { label: string; x: number; w: number; col: string }[] = [
      { label: 'FIGHT', x: 96, w: 78, col: '#FB923C' },
      { label: 'ACT', x: 178, w: 78, col: '#38BDF8' },
    ];
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      const sel =
        (this.battlePhase === 'menu' && this.menuIndex === i) ||
        (this.battlePhase === 'act' && i === 1);
      ctx.fillStyle = sel ? '#312E81' : '#0F172A';
      ctx.fillRect(b.x, 144, b.w, 22);
      ctx.strokeStyle = sel ? '#FACC15' : b.col;
      ctx.lineWidth = sel ? 1.5 : 1;
      ctx.strokeRect(b.x + 0.5, 144.5, b.w - 1, 21);

      if (sel) {
        this.drawTinyYellowChick(ctx, b.x + 9, 155, false, nowSec, false);
      }
      this.drawBattleText(
        ctx,
        b.label,
        b.x + b.w * 0.5 + (sel ? 4 : 0),
        158,
        8.4,
        sel ? '#FEF08A' : b.col,
        'center',
        2.4
      );
    }
  }

  // ==================== OVERWORLD BEACH & CAVE RENDERING ====================

  private drawBeachButton(
    ctx: CanvasRenderingContext2D,
    btn: HiddenButtonState,
    ox: number,
    oy: number,
    nowSec: number
  ): void {
    const sx = Math.round(btn.x - ox);
    const sy = Math.round(btn.y - oy);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(sx - 6, sy - 5, 12, 9);
    ctx.fillStyle = '#78716C';
    ctx.fillRect(sx - 5, sy - 4, 10, 7);

    const lift = btn.pressed ? 0 : 2;
    ctx.fillStyle = btn.pressed ? '#0D9488' : '#9F1239';
    ctx.fillRect(sx - 4, sy - 3, 8, 5);
    ctx.fillStyle = btn.pressed
      ? '#2DD4BF'
      : Math.floor(nowSec * 3 + btn.id) % 2 === 0
      ? '#FB7185'
      : '#F43F5E';
    ctx.fillRect(sx - 4, sy - 3 - lift, 8, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 2, sy - 2 - lift, 2, 1);
  }

  private drawWestPalmGrove(ctx: CanvasRenderingContext2D, ox: number, oy: number, nowSec: number): void {
    const x = Math.round(76 - ox);
    const y = Math.round(105 - oy);
    const shift = this.sideShift(76);
    const sway = Math.round(Math.sin(nowSec * 2.2));
    const playerBehind = Math.hypot(this.playerX - 76, this.playerY - 84) <= 26;

    ctx.fillStyle = 'rgba(120, 53, 15, 0.25)';
    ctx.fillRect(x - 20, y - 2, 40, 10);

    ctx.save();
    if (playerBehind) ctx.globalAlpha = 0.42;

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 13, y - 10, 26, 15);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(x - 12, y - 9, 24, 13);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(x - 10, y - 8, 20, 8);
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(x - 7, y - 6, 3, 3);
    ctx.fillRect(x + 5, y - 4, 3, 3);

    for (let seg = 0; seg < 6; seg++) {
      const tx = x + Math.round(seg * 0.4 * shift) - 4;
      const ty = y - 12 - seg * 5;
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(tx - 1, ty - 1, 9, 6);
      ctx.fillStyle = seg % 2 === 0 ? '#92400E' : '#B45309';
      ctx.fillRect(tx, ty, 7, 5);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(tx + 1, ty, 3, 4);
    }

    const cx = x + shift + sway;
    const cy = y - 42;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(cx - 22, cy - 6, 44, 14);
    ctx.fillRect(cx - 14, cy - 11, 28, 22);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(cx - 21, cy - 5, 42, 12);
    ctx.fillRect(cx - 13, cy - 10, 26, 20);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(cx - 18, cy - 7, 36, 7);
    ctx.fillRect(cx - 10, cy - 9, 20, 5);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(cx - 4, cy + 4, 4, 4);
    ctx.fillRect(cx + 1, cy + 5, 4, 4);

    ctx.restore();
  }

  private drawEastSeaStackRock(ctx: CanvasRenderingContext2D, ox: number, oy: number): void {
    const x = Math.round(344 - ox);
    const y = Math.round(103 - oy);
    const shift = this.sideShift(344);
    const playerBehind = Math.hypot(this.playerX - 344, this.playerY - 80) <= 26;

    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x - 24, y - 6, 48, 18);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(x - 21, y - 4, 42, 14);

    ctx.save();
    if (playerBehind) ctx.globalAlpha = 0.42;

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 17, y - 26, 34, 34);
    ctx.fillRect(x - 12 + shift, y - 38, 24, 14);

    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 16, y - 25, 32, 32);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x - 15, y - 20, 30, 26);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x - 15, y - 25, 30, 6);
    ctx.fillRect(x - 11 + shift, y - 37, 22, 12);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x - 10 + shift, y - 37, 20, 5);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(x - 9 + shift, y - 36, 7, 3);
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(x + 11, y + 1, 5, 4);

    ctx.restore();
  }

  private drawBeachCabana(ctx: CanvasRenderingContext2D, ox: number, oy: number): void {
    const x = Math.round(97 - ox);
    const y = Math.round(175 - oy);
    const shift = this.sideShift(97);
    const playerBehind = Math.hypot(this.playerX - 97, this.playerY - 154) <= 26;

    ctx.fillStyle = 'rgba(120, 53, 15, 0.25)';
    ctx.fillRect(x - 18, y - 1, 36, 9);

    ctx.save();
    if (playerBehind) ctx.globalAlpha = 0.42;

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 14, y - 14, 28, 20);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x - 13, y - 8, 26, 13);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(x - 13, y - 13, 26, 6);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 11, y - 5, 22, 2);
    ctx.fillRect(x - 11, y + 1, 22, 2);

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 2, y - 34, 4, 22);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x - 1, y - 34, 2, 22);

    const ux = x + shift;
    const uy = y - 38;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(ux - 20, uy - 5, 40, 13);
    ctx.fillRect(ux - 14, uy - 9, 28, 6);
    for (let s = -3; s <= 2; s++) {
      ctx.fillStyle = Math.abs(s) % 2 === 0 ? '#EF4444' : '#FFFBEB';
      ctx.fillRect(ux + s * 6 + 1, uy - 4, 6, 11);
    }
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(ux - 2, uy - 11, 4, 3);

    ctx.restore();
  }

  private drawSlidingCliffRock(ctx: CanvasRenderingContext2D, ox: number, oy: number): void {
    const slidePx = Math.round(this.rockSlideProgress * 36);
    const rx = Math.round(210 + slidePx - ox);
    const ry = Math.round(40 - oy);
    const shift = this.sideShift(210 + slidePx);

    if (slidePx > 2) {
      ctx.fillStyle = '#D97706';
      ctx.fillRect(Math.round(198 - ox), ry + 11, slidePx, 4);
    }

    ctx.fillStyle = 'rgba(24, 20, 37, 0.35)';
    ctx.fillRect(rx - 17, ry + 11, 34, 5);

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(rx - 16, ry - 16, 32, 30);
    ctx.fillRect(rx - 13 + shift, ry - 20, 26, 6);

    ctx.fillStyle = '#57534E';
    ctx.fillRect(rx - 15, ry - 10, 30, 23);
    ctx.fillStyle = '#78716C';
    ctx.fillRect(rx - 13, ry - 10, 26, 17);
    ctx.fillStyle = '#A8A29E';
    ctx.fillRect(rx - 15, ry - 15, 30, 6);
    ctx.fillRect(rx - 12 + shift, ry - 19, 24, 5);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(rx - 10 + shift, ry - 18, 9, 3);
    ctx.fillStyle = this.isDoorUnlocked() ? '#2DD4BF' : '#44403C';
    ctx.fillRect(rx - 3, ry - 2, 6, 6);
    ctx.fillStyle = this.isDoorUnlocked() ? '#CCFBF1' : '#292524';
    ctx.fillRect(rx - 1, ry, 2, 2);
  }

  private drawOverworldPlayerSprite(
    ctx: CanvasRenderingContext2D,
    screenX: number,
    screenY: number
  ): void {
    const spr = PIXEL_ATLAS.getChickenSprite('pecker') ?? PIXEL_ATLAS.getChickenSprite('bantam');
    const stepping = Math.sin(this.walkPhase) > 0.35;
    const hopY = stepping ? -1 : 0;

    ctx.fillStyle = 'rgba(24, 20, 37, 0.32)';
    ctx.fillRect(Math.round(screenX) - 6, Math.round(screenY) - 2, 12, 4);

    if (!spr) return;
    const frame = stepping ? spr.attack : spr.idle;

    ctx.save();
    ctx.translate(Math.round(screenX), Math.round(screenY) + hopY);
    if (this.facingLeft) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(frame, -13, -22);
    ctx.restore();
  }

  private renderBeachRoom(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const shakeX = this.shakeTimer > 0 ? Math.round(Math.sin(this.shakeTimer * 55) * 2) : 0;
    const ox = Math.round(this.camX) - shakeX;
    const oy = Math.round(this.camY);

    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(0, 0, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H);

    ctx.fillStyle = '#FCD34D';
    for (let wy = 62; wy < 194; wy += 22) {
      for (let wx = 18; wx < BEACH_W - 18; wx += 36) {
        const sx = wx + ((wy * 7) % 16) - ox;
        const sy = wy - oy;
        ctx.fillRect(sx, sy, 10, 2);
        ctx.fillRect(sx + 3, sy + 2, 5, 1);
      }
    }

    const cliffBot = 52 - oy;
    if (cliffBot > 0) {
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(0, -oy, PUZZLE_CANVAS_W, 14);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(0, 11 - oy, PUZZLE_CANVAS_W, 3);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, 14 - oy, PUZZLE_CANVAS_W, 2);

      ctx.fillStyle = '#B45309';
      ctx.fillRect(0, 16 - oy, PUZZLE_CANVAS_W, 36);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(0, 16 - oy, PUZZLE_CANVAS_W, 12);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(0, 42 - oy, PUZZLE_CANVAS_W, 10);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, 52 - oy, PUZZLE_CANVAS_W, 2);

      ctx.fillStyle = '#78350F';
      for (let cx = 24; cx < BEACH_W; cx += 44) {
        if (Math.abs(cx - 210) < 28) continue;
        ctx.fillRect(cx - ox, 18 - oy, 2, 30);
        ctx.fillRect(cx + 12 - ox, 26 - oy, 2, 22);
      }

      const caveX = 210 - ox;
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(caveX - 14, 21 - oy, 28, 33);
      ctx.fillRect(caveX - 11, 18 - oy, 22, 4);
      ctx.fillStyle = '#090D16';
      ctx.fillRect(caveX - 12, 23 - oy, 24, 31);
      ctx.fillRect(caveX - 9, 20 - oy, 18, 4);
      if (this.rockSlideProgress > 0.1) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
        ctx.fillRect(caveX - 8, 34 - oy, 16, 20);
      }

      const runeOffsets = [-18, 0, 18];
      for (let i = 0; i < 3; i++) {
        const lit = this.buttons[i]?.pressed ?? false;
        const rx = caveX + runeOffsets[i];
        const ry = 9 - oy;
        ctx.fillStyle = OUTLINE;
        ctx.fillRect(rx - 4, ry - 4, 8, 8);
        ctx.fillStyle = lit ? '#2DD4BF' : '#57534E';
        ctx.fillRect(rx - 3, ry - 3, 6, 6);
        if (lit) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(rx - 1, ry - 2, 2, 2);
        }
      }
    }

    const waveShift = Math.round(Math.sin(nowSec * 2.4) * 3);
    const wetY = 196 - oy;
    if (wetY < PUZZLE_CANVAS_H) {
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(0, wetY, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H - wetY);
      const shallowY = 205 + waveShift - oy;
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, shallowY, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H - shallowY);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, shallowY, PUZZLE_CANVAS_W, 2);
      for (let fx = 0; fx < PUZZLE_CANVAS_W; fx += 18) {
        ctx.fillRect(fx + ((Math.floor(nowSec * 6) * 3) % 9), shallowY + 2, 8, 1);
      }
      const deepY = 218 - oy;
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(0, deepY, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H - deepY);
      ctx.fillStyle = '#BAE6FD';
      for (let sx = 10; sx < PUZZLE_CANVAS_W; sx += 32) {
        const gl = (sx + Math.floor(nowSec * 12)) % PUZZLE_CANVAS_W;
        ctx.fillRect(gl, deepY + 6, 6, 1);
        ctx.fillRect((gl + 16) % PUZZLE_CANVAS_W, deepY + 14, 5, 1);
      }
    }

    for (const d of BEACH_DECOR_SHELLS) {
      const dx = d.x - ox;
      const dy = d.y - oy;
      if (dx < -8 || dx > PUZZLE_CANVAS_W + 8 || dy < -8 || dy > PUZZLE_CANVAS_H + 8) continue;
      if (d.kind === 'shell') {
        ctx.fillStyle = '#FFF1F2';
        ctx.fillRect(dx - 2, dy - 2, 5, 4);
        ctx.fillStyle = '#FB7185';
        ctx.fillRect(dx - 1, dy - 1, 3, 2);
      } else if (d.kind === 'star') {
        ctx.fillStyle = '#F97316';
        ctx.fillRect(dx - 2, dy - 1, 5, 3);
        ctx.fillRect(dx - 1, dy - 2, 3, 5);
        ctx.fillStyle = '#FED7AA';
        ctx.fillRect(dx, dy, 1, 1);
      } else {
        ctx.fillStyle = '#A8A29E';
        ctx.fillRect(dx - 2, dy - 1, 4, 3);
      }
    }

    if (this.moveTarget) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(
        Math.round(this.moveTarget.x - ox) - 4,
        Math.round(this.moveTarget.y - oy) - 2,
        8,
        4
      );
    }

    for (const btn of this.buttons) {
      this.drawBeachButton(ctx, btn, ox, oy, nowSec);
    }

    for (const r of this.rings) {
      const rad = Math.round(r.maxR * (r.age / r.lifetime));
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(
        Math.round(r.x - ox - rad),
        Math.round(r.y - oy - rad * 0.6),
        rad * 2,
        Math.round(rad * 1.2)
      );
    }

    const renderables: { sortY: number; draw: () => void }[] = [
      { sortY: 54, draw: () => this.drawSlidingCliffRock(ctx, ox, oy) },
      { sortY: 112, draw: () => this.drawEastSeaStackRock(ctx, ox, oy) },
      { sortY: 113, draw: () => this.drawWestPalmGrove(ctx, ox, oy, nowSec) },
      { sortY: 183, draw: () => this.drawBeachCabana(ctx, ox, oy) },
      {
        sortY: this.playerY,
        draw: () => this.drawOverworldPlayerSprite(ctx, this.playerX - ox, this.playerY - oy),
      },
    ];
    renderables.sort((a, b) => a.sortY - b.sortY);
    for (const item of renderables) {
      item.draw();
    }

    for (const btn of this.buttons) {
      if (!btn.pressed && Math.hypot(this.playerX - btn.x, this.playerY - btn.y) <= 22) {
        this.drawPixelTag(ctx, '[E/Z] PRESS', btn.x - ox, btn.y - oy - 14, '#FEF08A');
      }
    }
    if (this.isDoorPassable() && Math.hypot(this.playerX - 210, this.playerY - 58) <= 26) {
      this.drawPixelTag(ctx, 'ENTER CAVE', 210 - ox, 26 - oy, '#4ADE80');
    }

    for (const pop of this.popups) {
      const px = Math.round(pop.x - ox);
      const py = Math.round(pop.y - oy);
      this.drawBattleText(ctx, pop.text, px, py, 8.6, pop.color, 'center', 2.5);
    }
  }

  private renderCaveRoom(ctx: CanvasRenderingContext2D, nowSec: number): void {
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H);

    ctx.fillStyle = OUTLINE;
    ctx.fillRect(36, 36, PUZZLE_CANVAS_W - 72, 128);
    ctx.fillStyle = '#44403C';
    ctx.fillRect(38, 22, PUZZLE_CANVAS_W - 76, 30);
    ctx.fillStyle = '#57534E';
    ctx.fillRect(38, 22, PUZZLE_CANVAS_W - 76, 8);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(38, 52, PUZZLE_CANVAS_W - 76, 2);

    ctx.fillStyle = '#292524';
    ctx.fillRect(38, 54, PUZZLE_CANVAS_W - 76, 108);
    ctx.fillStyle = '#3F3A36';
    ctx.fillRect(108, 80, 44, 82);

    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(112, 152, 36, 18);
    ctx.fillStyle = 'rgba(253, 230, 138, 0.22)';
    ctx.fillRect(104, 136, 52, 18);

    for (const tx of [82, 178]) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.fillRect(tx - 16, 42, 32, 26);
      this.drawPixelTorchSprite(ctx, tx, 38, nowSec, tx);
    }

    const drawPedestal = () => {
      const shift = this.sideShift(130);
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(116, 78, 28, 6);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(118, 56, 24, 26);
      ctx.fillStyle = '#57534E';
      ctx.fillRect(119, 64, 22, 17);
      ctx.fillStyle = '#A8A29E';
      ctx.fillRect(119 + shift, 57, 22, 8);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(122 + shift, 58, 16, 6);
      ctx.fillStyle = Math.floor(nowSec * 4) % 2 === 0 ? '#2DD4BF' : '#67E8F9';
      ctx.fillRect(123 + shift, 59, 14, 4);
    };

    if (this.playerY < 80) {
      this.drawOverworldPlayerSprite(ctx, this.playerX, this.playerY);
      drawPedestal();
    } else {
      drawPedestal();
      this.drawOverworldPlayerSprite(ctx, this.playerX, this.playerY);
    }

    if (!this.keypadOpen && this.isNearKeypad()) {
      this.drawPixelTag(ctx, '[E/Z] KEYPAD', 130, 46, '#2DD4BF');
    }
    this.drawBattleText(ctx, 'v BEACH', 130, 165, 8.0, '#E2E8F0', 'center', 2.4);
  }

  public render(canvas: HTMLCanvasElement, nowSec: number): void {
    const targetW = PUZZLE_CANVAS_W * PUZZLE_RENDER_SCALE;
    const targetH = PUZZLE_CANVAS_H * PUZZLE_RENDER_SCALE;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(PUZZLE_RENDER_SCALE, PUZZLE_RENDER_SCALE);
    ctx.imageSmoothingEnabled = false;

    if (this.isBossMode()) {
      this.renderBossBattle(ctx, nowSec);
    } else if (this.room === 'cave') {
      this.renderCaveRoom(ctx, nowSec);
    } else {
      this.renderBeachRoom(ctx, nowSec);
    }

    ctx.restore();
  }

  private drawPixelTag(
    ctx: CanvasRenderingContext2D,
    text: string,
    sx: number,
    sy: number,
    color: string
  ): void {
    const w = Math.max(48, Math.round(text.length * 5.8 + 12));
    const rx = Math.round(sx - w * 0.5);
    const ry = Math.round(sy - 9);
    ctx.fillStyle = 'rgba(9, 13, 22, 0.92)';
    ctx.fillRect(rx, ry, w, 13);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(rx + 0.5, ry + 0.5, w - 1, 12);
    this.drawBattleText(ctx, text, Math.round(sx), ry + 9.5, 7.8, color, 'center', 2.2);
  }
}
