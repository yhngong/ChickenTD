import { PIXEL_ATLAS } from './sprites';

// Native 16-bit RPG pixel resolution (upscaled 2x cleanly in CSS — just like Deltarune & Pokemon DS!)
export const PUZZLE_CANVAS_W = 260;
export const PUZZLE_CANVAS_H = 170;
export const PUZZLE_KEYPAD_CODE = 'COMPLETE';
export const PUZZLE_REDEMPTION_CODE = 'REDEMPTION';

const BEACH_W = 420;
const BEACH_H = 240;

const OUTLINE = '#181425';

export type PuzzleRoomId = 'beach' | 'cave' | 'boss';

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

interface BossProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

interface BossLaser {
  angle: number;
  sweepVel: number;
  age: number;
  telegraphDuration: number;
  fireDuration: number;
}

export interface GroundArrow {
  id: number;
  x: number;
  y: number;
  age: number;
}

interface ThrownArrow {
  x: number;
  y: number;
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
  // 1. West Palm Grove trunk & bush base (Button #1 is tucked behind it at (76, 84)!)
  { x0: 65, y0: 96, x1: 87, y1: 112 },
  // 2. East Craggy Sea-Stack Rock base (Button #2 is tucked behind it at (344, 80)!)
  { x0: 328, y0: 92, x1: 360, y1: 112 },
  // 3. South-West Striped Beach Cabana / Driftwood Crate base (Button #3 is behind it at (97, 154)!)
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

  // Seraphim Boss Fight State (on Moonlit Sea-Cliff Cove)
  public bossX = 130;
  public bossY = 38;
  public bossHp = 100;
  public bossMaxHp = 100;
  public playerHp = 5;
  public playerMaxHp = 5;
  public heldArrows = 0;
  private playerInvuln = 0;
  private bossHitFlash = 0;
  private bossTime = 0;
  private projCooldown = 1.25;
  private laserCooldown = 2.8;
  private arrowSpawnTimer = 1.8;
  private nextArrowId = 1;
  private bossProjectiles: BossProjectile[] = [];
  private bossLasers: BossLaser[] = [];
  public groundArrows: GroundArrow[] = [];
  private thrownArrows: ThrownArrow[] = [];
  private playerDefeated = false;

  private heldKeys = new Set<string>();
  private moveTarget: { x: number; y: number } | null = null;
  private popups: FloatingText[] = [];
  private rings: SandRing[] = [];

  public onStatusChange: (() => void) | null = null;
  public onOpenKeypad: (() => void) | null = null;
  public onButtonPressedSound: ((count: number) => void) | null = null;
  public onDoorUnlockedSound: (() => void) | null = null;
  public onBossDefeated: (() => void) | null = null;
  public onPlayerDefeatedInBoss: (() => void) | null = null;

  constructor() {
    this.reset();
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
    this.popups = [];
    this.rings = [];
    this.bossProjectiles = [];
    this.bossLasers = [];
    this.groundArrows = [];
    this.thrownArrows = [];

    this.buttons = [
      // Behind West Palm Tree Grove
      { id: 0, x: 76, y: 84, pressed: false, pressAnim: 0 },
      // Behind East Craggy Sea-Stack Rock
      { id: 1, x: 344, y: 80, pressed: false, pressAnim: 0 },
      // Behind South-West Beach Cabana & Driftwood Crate
      { id: 2, x: 97, y: 154, pressed: false, pressAnim: 0 },
    ];

    this.syncCameraImmediate();
    if (this.onStatusChange) this.onStatusChange();
  }

  public getRoom(): PuzzleRoomId {
    return this.room;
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

  public enterBossRoom(): void {
    this.room = 'boss';
    this.keypadOpen = false;
    this.completed = false;
    this.playerDefeated = false;
    this.playerX = 130;
    this.playerY = 132;
    this.facingLeft = false;
    this.walkPhase = 0;
    this.camX = 0;
    this.camY = 0;
    this.heldKeys.clear();
    this.moveTarget = null;

    this.bossX = 130;
    this.bossY = 36;
    this.bossHp = 100;
    this.bossMaxHp = 100;
    this.playerHp = 5;
    this.playerMaxHp = 5;
    this.playerInvuln = 1.0;
    this.heldArrows = 0;
    this.bossHitFlash = 0;
    this.bossTime = 0;
    this.projCooldown = 1.25;
    this.laserCooldown = 2.8;
    this.arrowSpawnTimer = 1.8;
    this.bossProjectiles = [];
    this.bossLasers = [];
    this.thrownArrows = [];
    this.popups = [
      {
        text: 'SERAPHIM!',
        x: 130,
        y: 66,
        color: '#FEF08A',
        age: 0,
        lifetime: 1.3,
      },
    ];
    this.rings = [];
    this.groundArrows = [
      { id: this.nextArrowId++, x: 64, y: 112, age: 0 },
      { id: this.nextArrowId++, x: 196, y: 112, age: 0 },
    ];
    if (this.onStatusChange) this.onStatusChange();
  }

  public isBossMode(): boolean {
    return this.room === 'boss';
  }

  public isPlayerDefeated(): boolean {
    return this.playerDefeated;
  }

  public setKeyDown(key: string, isDown: boolean): void {
    const k = key.toLowerCase();
    if (isDown) {
      this.heldKeys.add(k);
      this.moveTarget = null;
    } else {
      this.heldKeys.delete(k);
    }
  }

  public clearInputs(): void {
    this.heldKeys.clear();
    this.moveTarget = null;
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

  public throwArrowAtBoss(): boolean {
    if (this.room !== 'boss' || this.completed || this.playerDefeated) return false;
    if (this.heldArrows <= 0) {
      this.popups.push({
        text: 'GET ARROWS!',
        x: this.playerX,
        y: this.playerY - 14,
        color: '#FCA5A5',
        age: 0,
        lifetime: 0.65,
      });
      return false;
    }
    this.heldArrows--;
    this.thrownArrows.push({
      x: this.playerX,
      y: this.playerY - 8,
      age: 0,
    });
    if (this.onButtonPressedSound) this.onButtonPressedSound(1);
    if (this.onStatusChange) this.onStatusChange();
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

    if (this.room === 'boss') {
      return this.throwArrowAtBoss();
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

    if (this.room === 'boss') {
      if (isClickStart && this.heldArrows > 0) {
        if (Math.hypot(canvasX - this.bossX, canvasY - this.bossY) <= 34) {
          this.throwArrowAtBoss();
          return;
        }
      }
      this.moveTarget = {
        x: Math.max(22, Math.min(PUZZLE_CANVAS_W - 22, canvasX)),
        y: Math.max(66, Math.min(PUZZLE_CANVAS_H - 18, canvasY)),
      };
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

    // Beach room: convert screen coords -> world coords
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

    if (this.room === 'boss') {
      return {
        x: Math.max(20, Math.min(PUZZLE_CANVAS_W - 20, nx)),
        y: Math.max(66, Math.min(PUZZLE_CANVAS_H - 16, ny)),
      };
    }

    if (this.room === 'cave') {
      let x = Math.max(46, Math.min(PUZZLE_CANVAS_W - 46, nx));
      let y = Math.max(52, Math.min(162, ny));
      // Keypad stone pedestal collision [118, 66, 142, 82]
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

    // Beach room collision: cliff wall at y < 55 (except open cave mouth x=200..220 when rock slid aside!)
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

  private damagePlayerInBoss(): void {
    if (this.playerInvuln > 0 || this.playerDefeated || this.completed) return;
    this.playerHp = Math.max(0, this.playerHp - 1);
    this.playerInvuln = 1.15;
    this.shakeTimer = 0.22;
    this.rings.push({
      x: this.playerX,
      y: this.playerY,
      color: '#EF4444',
      age: 0,
      lifetime: 0.35,
      maxR: 16,
    });
    this.popups.push({
      text: '-1 HP',
      x: this.playerX,
      y: this.playerY - 12,
      color: '#F87171',
      age: 0,
      lifetime: 0.7,
    });
    if (this.onStatusChange) this.onStatusChange();
    if (this.playerHp <= 0) {
      this.playerDefeated = true;
      this.clearInputs();
      if (this.onPlayerDefeatedInBoss) this.onPlayerDefeatedInBoss();
    }
  }

  private spawnRandomGroundArrow(): void {
    for (let tries = 0; tries < 8; tries++) {
      const ax = Math.round(34 + Math.random() * (PUZZLE_CANVAS_W - 68));
      const ay = Math.round(76 + Math.random() * 68);
      if (Math.hypot(ax - this.playerX, ay - this.playerY) >= 28) {
        this.groundArrows.push({ id: this.nextArrowId++, x: ax, y: ay, age: 0 });
        return;
      }
    }
    this.groundArrows.push({ id: this.nextArrowId++, x: 130, y: 108, age: 0 });
  }

  private tickBossCombat(dt: number): void {
    if (this.completed || this.playerDefeated) return;

    this.bossTime += dt;
    this.playerInvuln = Math.max(0, this.playerInvuln - dt);
    this.bossHitFlash = Math.max(0, this.bossHitFlash - dt * 5.0);

    const enraged = this.bossHp <= this.bossMaxHp * 0.5;
    const rage = enraged ? 1.32 : 1.0;

    // 1. Seraphim hovers & glides across the Moonlit Cove sky
    this.bossX = 130 + Math.sin(this.bossTime * 0.95 * rage) * 74;
    this.bossY = 36 + Math.cos(this.bossTime * 1.6 * rage) * 6;

    // 2. Spawn & collect Golden Arrows on the sand
    this.arrowSpawnTimer -= dt;
    if (this.groundArrows.length < 3 && this.arrowSpawnTimer <= 0) {
      this.arrowSpawnTimer = 1.85;
      this.spawnRandomGroundArrow();
    }
    for (const ga of this.groundArrows) {
      ga.age += dt;
    }

    for (let i = this.groundArrows.length - 1; i >= 0; i--) {
      const ga = this.groundArrows[i];
      if (Math.hypot(this.playerX - ga.x, this.playerY - ga.y) <= 15 && this.heldArrows < 5) {
        this.groundArrows.splice(i, 1);
        this.heldArrows++;
        this.rings.push({
          x: ga.x,
          y: ga.y,
          color: '#FACC15',
          age: 0,
          lifetime: 0.35,
          maxR: 14,
        });
        this.popups.push({
          text: '+ARROW',
          x: ga.x,
          y: ga.y - 10,
          color: '#FEF08A',
          age: 0,
          lifetime: 0.7,
        });
        if (this.onButtonPressedSound) this.onButtonPressedSound(this.heldArrows);
        if (this.onStatusChange) this.onStatusChange();
      }
    }

    // 3. Seraphim Thrown Projectile Volleys
    this.projCooldown -= dt;
    if (this.projCooldown <= 0) {
      this.projCooldown = enraged ? 1.22 : 1.62;
      const aim = Math.atan2(this.playerY - this.bossY, this.playerX - this.bossX);
      const count = enraged ? 5 : 3;
      const step = 0.25;
      const spd = 82 * rage;
      for (let k = 0; k < count; k++) {
        const ang = aim + (k - (count - 1) * 0.5) * step;
        this.bossProjectiles.push({
          x: this.bossX,
          y: this.bossY + 6,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          age: 0,
        });
      }
    }

    // 4. Seraphim Searing Lasers (telegraphed warning -> blazing sweep)
    this.laserCooldown -= dt;
    if (this.laserCooldown <= 0) {
      this.laserCooldown = enraged ? 3.2 : 4.0;
      const aim = Math.atan2(this.playerY - this.bossY, this.playerX - this.bossX);
      const sweepDir = this.playerX >= this.bossX ? 1 : -1;
      if (enraged) {
        this.bossLasers.push({
          angle: aim - 0.22,
          sweepVel: 0.22 * sweepDir,
          age: 0,
          telegraphDuration: 0.95,
          fireDuration: 0.76,
        });
        this.bossLasers.push({
          angle: aim + 0.22,
          sweepVel: -0.22 * sweepDir,
          age: 0,
          telegraphDuration: 0.95,
          fireDuration: 0.76,
        });
      } else {
        this.bossLasers.push({
          angle: aim,
          sweepVel: 0.26 * sweepDir,
          age: 0,
          telegraphDuration: 0.95,
          fireDuration: 0.78,
        });
      }
    }

    // 5. Advance enemy projectiles
    let wProj = 0;
    for (let i = 0; i < this.bossProjectiles.length; i++) {
      const p = this.bossProjectiles[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (Math.hypot(p.x - this.playerX, p.y - this.playerY) <= 9) {
        this.damagePlayerInBoss();
        continue;
      }
      if (p.age < 3.8 && p.x > -10 && p.x < PUZZLE_CANVAS_W + 10 && p.y > -10 && p.y < PUZZLE_CANVAS_H + 10) {
        this.bossProjectiles[wProj++] = p;
      }
    }
    this.bossProjectiles.length = wProj;

    // 6. Advance Seraphim lasers
    let wLas = 0;
    for (let i = 0; i < this.bossLasers.length; i++) {
      const l = this.bossLasers[i];
      l.age += dt;
      if (l.age >= l.telegraphDuration) {
        l.angle += l.sweepVel * dt;
        const endX = this.bossX + Math.cos(l.angle) * 260;
        const endY = this.bossY + Math.sin(l.angle) * 260;
        const d = distToSegment2D(this.playerX, this.playerY, this.bossX, this.bossY, endX, endY);
        if (d <= 8) {
          this.damagePlayerInBoss();
        }
      }
      if (l.age < l.telegraphDuration + l.fireDuration) {
        this.bossLasers[wLas++] = l;
      }
    }
    this.bossLasers.length = wLas;

    // 7. Advance thrown player arrows
    let wArr = 0;
    for (let i = 0; i < this.thrownArrows.length; i++) {
      const ta = this.thrownArrows[i];
      ta.age += dt;
      const dx = this.bossX - ta.x;
      const dy = this.bossY - ta.y;
      const dist = Math.hypot(dx, dy);
      const spd = 230;
      if (dist <= 15 || ta.age > 1.5) {
        this.bossHp = Math.max(0, this.bossHp - 12.5);
        this.bossHitFlash = 1.0;
        this.shakeTimer = 0.18;
        this.rings.push({
          x: this.bossX,
          y: this.bossY,
          color: '#FACC15',
          age: 0,
          lifetime: 0.4,
          maxR: 22,
        });
        this.popups.push({
          text: '-HIT!',
          x: this.bossX,
          y: this.bossY - 12,
          color: '#FEF08A',
          age: 0,
          lifetime: 0.7,
        });
        if (this.onDoorUnlockedSound) this.onDoorUnlockedSound();
        if (this.onStatusChange) this.onStatusChange();

        if (this.bossHp <= 0) {
          this.completed = true;
          this.bossProjectiles = [];
          this.bossLasers = [];
          this.clearInputs();
          if (this.onBossDefeated) this.onBossDefeated();
          return;
        }
      } else {
        ta.x += (dx / dist) * spd * dt;
        ta.y += (dy / dist) * spd * dt;
        this.thrownArrows[wArr++] = ta;
      }
    }
    this.thrownArrows.length = wArr;
  }

  public tick(dtSec: number): void {
    const dt = Math.max(0.001, Math.min(0.08, dtSec));

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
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

    // Player Movement (Deltarune / Pokemon 8-way walking!)
    if (!this.keypadOpen && !this.completed && !this.playerDefeated) {
      let ix = 0;
      let iy = 0;
      if (this.heldKeys.has('a') || this.heldKeys.has('arrowleft')) ix -= 1;
      if (this.heldKeys.has('d') || this.heldKeys.has('arrowright')) ix += 1;
      if (this.heldKeys.has('w') || this.heldKeys.has('arrowup')) iy -= 1;
      if (this.heldKeys.has('s') || this.heldKeys.has('arrowdown')) iy += 1;

      const speed = this.room === 'boss' ? 92 : 84;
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
        // Stepping onto a hidden beach button presses it!
        for (let i = 0; i < this.buttons.length; i++) {
          const b = this.buttons[i];
          if (!b.pressed && Math.hypot(this.playerX - b.x, this.playerY - b.y) <= 11) {
            this.pressButtonByIndex(i);
          }
        }
        // Walking into the opened Cliff Cave Mouth enters the Secret Cave!
        if (
          this.isDoorPassable() &&
          Math.abs(this.playerX - 210) <= 12 &&
          this.playerY <= 43
        ) {
          this.enterCaveRoom();
          return;
        }
      } else if (this.room === 'cave') {
        // Walking out the bottom cave mouth returns to the Beach
        if (this.playerY >= 156) {
          this.exitCaveToBeach();
          return;
        }
        // Stepping right up to the Cave Keypad opens it!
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

    if (this.room === 'boss') {
      this.tickBossCombat(dt);
    }

    // Smooth camera follow on Beach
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

    // Popups & rings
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

  // ==================== CRISP POKEMON / DELTARUNE 2.5D PIXEL ART RENDERING ====================

  private sideShift(worldX: number): number {
    // Subtle Pokemon DS Gen-5 2.5D lateral parallax on vertical structures!
    const center = this.camX + PUZZLE_CANVAS_W * 0.5;
    return Math.max(-3, Math.min(3, Math.round((worldX - center) * 0.03)));
  }

  private drawBeachButton(
    ctx: CanvasRenderingContext2D,
    btn: HiddenButtonState,
    ox: number,
    oy: number,
    nowSec: number
  ): void {
    const sx = Math.round(btn.x - ox);
    const sy = Math.round(btn.y - oy);
    // Stone socket base
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(sx - 6, sy - 5, 12, 9);
    ctx.fillStyle = '#78716C';
    ctx.fillRect(sx - 5, sy - 4, 10, 7);

    // Raised 2.5D button cap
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

    // Ground shadow on sand
    ctx.fillStyle = 'rgba(120, 53, 15, 0.25)';
    ctx.fillRect(x - 20, y - 2, 40, 10);

    ctx.save();
    if (playerBehind) ctx.globalAlpha = 0.42;

    // Tropical hibiscus bush at trunk base
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 13, y - 10, 26, 15);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(x - 12, y - 9, 24, 13);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(x - 10, y - 8, 20, 8);
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(x - 7, y - 6, 3, 3);
    ctx.fillRect(x + 5, y - 4, 3, 3);

    // 2.5D Segmented Curved Palm Trunk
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

    // Coconuts + Wide Lush Pixel Palm Fronds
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
    // Coconuts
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

    // Shallow turquoise tidepool around rock base
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x - 24, y - 6, 48, 18);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(x - 21, y - 4, 42, 14);

    ctx.save();
    if (playerBehind) ctx.globalAlpha = 0.42;

    // Tall 2.5D Stepped Craggy Sea-Stack Spire (front face + lighter top ledges + side depth!)
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 17, y - 26, 34, 34);
    ctx.fillRect(x - 12 + shift, y - 38, 24, 14);

    // Side 2.5D face
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 16, y - 25, 32, 32);
    // Front sunlit stone face
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x - 15, y - 20, 30, 26);
    // Top flat 2.5D rock ledges
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x - 15, y - 25, 30, 6);
    ctx.fillRect(x - 11 + shift, y - 37, 22, 12);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x - 10 + shift, y - 37, 20, 5);
    // Pink sea coral & green moss accents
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

    // 2.5D Wooden Driftwood Crate (top face + front face)
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 14, y - 14, 28, 20);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x - 13, y - 8, 26, 13);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(x - 13, y - 13, 26, 6);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 11, y - 5, 22, 2);
    ctx.fillRect(x - 11, y + 1, 22, 2);

    // Umbrella pole
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 2, y - 34, 4, 22);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x - 1, y - 34, 2, 22);

    // Striped Red & White 2.5D Beach Umbrella Canopy!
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

    // Scraped sand groove left behind as the rock slides out of the way!
    if (slidePx > 2) {
      ctx.fillStyle = '#D97706';
      ctx.fillRect(Math.round(198 - ox), ry + 11, slidePx, 4);
    }

    // Shadow
    ctx.fillStyle = 'rgba(24, 20, 37, 0.35)';
    ctx.fillRect(rx - 17, ry + 11, 34, 5);

    // Chunky 2.5D Cliff Boulder (Top Ledge + Ridged Front Face + Moss)
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(rx - 16, ry - 16, 32, 30);
    ctx.fillRect(rx - 13 + shift, ry - 20, 26, 6);

    // Front boulder face
    ctx.fillStyle = '#57534E';
    ctx.fillRect(rx - 15, ry - 10, 30, 23);
    ctx.fillStyle = '#78716C';
    ctx.fillRect(rx - 13, ry - 10, 26, 17);
    // Top 2.5D boulder crown
    ctx.fillStyle = '#A8A29E';
    ctx.fillRect(rx - 15, ry - 15, 30, 6);
    ctx.fillRect(rx - 12 + shift, ry - 19, 24, 5);
    // Coastal moss & carved spiral rune on the rock
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(rx - 10 + shift, ry - 18, 9, 3);
    ctx.fillStyle = this.isDoorUnlocked() ? '#2DD4BF' : '#44403C';
    ctx.fillRect(rx - 3, ry - 2, 6, 6);
    ctx.fillStyle = this.isDoorUnlocked() ? '#CCFBF1' : '#292524';
    ctx.fillRect(rx - 1, ry, 2, 2);
  }

  private drawPlayerSprite(
    ctx: CanvasRenderingContext2D,
    screenX: number,
    screenY: number,
    nowSec: number
  ): void {
    if (this.room === 'boss' && this.playerInvuln > 0 && Math.floor(nowSec * 18) % 2 === 1) {
      return;
    }
    const spr = PIXEL_ATLAS.getChickenSprite('pecker') ?? PIXEL_ATLAS.getChickenSprite('bantam');
    const stepping = Math.sin(this.walkPhase) > 0.35;
    const hopY = stepping ? -1 : 0;

    // Pixel shadow
    ctx.fillStyle = 'rgba(24, 20, 37, 0.32)';
    ctx.fillRect(Math.round(screenX) - 6, Math.round(screenY) - 2, 12, 4);

    if (!spr) return;
    const frame = stepping ? spr.attack : spr.idle;

    ctx.save();
    ctx.translate(Math.round(screenX), Math.round(screenY) + hopY);
    if (this.facingLeft) {
      ctx.scale(-1, 1);
    }
    // Native 1:1 26x26 pixel sprite (feet at row 21 rest right on screenY!)
    ctx.drawImage(frame, -13, -22);
    ctx.restore();

    if (this.room === 'boss' && this.heldArrows > 0) {
      const ax = Math.round(screenX + (this.facingLeft ? -9 : 9));
      const ay = Math.round(screenY - 12);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(ax - 2, ay - 5, 4, 10);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(ax - 1, ay - 3, 2, 7);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ax - 2, ay - 5, 4, 2);
    }
  }

  private renderBeachRoom(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const shakeX = this.shakeTimer > 0 ? Math.round(Math.sin(this.shakeTimer * 55) * 2) : 0;
    const ox = Math.round(this.camX) - shakeX;
    const oy = Math.round(this.camY);

    // 1. Warm Golden Beach Sand Base
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(0, 0, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H);

    // Subtle pixel sand ripples & warm dither patches
    ctx.fillStyle = '#FCD34D';
    for (let wy = 62; wy < 194; wy += 22) {
      for (let wx = 18; wx < BEACH_W - 18; wx += 36) {
        const sx = wx + ((wy * 7) % 16) - ox;
        const sy = wy - oy;
        ctx.fillRect(sx, sy, 10, 2);
        ctx.fillRect(sx + 3, sy + 2, 5, 1);
      }
    }

    // 2. 2.5D Coastal Sandstone Cliff Wall along North Edge (y = 0..54)
    const cliffBot = 52 - oy;
    if (cliffBot > 0) {
      // Grassy cliff-top ridge (y = 0..14)
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(0, -oy, PUZZLE_CANVAS_W, 14);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(0, 11 - oy, PUZZLE_CANVAS_W, 3);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, 14 - oy, PUZZLE_CANVAS_W, 2);

      // Layered 2.5D vertical sandstone cliff face (y = 16..52)
      ctx.fillStyle = '#B45309';
      ctx.fillRect(0, 16 - oy, PUZZLE_CANVAS_W, 36);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(0, 16 - oy, PUZZLE_CANVAS_W, 12);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(0, 42 - oy, PUZZLE_CANVAS_W, 10);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, 52 - oy, PUZZLE_CANVAS_W, 2);

      // Vertical rock strata cracks on the cliff
      ctx.fillStyle = '#78350F';
      for (let cx = 24; cx < BEACH_W; cx += 44) {
        if (Math.abs(cx - 210) < 28) continue;
        ctx.fillRect(cx - ox, 18 - oy, 2, 30);
        ctx.fillRect(cx + 12 - ox, 26 - oy, 2, 22);
      }

      // Dark Arched Hidden Cave Entrance carved into the Cliff at x = 210!
      const caveX = 210 - ox;
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(caveX - 14, 21 - oy, 28, 33);
      ctx.fillRect(caveX - 11, 18 - oy, 22, 4);
      ctx.fillStyle = '#090D16';
      ctx.fillRect(caveX - 12, 23 - oy, 24, 31);
      ctx.fillRect(caveX - 9, 20 - oy, 18, 4);
      // Subtle warm lantern glow inside cave once rock begins sliding!
      if (this.rockSlideProgress > 0.1) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
        ctx.fillRect(caveX - 8, 34 - oy, 16, 20);
      }

      // 3 Shell-Rune Totem Stones embedded in the cliff above the Cave!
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

    // 3. Animated Pixel Ocean Shoreline along South Edge (y = 196..240)
    const waveShift = Math.round(Math.sin(nowSec * 2.4) * 3);
    const wetY = 196 - oy;
    if (wetY < PUZZLE_CANVAS_H) {
      // Wet darker golden sand
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(0, wetY, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H - wetY);
      // Lapping shallow turquoise tide
      const shallowY = 205 + waveShift - oy;
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, shallowY, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H - shallowY);
      // Crisp white pixel seafoam line!
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, shallowY, PUZZLE_CANVAS_W, 2);
      for (let fx = 0; fx < PUZZLE_CANVAS_W; fx += 18) {
        ctx.fillRect(fx + ((Math.floor(nowSec * 6) * 3) % 9), shallowY + 2, 8, 1);
      }
      // Deep ocean water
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

    // 4. Scattered Seashells, Starfish & Pebbles on the Sand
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

    // Click-to-walk target ripple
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

    // 5. Hidden Buttons on the Sand (drawn before overhanging 2.5D landmarks!)
    for (const btn of this.buttons) {
      this.drawBeachButton(ctx, btn, ox, oy, nowSec);
    }

    // Rings
    for (const r of this.rings) {
      const rad = Math.round(r.maxR * (r.age / r.lifetime));
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(r.x - ox - rad), Math.round(r.y - oy - rad * 0.6), rad * 2, Math.round(rad * 1.2));
    }

    // 6. Y-Sorted 2.5D Entities (Sliding Cliff Rock, Palm Grove, Sea-Stack, Cabana, Player Chicken!)
    const renderables: { sortY: number; draw: () => void }[] = [
      { sortY: 54, draw: () => this.drawSlidingCliffRock(ctx, ox, oy) },
      { sortY: 112, draw: () => this.drawEastSeaStackRock(ctx, ox, oy) },
      { sortY: 113, draw: () => this.drawWestPalmGrove(ctx, ox, oy, nowSec) },
      { sortY: 183, draw: () => this.drawBeachCabana(ctx, ox, oy) },
      {
        sortY: this.playerY,
        draw: () => this.drawPlayerSprite(ctx, this.playerX - ox, this.playerY - oy, nowSec),
      },
    ];
    renderables.sort((a, b) => a.sortY - b.sortY);
    for (const item of renderables) {
      item.draw();
    }

    // 7. Crisp Pixel Prompts & Popups
    ctx.font = 'bold 8px "Silkscreen", monospace';
    ctx.textAlign = 'center';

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
      ctx.fillStyle = OUTLINE;
      ctx.fillText(pop.text, px + 1, py + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, px, py);
    }
  }

  private renderCaveRoom(ctx: CanvasRenderingContext2D, nowSec: number): void {
    // Cozy Deltarune / Pokemon Secret Sea-Cave Interior!
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H);

    // Cave floor slab
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(36, 36, PUZZLE_CANVAS_W - 72, 128);
    // 2.5D North Cave Rock Wall (y = 22..52)
    ctx.fillStyle = '#44403C';
    ctx.fillRect(38, 22, PUZZLE_CANVAS_W - 76, 30);
    ctx.fillStyle = '#57534E';
    ctx.fillRect(38, 22, PUZZLE_CANVAS_W - 76, 8);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(38, 52, PUZZLE_CANVAS_W - 76, 2);

    // Sandy stone cave floor
    ctx.fillStyle = '#292524';
    ctx.fillRect(38, 54, PUZZLE_CANVAS_W - 76, 108);
    ctx.fillStyle = '#3F3A36';
    ctx.fillRect(108, 80, 44, 82);

    // Warm sunlit exit beam at bottom cave mouth!
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(112, 152, 36, 18);
    ctx.fillStyle = 'rgba(253, 230, 138, 0.22)';
    ctx.fillRect(104, 136, 52, 18);

    // Two flickering coastal torches on the north wall
    for (const tx of [82, 178]) {
      const flick = Math.floor(nowSec * 8 + tx) % 2 === 0;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.fillRect(tx - 16, 42, 32, 26);
      ctx.fillStyle = '#78350F';
      ctx.fillRect(tx - 2, 36, 4, 9);
      ctx.fillStyle = flick ? '#FACC15' : '#F97316';
      ctx.fillRect(tx - 3, 31, 6, 6);
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(tx - 1, 33, 2, 3);
    }

    // 2.5D Stone Keypad Pedestal in center (x=130, y=74) & Player depth-sorted!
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
      // Glowing keypad face on top of stone pedestal
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(122 + shift, 58, 16, 6);
      ctx.fillStyle = Math.floor(nowSec * 4) % 2 === 0 ? '#2DD4BF' : '#67E8F9';
      ctx.fillRect(123 + shift, 59, 14, 4);
    };

    if (this.playerY < 80) {
      this.drawPlayerSprite(ctx, this.playerX, this.playerY, nowSec);
      drawPedestal();
    } else {
      drawPedestal();
      this.drawPlayerSprite(ctx, this.playerX, this.playerY, nowSec);
    }

    ctx.font = 'bold 8px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    if (!this.keypadOpen && this.isNearKeypad()) {
      this.drawPixelTag(ctx, '[E/Z] KEYPAD', 130, 48, '#2DD4BF');
    }
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('v BEACH', 130, 166);
  }

  private drawSeraphimPixelBoss(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const hoverY = Math.round(this.bossY + Math.sin(nowSec * 3.5) * 3);
    const cx = Math.round(this.bossX);
    const flash = this.bossHitFlash > 0.2;

    // Shadow on twilight cove sand
    ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
    ctx.fillRect(cx - 16, Math.round(this.bossY) + 18, 32, 5);

    // Golden Halo Ring above Eyeball
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(cx - 9, hoverY - 17, 18, 4);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(cx - 8, hoverY - 16, 16, 2);

    // SIX ANIMATED PIXEL WINGS (3 pairs: upper, middle, lower)
    const pairs = [
      { dy: -7, span: 28, h: 6, ph: 0.0, tip: '#FACC15' },
      { dy: 0, span: 34, h: 7, ph: 0.9, tip: '#FB7185' },
      { dy: 7, span: 25, h: 6, ph: 1.8, tip: '#FACC15' },
    ];
    for (const w of pairs) {
      const flap = Math.round(Math.sin(nowSec * 7.5 - w.ph) * 3);
      const wy = hoverY + w.dy + flap;
      for (const dir of [-1, 1]) {
        const x0 = dir < 0 ? cx - w.span : cx + 8;
        const ww = w.span - 8;
        ctx.fillStyle = OUTLINE;
        ctx.fillRect(x0 - 1, wy - 3, ww + 2, w.h + 2);
        ctx.fillStyle = flash ? '#FFFFFF' : '#FFFBEB';
        ctx.fillRect(x0, wy - 2, ww, w.h);
        ctx.fillStyle = flash ? '#FEF08A' : '#FDE68A';
        ctx.fillRect(x0 + 1, wy + 1, ww - 2, 2);
        const tipX = dir < 0 ? x0 : x0 + ww - 4;
        ctx.fillStyle = flash ? '#FFFFFF' : w.tip;
        ctx.fillRect(tipX, wy - 2, 4, w.h);
      }
    }

    // Central Floating Eyeball
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(cx - 10, hoverY - 8, 20, 16);
    ctx.fillRect(cx - 8, hoverY - 10, 16, 20);
    ctx.fillStyle = flash ? '#FFFFFF' : '#FFFBEB';
    ctx.fillRect(cx - 9, hoverY - 7, 18, 14);
    ctx.fillRect(cx - 7, hoverY - 9, 14, 18);

    // Tracking Iris & Slit Pupil
    const ang = Math.atan2(this.playerY - hoverY, this.playerX - cx);
    const lx = Math.round(Math.cos(ang) * 2);
    const ly = Math.round(Math.sin(ang) * 2);
    ctx.fillStyle = flash ? '#FACC15' : '#EF4444';
    ctx.fillRect(cx + lx - 4, hoverY + ly - 4, 8, 8);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(cx + lx - 3, hoverY + ly - 3, 6, 6);
    ctx.fillStyle = '#090D16';
    ctx.fillRect(cx + lx - 1, hoverY + ly - 3, 2, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx + lx - 3, hoverY + ly - 3, 2, 2);
  }

  private renderBossRoom(ctx: CanvasRenderingContext2D, nowSec: number): void {
    const shakeX = this.shakeTimer > 0 ? Math.round(Math.sin(this.shakeTimer * 55) * 2) : 0;
    ctx.save();
    ctx.translate(shakeX, 0);

    // Twilight Blood-Moon Ocean & Sea-Cliff Cove Arena!
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(-4, 0, PUZZLE_CANVAS_W + 8, 56);
    // Shimmering twilight sea horizon behind Seraphim
    ctx.fillStyle = '#312E81';
    ctx.fillRect(0, 34, PUZZLE_CANVAS_W, 24);
    ctx.fillStyle = '#F43F5E';
    for (let sx = 18; sx < PUZZLE_CANVAS_W; sx += 28) {
      ctx.fillRect(sx + (Math.floor(nowSec * 6) % 8), 44, 8, 1);
    }

    // 2.5D Cliff-Top Sandy Cove Arena Floor (y = 58..158)
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(12, 56, PUZZLE_CANVAS_W - 24, 106);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(14, 58, PUZZLE_CANVAS_W - 28, 96);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(18, 62, PUZZLE_CANVAS_W - 36, 86);
    // 2.5D front cliff lip at bottom
    ctx.fillStyle = '#92400E';
    ctx.fillRect(14, 150, PUZZLE_CANVAS_W - 28, 10);

    // Laser warning telegraphs on sand
    for (const l of this.bossLasers) {
      if (l.age < l.telegraphDuration) {
        ctx.save();
        ctx.strokeStyle = Math.floor(nowSec * 16) % 2 === 0 ? '#EF4444' : '#FACC15';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(this.bossX, this.bossY);
        ctx.lineTo(this.bossX + Math.cos(l.angle) * 260, this.bossY + Math.sin(l.angle) * 260);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Ground Golden Arrows to collect
    for (const ga of this.groundArrows) {
      const gx = Math.round(ga.x);
      const gy = Math.round(ga.y + Math.sin(nowSec * 5 + ga.id));
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1;
      ctx.strokeRect(gx - 6, gy - 4, 12, 8);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(gx - 2, gy - 6, 4, 11);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(gx - 1, gy - 4, 2, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(gx - 2, gy - 6, 4, 2);
    }

    // Rings
    for (const r of this.rings) {
      const rad = Math.round(r.maxR * (r.age / r.lifetime));
      ctx.strokeStyle = r.color;
      ctx.strokeRect(Math.round(r.x - rad), Math.round(r.y - rad * 0.6), rad * 2, Math.round(rad * 1.2));
    }

    // Seraphim & Player
    this.drawSeraphimPixelBoss(ctx, nowSec);
    this.drawPlayerSprite(ctx, this.playerX, this.playerY, nowSec);

    // Enemy Projectiles
    for (const p of this.bossProjectiles) {
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(px - 4, py - 4, 8, 8);
      ctx.fillStyle = '#E11D48';
      ctx.fillRect(px - 3, py - 3, 6, 6);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(px - 1, py - 1, 2, 2);
    }

    // Active Firing Lasers
    for (const l of this.bossLasers) {
      if (l.age >= l.telegraphDuration) {
        const ex = this.bossX + Math.cos(l.angle) * 260;
        const ey = this.bossY + Math.sin(l.angle) * 260;
        const layers: [string, number][] = [
          ['#E11D48', 7],
          ['#FACC15', 4],
          ['#FFFFFF', 2],
        ];
        for (const [col, w] of layers) {
          ctx.strokeStyle = col;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(this.bossX, this.bossY);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
      }
    }

    // Thrown Player Arrows
    for (const ta of this.thrownArrows) {
      const tx = Math.round(ta.x);
      const ty = Math.round(ta.y);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(tx - 2, ty - 6, 5, 12);
      ctx.fillStyle = '#2DD4BF';
      ctx.fillRect(tx - 1, ty - 4, 3, 9);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(tx - 2, ty - 6, 5, 3);
    }

    ctx.restore();

    // Top Crisp Pixel HUD (Hearts | SERAPHIM HP | ARROWS)
    ctx.font = 'bold 7px "Silkscreen", monospace';
    // Hearts
    ctx.fillStyle = 'rgba(24, 20, 37, 0.85)';
    ctx.fillRect(4, 3, 52, 11);
    for (let h = 0; h < this.playerMaxHp; h++) {
      ctx.fillStyle = h < this.playerHp ? '#EF4444' : '#475569';
      ctx.fillRect(7 + h * 9, 6, 6, 5);
    }

    // Boss HP Bar
    const bw = 110;
    const bx = Math.round((PUZZLE_CANVAS_W - bw) * 0.5);
    ctx.fillStyle = 'rgba(24, 20, 37, 0.88)';
    ctx.fillRect(bx - 2, 3, bw + 4, 12);
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(bx, 9, bw, 4);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(bx, 9, Math.round(bw * (this.bossHp / this.bossMaxHp)), 4);
    ctx.fillStyle = '#FEF08A';
    ctx.textAlign = 'center';
    ctx.fillText('SERAPHIM', PUZZLE_CANVAS_W * 0.5, 8);

    // Held Arrows
    ctx.fillStyle = 'rgba(24, 20, 37, 0.85)';
    ctx.fillRect(PUZZLE_CANVAS_W - 58, 3, 54, 11);
    ctx.fillStyle = this.heldArrows > 0 ? '#FEF08A' : '#94A3B8';
    ctx.fillText(`ARR: ${this.heldArrows}`, PUZZLE_CANVAS_W - 31, 11);

    for (const pop of this.popups) {
      ctx.fillStyle = OUTLINE;
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
  }

  public render(canvas: HTMLCanvasElement, nowSec: number): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    if (this.room === 'boss') {
      this.renderBossRoom(ctx, nowSec);
    } else if (this.room === 'cave') {
      this.renderCaveRoom(ctx, nowSec);
    } else {
      this.renderBeachRoom(ctx, nowSec);
    }
  }

  private drawPixelTag(
    ctx: CanvasRenderingContext2D,
    text: string,
    sx: number,
    sy: number,
    color: string
  ): void {
    const w = Math.max(42, text.length * 5 + 8);
    const rx = Math.round(sx - w * 0.5);
    const ry = Math.round(sy - 8);
    ctx.fillStyle = 'rgba(24, 20, 37, 0.9)';
    ctx.fillRect(rx, ry, w, 11);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(rx + 0.5, ry + 0.5, w - 1, 10);
    ctx.fillStyle = color;
    ctx.fillText(text, Math.round(sx), ry + 8);
  }
}
