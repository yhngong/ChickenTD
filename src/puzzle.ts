import { PIXEL_ATLAS } from './sprites';

export const PUZZLE_CANVAS_W = 520;
export const PUZZLE_CANVAS_H = 340;
export const PUZZLE_KEYPAD_CODE = 'COMPLETE';

type CoverGroup = 'west_pillar' | 'east_room' | 'sw_crates';

interface Box3D {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
  topCol: string;
  frontCol: string;
  sideCol: string;
  trimCol?: string;
  collides: boolean;
  coverGroup?: CoverGroup;
  isDoor?: boolean;
  isRuneLintel?: boolean;
  isKeypad?: boolean;
}

export interface HiddenButtonState {
  id: number;
  x: number;
  y: number;
  pressed: boolean;
  pressAnim: number;
}

interface PuzzlePopup {
  text: string;
  x: number;
  y: number;
  z: number;
  color: string;
  age: number;
  lifetime: number;
}

interface PuzzleRing {
  x: number;
  y: number;
  color: string;
  age: number;
  lifetime: number;
  maxRadius: number;
}

const OUTLINE = '#0F172A';

const STATIC_VAULT_BOXES: readonly Box3D[] = [
  // Outer Main Chamber Walls
  {
    x0: -216,
    x1: -198,
    y0: -154,
    y1: 166,
    z0: 0,
    z1: 76,
    topCol: '#334155',
    frontCol: '#1E293B',
    sideCol: '#263449',
    collides: true,
  },
  {
    x0: 198,
    x1: 216,
    y0: -154,
    y1: 166,
    z0: 0,
    z1: 76,
    topCol: '#334155',
    frontCol: '#1E293B',
    sideCol: '#263449',
    collides: true,
  },
  {
    x0: -216,
    x1: 216,
    y0: 156,
    y1: 168,
    z0: 0,
    z1: 14,
    topCol: '#334155',
    frontCol: '#0F172A',
    sideCol: '#1E293B',
    collides: true,
  },

  // North Partition Wall flanking Secret Door
  {
    x0: -198,
    x1: -38,
    y0: -154,
    y1: -126,
    z0: 0,
    z1: 76,
    topCol: '#3B4963',
    frontCol: '#1E293B',
    sideCol: '#28354B',
    trimCol: '#475569',
    collides: true,
  },
  {
    x0: 38,
    x1: 198,
    y0: -154,
    y1: -126,
    z0: 0,
    z1: 76,
    topCol: '#3B4963',
    frontCol: '#1E293B',
    sideCol: '#28354B',
    trimCol: '#475569',
    collides: true,
  },
  // Rune Lintel Archway above Secret Door
  {
    x0: -46,
    x1: 46,
    y0: -153,
    y1: -125,
    z0: 70,
    z1: 86,
    topCol: '#475569',
    frontCol: '#0F172A',
    sideCol: '#1E293B',
    collides: false,
    isRuneLintel: true,
  },

  // Secret North Sanctum Walls (revealed/entered once Secret Door opens!)
  {
    x0: -104,
    x1: 104,
    y0: -292,
    y1: -274,
    z0: 0,
    z1: 78,
    topCol: '#312E81',
    frontCol: '#1E1B4B',
    sideCol: '#272361',
    trimCol: '#2DD4BF',
    collides: true,
  },
  {
    x0: -104,
    x1: -86,
    y0: -274,
    y1: -154,
    z0: 0,
    z1: 76,
    topCol: '#312E81',
    frontCol: '#1E1B4B',
    sideCol: '#272361',
    collides: true,
  },
  {
    x0: 86,
    x1: 104,
    y0: -274,
    y1: -154,
    z0: 0,
    z1: 76,
    topCol: '#312E81',
    frontCol: '#1E1B4B',
    sideCol: '#272361',
    collides: true,
  },

  // Keypad Pedestal inside Secret North Sanctum
  {
    x0: -18,
    x1: 18,
    y0: -246,
    y1: -222,
    z0: 0,
    z1: 36,
    topCol: '#0F766E',
    frontCol: '#134E4A',
    sideCol: '#115E59',
    trimCol: '#2DD4BF',
    collides: true,
    isKeypad: true,
  },

  // Cover 1: West Grand Stone Pillar (hides Button #1 directly behind it!)
  {
    x0: -156,
    x1: -110,
    y0: -2,
    y1: 36,
    z0: 0,
    z1: 70,
    topCol: '#475569',
    frontCol: '#263246',
    sideCol: '#334155',
    trimCol: '#64748B',
    collides: true,
    coverGroup: 'west_pillar',
  },

  // Cover 2: East Secret Alcove (doorway gap at north y=-126..-68, hides Button #2 inside!)
  {
    x0: 98,
    x1: 120,
    y0: -68,
    y1: 42,
    z0: 0,
    z1: 72,
    topCol: '#3F4E66',
    frontCol: '#222D40',
    sideCol: '#2E3B52',
    trimCol: '#64748B',
    collides: true,
    coverGroup: 'east_room',
  },
  {
    x0: 120,
    x1: 198,
    y0: 20,
    y1: 42,
    z0: 0,
    z1: 72,
    topCol: '#3F4E66',
    frontCol: '#222D40',
    sideCol: '#2E3B52',
    trimCol: '#64748B',
    collides: true,
    coverGroup: 'east_room',
  },
  {
    x0: 120,
    x1: 198,
    y0: -126,
    y1: 20,
    z0: 52,
    z1: 72,
    topCol: '#334155',
    frontCol: '#1E293B',
    sideCol: '#293548',
    collides: false,
    coverGroup: 'east_room',
  },

  // Cover 3: South-West Stacked Vault Crates (hides Button #3 tucked behind it!)
  {
    x0: -168,
    x1: -110,
    y0: 76,
    y1: 114,
    z0: 0,
    z1: 64,
    topCol: '#B45309',
    frontCol: '#78350F',
    sideCol: '#92400E',
    trimCol: '#F59E0B',
    collides: true,
    coverGroup: 'sw_crates',
  },
  {
    x0: -110,
    x1: -82,
    y0: 88,
    y1: 116,
    z0: 0,
    z1: 36,
    topCol: '#92400E',
    frontCol: '#5C280B',
    sideCol: '#78350F',
    trimCol: '#D97706',
    collides: true,
    coverGroup: 'sw_crates',
  },
];

export class VaultPuzzleGame {
  public playerX = 0;
  public playerY = 98;
  public facingLeft = false;
  public walkPhase = 0;

  private camX = 0;
  private camY = 333;

  private buttons: HiddenButtonState[] = [];
  private doorOpenProgress = 0;
  private doorShakeTimer = 0;
  private keypadAutoArmed = true;
  private keypadOpen = false;
  private completed = false;

  private heldKeys = new Set<string>();
  private moveTarget: { x: number; y: number } | null = null;
  private popups: PuzzlePopup[] = [];
  private rings: PuzzleRing[] = [];

  public onStatusChange: (() => void) | null = null;
  public onOpenKeypad: (() => void) | null = null;
  public onButtonPressedSound: ((count: number) => void) | null = null;
  public onDoorUnlockedSound: (() => void) | null = null;

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.playerX = 0;
    this.playerY = 98;
    this.facingLeft = false;
    this.walkPhase = 0;
    this.camX = 0;
    this.camY = this.playerY + 235;
    this.doorOpenProgress = 0;
    this.doorShakeTimer = 0;
    this.keypadAutoArmed = true;
    this.keypadOpen = false;
    this.completed = false;
    this.heldKeys.clear();
    this.moveTarget = null;
    this.popups = [];
    this.rings = [];

    this.buttons = [
      { id: 0, x: -133, y: -22, pressed: false, pressAnim: 0 },
      { id: 1, x: 158, y: -42, pressed: false, pressAnim: 0 },
      { id: 2, x: -139, y: 58, pressed: false, pressAnim: 0 },
    ];
    if (this.onStatusChange) this.onStatusChange();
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
    return this.isDoorUnlocked() && this.doorOpenProgress >= 0.65;
  }

  public isNearKeypad(): boolean {
    if (!this.isDoorPassable()) return false;
    return Math.hypot(this.playerX - 0, this.playerY - -208) <= 46;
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
      color: '#2DD4BF',
      age: 0,
      lifetime: 0.48,
      maxRadius: 34,
    });
    this.popups.push({
      text: `${count} / 3`,
      x: b.x,
      y: b.y,
      z: 18,
      color: '#2DD4BF',
      age: 0,
      lifetime: 0.95,
    });

    if (this.onButtonPressedSound) {
      this.onButtonPressedSound(count);
    }

    if (count >= this.buttons.length) {
      this.doorShakeTimer = 0.65;
      this.popups.push({
        text: 'SECRET DOOR OPEN!',
        x: 0,
        y: -136,
        z: 54,
        color: '#FACC15',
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
    if (this.keypadOpen || this.completed) return false;

    // 1. Nearby unpressed hidden button
    for (let i = 0; i < this.buttons.length; i++) {
      const b = this.buttons[i];
      if (!b.pressed && Math.hypot(this.playerX - b.x, this.playerY - b.y) <= 40) {
        return this.pressButtonByIndex(i);
      }
    }

    // 2. Keypad inside Secret North Sanctum
    if (this.isNearKeypad()) {
      this.keypadAutoArmed = false;
      this.setKeypadOpen(true);
      if (this.onOpenKeypad) this.onOpenKeypad();
      return true;
    }

    // 3. Locked Secret Door feedback
    if (!this.isDoorUnlocked() && Math.hypot(this.playerX - 0, this.playerY - -118) <= 44) {
      this.popups.push({
        text: `LOCKED (${this.getButtonsPressedCount()}/3)`,
        x: 0,
        y: -128,
        z: 46,
        color: '#F87171',
        age: 0,
        lifetime: 0.85,
      });
      return false;
    }

    return false;
  }

  public handleCanvasPointer(canvasX: number, canvasY: number): void {
    if (this.keypadOpen || this.completed) return;

    // Check if clicking directly on the Keypad when inside/near the North Sanctum
    if (this.isDoorPassable()) {
      const kpProj = this.project(0, -232, 22);
      if (Math.hypot(canvasX - kpProj.sx, canvasY - kpProj.sy) <= 28) {
        if (this.isNearKeypad()) {
          this.tryInteract();
          return;
        }
        this.moveTarget = { x: 0, y: -206 };
        return;
      }
    }

    // Check if clicking directly on a nearby unpressed button
    for (let i = 0; i < this.buttons.length; i++) {
      const b = this.buttons[i];
      if (b.pressed) continue;
      const bp = this.project(b.x, b.y, 6);
      if (Math.hypot(canvasX - bp.sx, canvasY - bp.sy) <= 20) {
        if (Math.hypot(this.playerX - b.x, this.playerY - b.y) <= 42) {
          this.pressButtonByIndex(i);
          return;
        }
        this.moveTarget = { x: b.x, y: b.y };
        return;
      }
    }

    const worldPt = this.unprojectFloor(canvasX, canvasY);
    this.moveTarget = {
      x: Math.max(-192, Math.min(192, worldPt.wx)),
      y: Math.max(this.isDoorPassable() ? -266 : -116, Math.min(148, worldPt.wy)),
    };
  }

  private project(wx: number, wy: number, wz: number): { sx: number; sy: number; scale: number } {
    const shakeX = this.doorShakeTimer > 0 ? Math.sin(this.doorShakeTimer * 55) * 2.5 : 0;
    const depth = Math.max(140, 260 + (this.camY - wy));
    const scale = 460 / depth;
    return {
      sx: PUZZLE_CANVAS_W * 0.5 + (wx - this.camX) * scale + shakeX,
      sy: -26 + (260 - wz) * scale,
      scale,
    };
  }

  private unprojectFloor(sx: number, sy: number): { wx: number; wy: number } {
    const clampedSy = Math.max(40, Math.min(PUZZLE_CANVAS_H + 20, sy));
    const depth = (260 * 460) / (clampedSy + 26);
    const wy = this.camY - (depth - 260);
    const scale = 460 / depth;
    const wx = this.camX + (sx - PUZZLE_CANVAS_W * 0.5) / scale;
    return { wx, wy };
  }

  private resolveCollisions(nx: number, ny: number): { x: number; y: number } {
    const r = 11;
    let x = Math.max(-196 + r, Math.min(196 - r, nx));
    const minY = this.isDoorPassable() ? -274 + r : -126 + r;
    let y = Math.max(minY, Math.min(156 - r, ny));

    // If north of the doorway line, clamp X to the Secret North Sanctum width
    if (y < -126 + r) {
      if (y > -154 - r) {
        // Inside the doorway threshold itself
        x = Math.max(-38 + r, Math.min(38 - r, x));
      } else {
        x = Math.max(-86 + r, Math.min(86 - r, x));
      }
    }

    const doorBox: Box3D | null = !this.isDoorPassable()
      ? {
          x0: -38,
          x1: 38,
          y0: -150,
          y1: -126,
          z0: 0,
          z1: 72,
          topCol: '',
          frontCol: '',
          sideCol: '',
          collides: true,
        }
      : null;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= STATIC_VAULT_BOXES.length; i++) {
        const b = i === STATIC_VAULT_BOXES.length ? doorBox : STATIC_VAULT_BOXES[i];
        if (!b || !b.collides) continue;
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
            // Inside AABB fallback pushout along shallowest axis
            const penL = Math.abs(x - b.x0);
            const penR = Math.abs(b.x1 - x);
            const penT = Math.abs(y - b.y0);
            const penB = Math.abs(b.y1 - y);
            const m = Math.min(penL, penR, penT, penB);
            if (m === penL) x = b.x0 - r;
            else if (m === penR) x = b.x1 + r;
            else if (m === penT) y = b.y0 - r;
            else y = b.y1 + r;
          }
        }
      }
    }

    return { x, y };
  }

  public tick(dtSec: number): void {
    const dt = Math.max(0.001, Math.min(0.08, dtSec));

    if (this.doorShakeTimer > 0) {
      this.doorShakeTimer = Math.max(0, this.doorShakeTimer - dt);
    }

    if (this.isDoorUnlocked() && this.doorOpenProgress < 1) {
      this.doorOpenProgress = Math.min(1, this.doorOpenProgress + dt * 1.35);
    }

    for (const b of this.buttons) {
      if (b.pressAnim > 0) {
        b.pressAnim = Math.max(0, b.pressAnim - dt * 3.2);
      }
    }

    // Movement input (WASD / Arrows / Click-to-Walk)
    if (!this.keypadOpen && !this.completed) {
      let ix = 0;
      let iy = 0;
      if (this.heldKeys.has('a') || this.heldKeys.has('arrowleft')) ix -= 1;
      if (this.heldKeys.has('d') || this.heldKeys.has('arrowright')) ix += 1;
      if (this.heldKeys.has('w') || this.heldKeys.has('arrowup')) iy -= 1;
      if (this.heldKeys.has('s') || this.heldKeys.has('arrowdown')) iy += 1;

      const speed = 132;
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
        if (dist <= 4) {
          this.moveTarget = null;
        } else {
          const step = Math.min(dist, speed * dt);
          if (Math.abs(dx) > 1.5) this.facingLeft = dx < 0;
          const prevX = this.playerX;
          const prevY = this.playerY;
          const next = this.resolveCollisions(
            this.playerX + (dx / dist) * step,
            this.playerY + (dy / dist) * step
          );
          this.playerX = next.x;
          this.playerY = next.y;
          this.walkPhase += dt * 12;
          if (Math.hypot(this.playerX - prevX, this.playerY - prevY) < 0.15) {
            this.moveTarget = null;
          }
        }
      }

      // Stepping directly onto an unpressed hidden button presses it!
      for (let i = 0; i < this.buttons.length; i++) {
        const b = this.buttons[i];
        if (!b.pressed && Math.hypot(this.playerX - b.x, this.playerY - b.y) <= 18) {
          this.pressButtonByIndex(i);
        }
      }

      // Stepping right up to the Keypad inside the Secret Sanctum opens the Keypad!
      const kpDist = Math.hypot(this.playerX - 0, this.playerY - -208);
      if (kpDist > 34) {
        this.keypadAutoArmed = true;
      } else if (this.isDoorPassable() && this.keypadAutoArmed && kpDist <= 22) {
        this.keypadAutoArmed = false;
        this.setKeypadOpen(true);
        if (this.onOpenKeypad) this.onOpenKeypad();
      }
    }

    // Smooth 2.5D camera follow
    const targetCamX = this.playerX * 0.72;
    const targetCamY = this.playerY + 235;
    const camLerp = Math.min(1, dt * 8.5);
    this.camX += (targetCamX - this.camX) * camLerp;
    this.camY += (targetCamY - this.camY) * camLerp;

    // Advance popups & rings
    let wPop = 0;
    for (let i = 0; i < this.popups.length; i++) {
      const p = this.popups[i];
      p.age += dt;
      if (p.age < p.lifetime) {
        p.z += dt * 22;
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

  private getCoverGroupAlpha(group?: CoverGroup): number {
    if (!group) return 1;
    if (group === 'west_pillar') {
      if (this.playerX < -88 && this.playerY < 38 && this.playerY > -56) return 0.26;
      return 1;
    }
    if (group === 'east_room') {
      if (this.playerX > 92 && this.playerY < 42 && this.playerY > -130) return 0.22;
      return 1;
    }
    if (group === 'sw_crates') {
      if (this.playerX < -80 && this.playerY > 24 && this.playerY < 110) return 0.26;
      return 1;
    }
    return 1;
  }

  private fillQuad(
    ctx: CanvasRenderingContext2D,
    p0: { sx: number; sy: number },
    p1: { sx: number; sy: number },
    p2: { sx: number; sy: number },
    p3: { sx: number; sy: number },
    fill: string,
    stroke = OUTLINE
  ): void {
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.lineTo(p2.sx, p2.sy);
    ctx.lineTo(p3.sx, p3.sy);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  private drawBox3D(ctx: CanvasRenderingContext2D, b: Box3D, nowSec: number): void {
    const alpha = this.getCoverGroupAlpha(b.coverGroup);
    ctx.save();
    ctx.globalAlpha = alpha;

    // Ground drop shadow
    if (b.z0 === 0 && alpha > 0.5) {
      const s0 = this.project(b.x0 - 3, b.y0, 0);
      const s1 = this.project(b.x1 + 3, b.y0, 0);
      const s2 = this.project(b.x1 + 5, b.y1 + 6, 0);
      const s3 = this.project(b.x0 - 5, b.y1 + 6, 0);
      this.fillQuad(ctx, s0, s1, s2, s3, 'rgba(2, 6, 23, 0.36)', '');
    }

    const tNW = this.project(b.x0, b.y0, b.z1);
    const tNE = this.project(b.x1, b.y0, b.z1);
    const tSE = this.project(b.x1, b.y1, b.z1);
    const tSW = this.project(b.x0, b.y1, b.z1);

    const bNW = this.project(b.x0, b.y0, b.z0);
    const bNE = this.project(b.x1, b.y0, b.z0);
    const bSE = this.project(b.x1, b.y1, b.z0);
    const bSW = this.project(b.x0, b.y1, b.z0);

    // Left / Right side face (true 2.5D lateral perspective!)
    if (this.camX < b.x0) {
      this.fillQuad(ctx, tNW, tSW, bSW, bNW, b.sideCol);
    } else if (this.camX > b.x1) {
      this.fillQuad(ctx, tNE, tSE, bSE, bNE, b.sideCol);
    }

    // Front (South) face
    if (this.camY > b.y1) {
      this.fillQuad(ctx, tSW, tSE, bSE, bSW, b.frontCol);
      if (b.trimCol && b.z1 - b.z0 >= 24) {
        const mSW = this.project(b.x0, b.y1, b.z1 - 4);
        const mSE = this.project(b.x1, b.y1, b.z1 - 4);
        this.fillQuad(ctx, tSW, tSE, mSE, mSW, b.trimCol, '');
      }
    }

    // Top face
    this.fillQuad(ctx, tNW, tNE, tSE, tSW, b.topCol);

    // Special details: Secret Door seam & lock sigil
    if (b.isDoor && b.z1 > 10) {
      const midTop = this.project(0, b.y1, b.z1 - 4);
      const midBot = this.project(0, b.y1, b.z0 + 2);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(midTop.sx, midTop.sy);
      ctx.lineTo(midBot.sx, midBot.sy);
      ctx.stroke();

      const lockPt = this.project(0, b.y1, (b.z0 + b.z1) * 0.5);
      ctx.fillStyle = this.isDoorUnlocked() ? '#2DD4BF' : '#F43F5E';
      ctx.fillRect(lockPt.sx - 5, lockPt.sy - 5, 10, 10);
      ctx.strokeStyle = OUTLINE;
      ctx.strokeRect(lockPt.sx - 5, lockPt.sy - 5, 10, 10);
    }

    // Special details: 3 Rune Indicator Crystals on the Door Lintel
    if (b.isRuneLintel) {
      const runeXs = [-22, 0, 22];
      for (let i = 0; i < 3; i++) {
        const lit = this.buttons[i]?.pressed ?? false;
        const rp = this.project(runeXs[i], b.y1 + 0.5, 78);
        ctx.fillStyle = OUTLINE;
        ctx.fillRect(rp.sx - 5, rp.sy - 5, 10, 10);
        ctx.fillStyle = lit ? '#2DD4BF' : '#450A0A';
        ctx.fillRect(rp.sx - 4, rp.sy - 4, 8, 8);
        if (lit) {
          ctx.fillStyle = '#CCFBF1';
          ctx.fillRect(rp.sx - 2, rp.sy - 2, 3, 3);
        }
      }
    }

    // Special details: Glowing Keypad Console inside Secret Sanctum
    if (b.isKeypad) {
      const scrNW = this.project(-11, -241, 37);
      const scrNE = this.project(11, -241, 37);
      const scrSE = this.project(11, -226, 37);
      const scrSW = this.project(-11, -226, 37);
      const pulse = Math.floor(nowSec * 4) % 2 === 0 ? '#2DD4BF' : '#67E8F9';
      this.fillQuad(ctx, scrNW, scrNE, scrSE, scrSW, pulse, OUTLINE);

      // Little 3x3 key dots on the console front
      for (let r = 0; r < 2; r++) {
        for (let c = -1; c <= 1; c++) {
          const kp = this.project(c * 6, b.y1 + 0.5, 24 - r * 7);
          ctx.fillStyle = '#CCFBF1';
          ctx.fillRect(kp.sx - 1.5, kp.sy - 1.5, 3, 3);
        }
      }
    }

    ctx.restore();
  }

  private drawFloorButton(
    ctx: CanvasRenderingContext2D,
    btn: HiddenButtonState,
    nowSec: number
  ): void {
    const capZ = btn.pressed ? 2 : 7 - btn.pressAnim * 4;
    // Stone rim base
    const rNW = this.project(btn.x - 11, btn.y - 11, 2);
    const rNE = this.project(btn.x + 11, btn.y - 11, 2);
    const rSE = this.project(btn.x + 11, btn.y + 11, 2);
    const rSW = this.project(btn.x - 11, btn.y + 11, 2);
    this.fillQuad(ctx, rNW, rNE, rSE, rSW, '#475569', OUTLINE);

    // Raised 3D button cap
    const cNW = this.project(btn.x - 7, btn.y - 7, capZ);
    const cNE = this.project(btn.x + 7, btn.y - 7, capZ);
    const cSE = this.project(btn.x + 7, btn.y + 7, capZ);
    const cSW = this.project(btn.x - 7, btn.y + 7, capZ);
    const bSE = this.project(btn.x + 7, btn.y + 7, 2);
    const bSW = this.project(btn.x - 7, btn.y + 7, 2);

    const frontCol = btn.pressed ? '#0D9488' : '#BE123C';
    const topCol = btn.pressed
      ? '#2DD4BF'
      : Math.floor(nowSec * 3 + btn.id) % 2 === 0
      ? '#FB7185'
      : '#F43F5E';
    this.fillQuad(ctx, cSW, cSE, bSE, bSW, frontCol, OUTLINE);
    this.fillQuad(ctx, cNW, cNE, cSE, cSW, topCol, OUTLINE);
  }

  private drawPlayerChicken(ctx: CanvasRenderingContext2D): void {
    const spr = PIXEL_ATLAS.getChickenSprite('pecker') ?? PIXEL_ATLAS.getChickenSprite('bantam');
    const isStepping = Math.sin(this.walkPhase) > 0.35;
    const hopZ = isStepping ? 3 : 0;
    const p = this.project(this.playerX, this.playerY, hopZ);
    const shadowP = this.project(this.playerX, this.playerY, 0);

    // Crisp ground contact shadow
    const sw = Math.round(22 * shadowP.scale);
    const sh = Math.max(4, Math.round(7 * shadowP.scale));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.fillRect(Math.round(shadowP.sx - sw * 0.5), Math.round(shadowP.sy - sh * 0.5), sw, sh);

    if (!spr) return;
    const frame = isStepping ? spr.attack : spr.idle;
    const drawSize = Math.round(44 * p.scale);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(p.sx), Math.round(p.sy - drawSize * 0.78));
    if (this.facingLeft) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(frame, -Math.round(drawSize * 0.5), 0, drawSize, drawSize);
    ctx.restore();
  }

  public render(canvas: HTMLCanvasElement, nowSec: number): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    // 1. Abyssal Vault Background
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, PUZZLE_CANVAS_W, PUZZLE_CANVAS_H);

    // 2. Secret North Sanctum Floor (visible through doorway & inside sanctum)
    const sNW = this.project(-86, -274, 0);
    const sNE = this.project(86, -274, 0);
    const sSE = this.project(86, -126, 0);
    const sSW = this.project(-86, -126, 0);
    this.fillQuad(ctx, sNW, sNE, sSE, sSW, '#132A2E', OUTLINE);

    // Sanctum glowing center runner carpet leading to Keypad
    const rNW = this.project(-24, -252, 0);
    const rNE = this.project(24, -252, 0);
    const rSE = this.project(24, -126, 0);
    const rSW = this.project(-24, -126, 0);
    this.fillQuad(ctx, rNW, rNE, rSE, rSW, '#115E59', '');

    // 3. Main Vault Checkerboard Perspective Stone Floor
    const fNW = this.project(-198, -126, 0);
    const fNE = this.project(198, -126, 0);
    const fSE = this.project(198, 156, 0);
    const fSW = this.project(-198, 156, 0);
    this.fillQuad(ctx, fNW, fNE, fSE, fSW, '#1E293B', OUTLINE);

    const tileStep = 44;
    for (let ty = -126; ty < 156; ty += tileStep) {
      const ny = Math.min(156, ty + tileStep);
      for (let tx = -198; tx < 198; tx += tileStep) {
        const nx = Math.min(198, tx + tileStep);
        const odd = (Math.floor((tx + 198) / tileStep) + Math.floor((ty + 126) / tileStep)) % 2 === 1;
        if (!odd) continue;
        const q0 = this.project(tx, ty, 0);
        const q1 = this.project(nx, ty, 0);
        const q2 = this.project(nx, ny, 0);
        const q3 = this.project(tx, ny, 0);
        this.fillQuad(ctx, q0, q1, q2, q3, '#243247', '');
      }
    }

    // Center stone walkway toward Secret Door
    const wNW = this.project(-34, -126, 0);
    const wNE = this.project(34, -126, 0);
    const wSE = this.project(34, 156, 0);
    const wSW = this.project(-34, 156, 0);
    this.fillQuad(ctx, wNW, wNE, wSE, wSW, '#2D3E56', '');

    // Subtle warm torchlight pools hinting at interactive wings
    const torchSpots = [
      { x: -52, y: -116, col: 'rgba(251, 191, 36, 0.12)' },
      { x: 52, y: -116, col: 'rgba(251, 191, 36, 0.12)' },
      { x: 112, y: -92, col: 'rgba(45, 212, 191, 0.10)' },
      { x: 0, y: -214, col: 'rgba(45, 212, 191, 0.18)' },
    ];
    for (const t of torchSpots) {
      const tp = this.project(t.x, t.y, 0);
      const rad = Math.round(28 * tp.scale);
      ctx.fillStyle = t.col;
      ctx.fillRect(tp.sx - rad, tp.sy - Math.round(rad * 0.55), rad * 2, Math.round(rad * 1.1));
    }

    // Active click-to-move destination marker
    if (this.moveTarget && !this.keypadOpen) {
      const mp = this.project(this.moveTarget.x, this.moveTarget.y, 1);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mp.sx - 6, mp.sy - 3, 12, 6);
    }

    // Ground shockwave rings
    for (const r of this.rings) {
      const t = r.age / r.lifetime;
      const rad = r.maxRadius * t;
      const r0 = this.project(r.x - rad, r.y - rad, 2);
      const r1 = this.project(r.x + rad, r.y - rad, 2);
      const r2 = this.project(r.x + rad, r.y + rad, 2);
      const r3 = this.project(r.x - rad, r.y + rad, 2);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r0.sx, r0.sy);
      ctx.lineTo(r1.sx, r1.sy);
      ctx.lineTo(r2.sx, r2.sy);
      ctx.lineTo(r3.sx, r3.sy);
      ctx.closePath();
      ctx.stroke();
    }

    // 4. Build Depth-Sorted 2.5D Render Queue (Boxes + Secret Door + 3 Buttons + Player Chicken)
    type RenderItem = {
      sortY: number;
      sortZ: number;
      distCamX: number;
      draw: () => void;
    };
    const items: RenderItem[] = [];

    for (const b of STATIC_VAULT_BOXES) {
      const cx = (b.x0 + b.x1) * 0.5;
      items.push({
        sortY: b.y1,
        sortZ: b.z0,
        distCamX: Math.abs(cx - this.camX),
        draw: () => this.drawBox3D(ctx, b, nowSec),
      });
    }

    // Dynamic Secret Door Slab
    const doorHeight = Math.max(2, Math.round(70 * (1 - this.doorOpenProgress)));
    const doorBox: Box3D = {
      x0: -38,
      x1: 38,
      y0: -150,
      y1: -127,
      z0: 0,
      z1: doorHeight,
      topCol: '#1E293B',
      frontCol: '#334155',
      sideCol: '#1E293B',
      trimCol: this.isDoorUnlocked() ? '#2DD4BF' : '#F43F5E',
      collides: !this.isDoorPassable(),
      isDoor: true,
    };
    items.push({
      sortY: doorBox.y1,
      sortZ: 0,
      distCamX: Math.abs(this.camX),
      draw: () => this.drawBox3D(ctx, doorBox, nowSec),
    });

    // 3 Hidden Buttons
    for (const btn of this.buttons) {
      items.push({
        sortY: btn.y + 6,
        sortZ: 0,
        distCamX: Math.abs(btn.x - this.camX),
        draw: () => this.drawFloorButton(ctx, btn, nowSec),
      });
    }

    // Player Chicken Billboard
    items.push({
      sortY: this.playerY + 4,
      sortZ: 0,
      distCamX: 0,
      draw: () => this.drawPlayerChicken(ctx),
    });

    items.sort((a, b) => {
      if (Math.abs(a.sortY - b.sortY) > 0.5) return a.sortY - b.sortY;
      if (Math.abs(a.sortZ - b.sortZ) > 0.5) return a.sortZ - b.sortZ;
      return b.distCamX - a.distCamX;
    });

    for (const it of items) {
      it.draw();
    }

    // 5. Crisp Proximity Action Prompts & Floating Popups
    ctx.font = 'bold 9px "Silkscreen", monospace';
    ctx.textAlign = 'center';

    if (!this.keypadOpen && !this.completed) {
      for (const btn of this.buttons) {
        if (!btn.pressed && Math.hypot(this.playerX - btn.x, this.playerY - btn.y) <= 42) {
          const pp = this.project(btn.x, btn.y, 24);
          this.drawPromptTag(ctx, '[E] PRESS', pp.sx, pp.sy, '#FEF08A');
        }
      }
      if (this.isNearKeypad()) {
        const kp = this.project(0, -234, 52);
        this.drawPromptTag(ctx, '[E] KEYPAD', kp.sx, kp.sy, '#2DD4BF');
      }
    }

    for (const pop of this.popups) {
      const pp = this.project(pop.x, pop.y, pop.z);
      ctx.fillStyle = OUTLINE;
      ctx.fillText(pop.text, Math.round(pp.sx) + 1, Math.round(pp.sy) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pp.sx), Math.round(pp.sy));
    }
  }

  private drawPromptTag(
    ctx: CanvasRenderingContext2D,
    text: string,
    sx: number,
    sy: number,
    color: string
  ): void {
    const w = Math.max(58, text.length * 6 + 10);
    const rx = Math.round(sx - w * 0.5);
    const ry = Math.round(sy - 10);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(rx, ry, w, 14);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(rx + 0.5, ry + 0.5, w - 1, 13);
    ctx.fillStyle = color;
    ctx.fillText(text, Math.round(sx), ry + 10);
  }
}
