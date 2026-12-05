import './style.css';
import {
  BUG_ENEMY_IDS,
  CAMPAIGN_WAVES,
  CANNON_DEFS,
  CHICKEN_DEFS,
  CLICKER_UPGRADES,
  DIFFICULTY_DEFS,
  DIFFICULTY_ORDER,
  ENEMY_DEFS,
  FOX_BOSS_IDS,
  GEM_EGG_CHICKEN_IDS,
  getBaseCornPerClick,
  getCornucopiaWaveMult,
  getFarmhandAutoRate,
  getWaveDefinition,
  MAX_CPS_CAP,
  REQUIRED_FOR_COMPLETE_CLUCK_IDS,
  STARTER_CHICKEN_IDS,
  TD_UPGRADES,
} from './data';
import { ChickenTdEngine } from './engine';
import {
  IDLE_CANVAS_H,
  IDLE_CANVAS_W,
  IDLE_KILLS_PER_SEC,
  IdlePastureSimulation,
} from './idle';
import { getChickenFootprintRadius, MAP_DEFS, MAP_HEIGHT, MAP_ORDER, MAP_WIDTH } from './map';
import {
  BUGS_PER_EGG,
  formatHatchOddsPercent,
  GEM_EGG_COST_EACH,
  getChickenHatchChancePercent,
  MUTATION_DEFS,
  PROGRESSION,
} from './progression';
import {
  PUZZLE_CANVAS_H,
  PUZZLE_CANVAS_W,
  PUZZLE_FAIRY_CODE,
  PUZZLE_KEYPAD_CODE,
  PUZZLE_REDEMPTION_CODE,
  PUZZLE_RENDER_SCALE,
  PUZZLE_ROAR_CODE,
  PUZZLE_SYNTH_CODE,
  VaultPuzzleGame,
} from './puzzle';
import {
  bakeMapPreviewDataUrl,
  GhostPlacementState,
  MeadowRenderer,
  PIXEL_CANVAS_H,
  PIXEL_CANVAS_W,
} from './renderer';
import { PIXEL_ATLAS } from './sprites';
import {
  CannonTypeId,
  ChickenTypeId,
  ChickenUpgradeTierIndex,
  DifficultyId,
  EggRollOutcome,
  EnemyTypeId,
  MapId,
  MAX_CHICKEN_TIER_INDEX,
} from './types';

// Main Menu Elements
const mainMenuScreen = document.getElementById('main-menu-screen') as HTMLDivElement;
const menuHeroChicken = document.getElementById('menu-hero-chicken') as HTMLImageElement;
const menuMapGrid = document.getElementById('menu-map-grid') as HTMLDivElement;
const menuDiffGrid = document.getElementById('menu-diff-grid') as HTMLDivElement;
const menuMapSummary = document.getElementById('menu-map-summary') as HTMLElement;
const menuDiffSummary = document.getElementById('menu-diff-summary') as HTMLElement;
const menuEggsCount = document.getElementById('menu-eggs-count') as HTMLElement;
const menuEggsSub = document.getElementById('menu-eggs-sub') as HTMLElement;
const menuCollectionSub = document.getElementById('menu-collection-sub') as HTMLElement;
const btnOpenGemShop = document.getElementById('btn-open-gem-shop') as HTMLButtonElement;
const btnMenuGemShopCta = document.getElementById('btn-menu-gem-shop-cta') as HTMLButtonElement;
const btnMenuStart = document.getElementById('btn-menu-start') as HTMLButtonElement;
const btnMenuResume = document.getElementById('btn-menu-resume') as HTMLButtonElement;
const btnMenuEndRun = document.getElementById('btn-menu-end-run') as HTMLButtonElement;
const btnMenuIdle = document.getElementById('btn-menu-idle') as HTMLButtonElement;
const btnMenuApp = document.getElementById('btn-menu-app') as HTMLButtonElement;
const lblMenuApp = document.getElementById('lbl-menu-app') as HTMLElement;
const btnMenuRules = document.getElementById('btn-menu-rules') as HTMLButtonElement;

// Gem Egg Capsule Shop Elements
const gemShopScreen = document.getElementById('gem-shop-screen') as HTMLDivElement;
const btnCloseGemShop = document.getElementById('btn-close-gem-shop') as HTMLButtonElement;
const btnShopIdle = document.getElementById('btn-shop-idle') as HTMLButtonElement;
const shopEggsCount = document.getElementById('shop-eggs-count') as HTMLElement;
const shopBugProgress = document.getElementById('shop-bug-progress') as HTMLElement;
const shopShowcaseEgg = document.getElementById('shop-showcase-egg') as HTMLImageElement;
const btnBuyEgg1 = document.getElementById('btn-buy-egg-1') as HTMLButtonElement;
const btnBuyEgg4 = document.getElementById('btn-buy-egg-4') as HTMLButtonElement;
const btnBuyEgg8 = document.getElementById('btn-buy-egg-8') as HTMLButtonElement;
const shopCannonHeading = document.getElementById('shop-cannon-heading') as HTMLElement;
const shopCannonNote = document.getElementById('shop-cannon-note') as HTMLElement;
const shopCannonGrid = document.getElementById('shop-cannon-grid') as HTMLDivElement;
const collectionHeading = document.getElementById('collection-heading') as HTMLElement;
const collectionGrid = document.getElementById('collection-grid') as HTMLDivElement;

// Gem Egg Cutscene Elements
const eggCutsceneModal = document.getElementById('egg-cutscene-modal') as HTMLDivElement;
const cutsceneFlash = document.getElementById('cutscene-flash') as HTMLDivElement;
const cutsceneTitle = document.getElementById('cutscene-title') as HTMLElement;
const cutsceneSubtitle = document.getElementById('cutscene-subtitle') as HTMLElement;
const cutsceneStage = document.getElementById('cutscene-stage') as HTMLDivElement;
const btnCutsceneSkip = document.getElementById('btn-cutscene-skip') as HTMLButtonElement;
const cutsceneDoneActions = document.getElementById('cutscene-done-actions') as HTMLDivElement;
const btnCutsceneAgain1 = document.getElementById('btn-cutscene-again-1') as HTMLButtonElement;
const btnCutsceneAgain4 = document.getElementById('btn-cutscene-again-4') as HTMLButtonElement;
const btnCutsceneAgain8 = document.getElementById('btn-cutscene-again-8') as HTMLButtonElement;
const btnCutsceneDone = document.getElementById('btn-cutscene-done') as HTMLButtonElement;

// HUD & Stage Elements
const stagePanel = document.getElementById('stage-panel') as HTMLElement;
const canvasFrame = document.getElementById('canvas-frame') as HTMLDivElement;
const canvas = document.getElementById('td-canvas') as HTMLCanvasElement;
const brandSubText = document.getElementById('brand-sub-text') as HTMLElement;
const hudCorn = document.getElementById('hud-corn') as HTMLElement;
const hudEggs = document.getElementById('hud-eggs') as HTMLElement;
const hudWave = document.getElementById('hud-wave') as HTMLElement;
const hudPops = document.getElementById('hud-pops') as HTMLElement;
const lblHudBattleEggs = document.getElementById('lbl-hud-battle-eggs') as HTMLElement;
const hudBattleEggs = document.getElementById('hud-battle-eggs') as HTMLElement;
const hudSavedEggPill = document.getElementById('hud-saved-egg-pill') as HTMLDivElement;

const btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
const lblSpeed = document.getElementById('lbl-speed') as HTMLElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
const iconBtnSound = document.getElementById('icon-btn-sound') as HTMLImageElement;
const btnHudIdle = document.getElementById('btn-hud-idle') as HTMLButtonElement;
const btnRules = document.getElementById('btn-rules') as HTMLButtonElement;
const btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;

// Idle Mode Screen Elements
const idleModeScreen = document.getElementById('idle-mode-screen') as HTMLDivElement;
const idleCanvas = document.getElementById('idle-canvas') as HTMLCanvasElement;
const idleStatTime = document.getElementById('idle-stat-time') as HTMLElement;
const idleStatKills = document.getElementById('idle-stat-kills') as HTMLElement;
const idleStatEarned = document.getElementById('idle-stat-earned') as HTMLElement;
const idleStatBank = document.getElementById('idle-stat-bank') as HTMLElement;
const idleProgressText = document.getElementById('idle-progress-text') as HTMLElement;
const idleProgressFill = document.getElementById('idle-progress-fill') as HTMLDivElement;
const idleEtaText = document.getElementById('idle-eta-text') as HTMLElement;
const lblIdleOpenEggs = document.getElementById('lbl-idle-open-eggs') as HTMLElement;
const btnIdleOpenEggs = document.getElementById('btn-idle-open-eggs') as HTMLButtonElement;
const btnIdleExit = document.getElementById('btn-idle-exit') as HTMLButtonElement;

const bannerTitle = document.getElementById('banner-title') as HTMLElement;
const bannerDesc = document.getElementById('banner-desc') as HTMLElement;
const placementBanner = document.getElementById('placement-banner') as HTMLDivElement;
const placementText = document.getElementById('placement-text') as HTMLElement;
const btnCancelPlace = document.getElementById('btn-cancel-place') as HTMLButtonElement;

const btnCluckCannon = document.getElementById('btn-cluck-cannon') as HTMLButtonElement;
const iconCluckCannon = document.getElementById('icon-cluck-cannon') as HTMLImageElement;
const lblCannonState = document.getElementById('lbl-cannon-state') as HTMLElement;
const cannonBarFill = document.getElementById('cannon-bar-fill') as HTMLDivElement;

// Inspector Elements
const inspectorCard = document.getElementById('inspector-card') as HTMLDivElement;
const inspPortrait = document.getElementById('insp-portrait') as HTMLImageElement;
const inspName = document.getElementById('insp-name') as HTMLElement;
const inspTierBadge = document.getElementById('insp-tier-badge') as HTMLElement;
const inspMutBadge = document.getElementById('insp-mut-badge') as HTMLElement;
const inspStats = document.getElementById('insp-stats') as HTMLElement;
const inspNextDesc = document.getElementById('insp-next-desc') as HTMLElement;
const btnInspCompleteMut = document.getElementById('btn-insp-complete-mut') as HTMLButtonElement;
const btnInspTarget = document.getElementById('btn-insp-target') as HTMLButtonElement;
const btnInspUpgrade = document.getElementById('btn-insp-upgrade') as HTMLButtonElement;
const btnInspSell = document.getElementById('btn-insp-sell') as HTMLButtonElement;
const btnInspClose = document.getElementById('btn-insp-close') as HTMLButtonElement;

// Clicker Elements
const clickerCard = document.getElementById('clicker-card') as HTMLDivElement;
const lblClickerTitle = document.getElementById('lbl-clicker-title') as HTMLElement;
const btnOpenSummonQuick = document.getElementById('btn-open-summon-quick') as HTMLButtonElement;
const cpsBadge = document.getElementById('cps-badge') as HTMLElement;
const btnHenClick = document.getElementById('btn-hen-click') as HTMLButtonElement;
const henSceneImg = document.getElementById('hen-scene-img') as HTMLImageElement;
const clickFloatLayer = document.getElementById('click-float-layer') as HTMLDivElement;
const clickMainLabel = document.getElementById('click-main-label') as HTMLElement;
const clickStatusNote = document.getElementById('click-status-note') as HTMLElement;
const meterCpsText = document.getElementById('meter-cps-text') as HTMLElement;
const meterCpsFill = document.getElementById('meter-cps-fill') as HTMLDivElement;
const frenzyLabel = document.getElementById('frenzy-label') as HTMLElement;
const basketLabel = document.getElementById('basket-label') as HTMLElement;
const meterFrenzyFill = document.getElementById('meter-frenzy-fill') as HTMLDivElement;

// Shop, Sandbox Summoner & Wave Elements
const shopTabsBar = document.getElementById('shop-tabs-bar') as HTMLDivElement;
const btnTabSummon = document.getElementById('btn-tab-summon') as HTMLButtonElement;
const lblTabTroops = document.getElementById('lbl-tab-troops') as HTMLElement;
const troopGrid = document.getElementById('troop-grid') as HTMLDivElement;
const sandboxQtyGroup = document.getElementById('sandbox-qty-group') as HTMLDivElement;
const sandboxWaveLbl = document.getElementById('sandbox-wave-lbl') as HTMLElement;
const btnSbxWMinus10 = document.getElementById('btn-sbx-w-minus10') as HTMLButtonElement;
const btnSbxWMinus1 = document.getElementById('btn-sbx-w-minus1') as HTMLButtonElement;
const btnSbxWPlus1 = document.getElementById('btn-sbx-w-plus1') as HTMLButtonElement;
const btnSbxWPlus10 = document.getElementById('btn-sbx-w-plus10') as HTMLButtonElement;
const btnSbxW25 = document.getElementById('btn-sbx-w25') as HTMLButtonElement;
const btnSbxW50 = document.getElementById('btn-sbx-w50') as HTMLButtonElement;
const btnSbxClear = document.getElementById('btn-sbx-clear') as HTMLButtonElement;
const btnSbxCannon = document.getElementById('btn-sbx-cannon') as HTMLButtonElement;
const sandboxBugGrid = document.getElementById('sandbox-bug-grid') as HTMLDivElement;
const sandboxFoxGrid = document.getElementById('sandbox-fox-grid') as HTMLDivElement;
const clickerUpgList = document.getElementById('clicker-upg-list') as HTMLDivElement;
const tdUpgList = document.getElementById('td-upg-list') as HTMLDivElement;
const btnStartWave = document.getElementById('btn-start-wave') as HTMLButtonElement;

// Modals & Defeat Endscreen Elements
const rulesModal = document.getElementById('rules-modal') as HTMLDivElement;
const btnCloseRules = document.getElementById('btn-close-rules') as HTMLButtonElement;

const victoryModal = document.getElementById('victory-modal') as HTMLDivElement;
const victorySummary = document.getElementById('victory-summary') as HTMLElement;
const victoryEggsEarned = document.getElementById('victory-eggs-earned') as HTMLElement;
const victoryEggsTotal = document.getElementById('victory-eggs-total') as HTMLElement;
const btnContinueFreeplay = document.getElementById('btn-continue-freeplay') as HTMLButtonElement;
const btnShopVictory = document.getElementById('btn-shop-victory') as HTMLButtonElement;
const btnMenuVictory = document.getElementById('btn-menu-victory') as HTMLButtonElement;

const gameoverModal = document.getElementById('gameover-modal') as HTMLDivElement;
const defeatStageTag = document.getElementById('defeat-stage-tag') as HTMLElement;
const gameoverSummary = document.getElementById('gameover-summary') as HTMLElement;
const defeatBossLabel = document.getElementById('defeat-boss-label') as HTMLElement;
const defeatBossPct = document.getElementById('defeat-boss-pct') as HTMLElement;
const defeatBossFill = document.getElementById('defeat-boss-fill') as HTMLDivElement;
const defeatEggsEarned = document.getElementById('defeat-eggs-earned') as HTMLElement;
const defeatEggsBank = document.getElementById('defeat-eggs-bank') as HTMLElement;
const defeatRemainderText = document.getElementById('defeat-remainder-text') as HTMLElement;
const defeatRemainderFill = document.getElementById('defeat-remainder-fill') as HTMLDivElement;
const defeatStatWave = document.getElementById('defeat-stat-wave') as HTMLElement;
const defeatStatBugs = document.getElementById('defeat-stat-bugs') as HTMLElement;
const defeatStatCorn = document.getElementById('defeat-stat-corn') as HTMLElement;
const defeatMvpImg = document.getElementById('defeat-mvp-img') as HTMLImageElement;
const defeatStatMvp = document.getElementById('defeat-stat-mvp') as HTMLElement;
const lblDefeatShopBtn = document.getElementById('lbl-defeat-shop-btn') as HTMLElement;
const btnRestartGameover = document.getElementById('btn-restart-gameover') as HTMLButtonElement;
const btnShopGameover = document.getElementById('btn-shop-gameover') as HTMLButtonElement;
const btnMenuGameover = document.getElementById('btn-menu-gameover') as HTMLButtonElement;

// Secret Promo Code Vault Elements (only accessible by tapping Omnicluck Prime 4x on Main Menu!)
const secretCodeModal = document.getElementById('secret-code-modal') as HTMLDivElement;
const secretCodeInput = document.getElementById('secret-code-input') as HTMLInputElement;
const secretCodeFeedback = document.getElementById('secret-code-feedback') as HTMLElement;
const btnRedeemCode = document.getElementById('btn-redeem-code') as HTMLButtonElement;
const btnCloseCodeModal = document.getElementById('btn-close-code-modal') as HTMLButtonElement;

// Standalone App Install / Portable Offline Download Modal Elements
const appInstallModal = document.getElementById('app-install-modal') as HTMLDivElement;
const appPwaDesc = document.getElementById('app-pwa-desc') as HTMLElement;
const btnPwaInstallNow = document.getElementById('btn-pwa-install-now') as HTMLButtonElement;
const appPwaManualSteps = document.getElementById('app-pwa-manual-steps') as HTMLDivElement;
const btnDownloadPortable = document.getElementById('btn-download-portable') as HTMLButtonElement;
const lblDownloadPortable = document.getElementById('lbl-download-portable') as HTMLElement;
const btnCloseAppModal = document.getElementById('btn-close-app-modal') as HTMLButtonElement;

// 2.5D Secret Beach Puzzle & Keypad Elements
const puzzleScreen = document.getElementById('puzzle-screen') as HTMLDivElement;
const puzzleHeading = document.getElementById('puzzle-heading') as HTMLElement;
const puzzleStatusPill = document.getElementById('puzzle-status-pill') as HTMLElement;
const btnPuzzleExit = document.getElementById('btn-puzzle-exit') as HTMLButtonElement;
const puzzleCanvas = document.getElementById('puzzle-canvas') as HTMLCanvasElement;
const puzzleKeypadModal = document.getElementById('puzzle-keypad-modal') as HTMLDivElement;
const btnKeypadClose = document.getElementById('btn-keypad-close') as HTMLButtonElement;
const puzzleKeypadDisplay = document.getElementById('puzzle-keypad-display') as HTMLElement;
const puzzleKeypadMsg = document.getElementById('puzzle-keypad-msg') as HTMLElement;
const puzzleKeypadGrid = document.getElementById('puzzle-keypad-grid') as HTMLDivElement;
const btnKeypadClr = document.getElementById('btn-keypad-clr') as HTMLButtonElement;
const btnKeypadDel = document.getElementById('btn-keypad-del') as HTMLButtonElement;
const btnKeypadOk = document.getElementById('btn-keypad-ok') as HTMLButtonElement;
const puzzleUnlockModal = document.getElementById('puzzle-unlock-modal') as HTMLDivElement;
const puzzleUnlockImg = document.getElementById('puzzle-unlock-img') as HTMLImageElement;
const puzzleUnlockTitle = document.getElementById('puzzle-unlock-title') as HTMLElement;
const puzzleUnlockSub = document.getElementById('puzzle-unlock-sub') as HTMLElement;
const btnPuzzleClaim = document.getElementById('btn-puzzle-claim') as HTMLButtonElement;
const puzzleRetryModal = document.getElementById('puzzle-retry-modal') as HTMLDivElement;
const puzzleRetryDesc = document.getElementById('puzzle-retry-desc') as HTMLElement;
const btnPuzzleRetry = document.getElementById('btn-puzzle-retry') as HTMLButtonElement;
const btnPuzzleRetryExit = document.getElementById('btn-puzzle-retry-exit') as HTMLButtonElement;
const puzzleFooterHint = document.getElementById('puzzle-footer-hint') as HTMLElement;

function setText(el: HTMLElement, next: string): void {
  if (el.textContent !== next) {
    el.textContent = next;
  }
}

// Wire all Pixel-Art UI Icons into the DOM (zero emojis!)
function initStaticPixelIcons(): void {
  const setImg = (id: string, url: string) => {
    const el = document.getElementById(id) as HTMLImageElement | null;
    if (el) el.src = url;
  };
  setImg('icon-brand', PIXEL_ATLAS.getIconUrl('chicken'));
  setImg('icon-hud-corn', PIXEL_ATLAS.getIconUrl('corn'));
  setImg('icon-hud-egg', PIXEL_ATLAS.getIconUrl('egg'));
  setImg('icon-hud-fox', PIXEL_ATLAS.getIconUrl('fox'));
  setImg('icon-hud-bug', PIXEL_ATLAS.getIconUrl('bug'));
  setImg('icon-hud-battle-egg', PIXEL_ATLAS.getIconUrl('gem_egg'));
  const bantamIconUrl =
    PIXEL_ATLAS.getChickenSprite('bantam')?.portraitUrl ?? PIXEL_ATLAS.getIconUrl('idle_chick');
  setImg('icon-btn-speed', PIXEL_ATLAS.getIconUrl('speed'));
  setImg('icon-btn-sound', PIXEL_ATLAS.getIconUrl('sound_on'));
  setImg('icon-btn-idle', bantamIconUrl);
  setImg('icon-btn-rules', PIXEL_ATLAS.getIconUrl('rules'));
  setImg('icon-btn-menu', PIXEL_ATLAS.getIconUrl('menu'));
  setImg('icon-menu-idle', bantamIconUrl);
  setImg('icon-shop-idle', bantamIconUrl);
  setImg('icon-idle-title-chick', bantamIconUrl);
  setImg('icon-idle-gem-egg', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-menu-app', PIXEL_ATLAS.getIconUrl('download_app'));
  setImg('icon-app-modal', PIXEL_ATLAS.getIconUrl('download_app'));
  setImg('icon-btn-portable', PIXEL_ATLAS.getIconUrl('download_app'));
  setImg('icon-clicker-corn', PIXEL_ATLAS.getIconUrl('corn'));
  setImg('icon-tab-troops', PIXEL_ATLAS.getIconUrl('chicken'));
  setImg('icon-tab-summon', PIXEL_ATLAS.getIconUrl('fox'));
  setImg('icon-tab-clicker', PIXEL_ATLAS.getIconUrl('corn'));
  setImg('icon-tab-td', PIXEL_ATLAS.getIconUrl('shield'));
  setImg('icon-shop-cannon-armory', PIXEL_ATLAS.getIconUrl('cannon'));
  setImg('icon-rules-chicken', PIXEL_ATLAS.getIconUrl('chicken'));
  setImg('icon-victory-trophy', PIXEL_ATLAS.getIconUrl('trophy'));
  setImg('icon-victory-battle-egg', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-gameover-skull', PIXEL_ATLAS.getIconUrl('skull_defeat'));
  setImg('icon-defeat-battle-egg', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-defeat-gem-shop', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-cluck-cannon', PIXEL_ATLAS.getIconUrl('cannon'));
  setImg('icon-secret-gem', PIXEL_ATLAS.getIconUrl('gem_egg'));

  setImg('icon-menu-battle-egg', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-menu-gem-egg', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-cta-gem-egg', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-shop-title-gem', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-shop-egg', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-shop-bug', PIXEL_ATLAS.getIconUrl('bug'));
  setImg('icon-buy-gem-1', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-buy-gem-4', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-buy-gem-8', PIXEL_ATLAS.getIconUrl('gem_egg'));
  setImg('icon-collection-star', PIXEL_ATLAS.getIconUrl('mutation_star'));

  // Omnicluck Prime presides over the Main Menu hero header (tap 4x to open secret codes!)
  const omnicluckPortraitUrl = PIXEL_ATLAS.getChickenSprite('omega_god')?.portraitUrl ?? '';
  setImg('menu-hero-chicken', omnicluckPortraitUrl);
  setImg('icon-secret-omni', omnicluckPortraitUrl);
  shopShowcaseEgg.src = PIXEL_ATLAS.gemEggStageUrls[0];
  henSceneImg.src = PIXEL_ATLAS.henhouseIdleUrl;
}

initStaticPixelIcons();

const engine = new ChickenTdEngine();
canvas.width = PIXEL_CANVAS_W;
canvas.height = PIXEL_CANVAS_H;
const renderer = new MeadowRenderer(canvas);

idleCanvas.width = IDLE_CANVAS_W;
idleCanvas.height = IDLE_CANVAS_H;
const idleSim = new IdlePastureSimulation();

puzzleCanvas.width = PUZZLE_CANVAS_W * PUZZLE_RENDER_SCALE;
puzzleCanvas.height = PUZZLE_CANVAS_H * PUZZLE_RENDER_SCALE;
const vaultPuzzle = new VaultPuzzleGame();

let selectedTowerId: number | null = null;
let peckAnimTimeout: number | null = null;
let inMainMenu = true;
let inGemShop = false;
let inCutscene = false;
let inIdleMode = false;
let inPuzzleMode = false;
let idleReturnDestination: 'menu' | 'shop' | 'game' = 'menu';
let hasStartedRun = false;
let pendingMapId: MapId = 'sunny_meadow';
let pendingDifficultyId: DifficultyId = 'normal';
let activeCollectionFilter: 'all' | 'gacha' | 'starter' | 'support' | 'mutated' = 'all';

const MAP_THUMB_URLS = new Map<MapId, string>();
for (const mId of MAP_ORDER) {
  MAP_THUMB_URLS.set(mId, bakeMapPreviewDataUrl(mId));
}

function formatCompactCost(n: number): string {
  if (n >= 1000000000) {
    const b = n / 1000000000;
    return b >= 100 ? `${Math.round(b)}B` : `${b.toFixed(1).replace(/\.0$/, '')}B`;
  }
  if (n >= 1000000) {
    const m = n / 1000000;
    return m >= 100 ? `${Math.round(m)}M` : `${m.toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (n >= 10000) {
    const k = n / 1000;
    return k >= 100 ? `${Math.round(k)}K` : `${k.toFixed(1).replace(/\.0$/, '')}K`;
  }
  return n.toLocaleString();
}

const gemEggIconUrl = PIXEL_ATLAS.getIconUrl('gem_egg');

function handleToggleCompleteCluckMutation(): void {
  const nextMut = PROGRESSION.toggleCompleteCluckMutation();
  if (!nextMut) {
    engine.audio.playBlockedClick();
    return;
  }
  engine.invalidateStatsCache();
  engine.audio.playEggReveal(nextMut);
  renderGemEggShop();
  refreshFullUi();
}

function handleCannonSelectOrBuy(cId: CannonTypeId): void {
  if (PROGRESSION.isCannonUnlocked(cId)) {
    PROGRESSION.equipCannon(cId);
    engine.audio.playUpgrade();
  } else {
    if (PROGRESSION.buyCannon(cId)) {
      engine.audio.playEggReveal('epic');
    } else {
      engine.audio.playBlockedClick();
      return;
    }
  }
  // Never mutate an active in-progress game's cannon (cannons are locked per run!)
  if (!hasStartedRun) {
    engine.equippedCannon = PROGRESSION.getEquippedCannon();
  }
  renderMainMenu();
  renderGemEggShop();
  updateLiveClickerMeters();
}

// ==================== MAIN MENU & SHOP ====================
function renderMainMenu(): void {
  mainMenuScreen.classList.toggle('black-fairy-menu', PROGRESSION.isBlackFairyMenuUnlocked());
  const selMap = MAP_DEFS[pendingMapId];
  const selDiff = DIFFICULTY_DEFS[pendingDifficultyId];
  const eqCannon = CANNON_DEFS[PROGRESSION.getEquippedCannon()];
  menuMapSummary.textContent = `${selMap.name.toUpperCase()} • ${selMap.badge}`;
  menuDiffSummary.textContent = selDiff.name.toUpperCase();
  btnMenuStart.textContent = `PLAY — ${selMap.name.toUpperCase()}`;

  const savedEggs = PROGRESSION.getEggs();
  const rem = PROGRESSION.getBugKillRemainder();
  const visibleIds = PROGRESSION.getVisibleChickenIds();
  const unlockedCount = PROGRESSION.getUnlockedCount();

  menuEggsCount.textContent = savedEggs.toLocaleString();
  menuEggsSub.textContent = `${rem.toLocaleString()} / ${BUGS_PER_EGG.toLocaleString()} KILLS`;
  menuCollectionSub.textContent = `${unlockedCount} / ${visibleIds.length} • ${eqCannon.shortLabel}`;
  btnOpenGemShop.classList.toggle('has-eggs', savedEggs >= GEM_EGG_COST_EACH);

  const canResume = hasStartedRun && engine.status !== 'gameover';
  if (canResume) {
    btnMenuResume.textContent = `RESUME (W${engine.waveNumber})`;
    btnMenuResume.classList.remove('hidden');
    btnMenuEndRun.classList.remove('hidden');
  } else {
    btnMenuResume.classList.add('hidden');
    btnMenuEndRun.classList.add('hidden');
  }

  menuMapGrid.innerHTML = '';
  for (const mId of MAP_ORDER) {
    const mDef = MAP_DEFS[mId];
    const isSel = mId === pendingMapId;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `map-card-btn${isSel ? ' selected' : ''}`;
    card.innerHTML = `
      <div class="map-thumb-wrap">
        <img class="map-thumb-img" src="${MAP_THUMB_URLS.get(mId) ?? ''}" alt="" />
        <span class="map-badge-pill" style="color: ${mDef.badgeColor}">${mDef.badge}</span>
        <span class="map-len-pill">${Math.round(mDef.totalPathLength)} PX</span>
      </div>
      <div class="map-card-title">${mDef.name}</div>
      <div class="map-card-desc">${mDef.description}</div>
    `;
    card.addEventListener('click', () => {
      pendingMapId = mId;
      engine.audio.playUpgrade();
      renderMainMenu();
    });
    menuMapGrid.appendChild(card);
  }

  menuDiffGrid.innerHTML = '';
  for (const dId of DIFFICULTY_ORDER) {
    const dDef = DIFFICULTY_DEFS[dId];
    const isSel = dId === pendingDifficultyId;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `diff-card-btn${dId === 'sandbox' ? ' sandbox-mode' : ''}${
      isSel ? ' selected' : ''
    }`;
    card.innerHTML = `
      <div class="diff-card-top">
        <span class="diff-card-name">${dDef.name}</span>
        <span class="diff-badge" style="color: ${dDef.accentColor}">${dDef.badge}</span>
      </div>
      <div class="diff-card-desc">${dDef.description}</div>
    `;
    card.addEventListener('click', () => {
      pendingDifficultyId = dId;
      engine.audio.playUpgrade();
      renderMainMenu();
    });
    menuDiffGrid.appendChild(card);
  }
}

function renderGemEggShop(): void {
  const savedEggs = PROGRESSION.getEggs();
  const rem = PROGRESSION.getBugKillRemainder();
  const visibleIds = PROGRESSION.getVisibleChickenIds();
  const visibleCannonIds = PROGRESSION.getVisibleCannonIds();
  const unlockedCount = PROGRESSION.getUnlockedCount();
  const unlockedCannonCount = PROGRESSION.getUnlockedCannonCount();
  const equippedCannonId = PROGRESSION.getEquippedCannon();
  const activeRunLocked = hasStartedRun && engine.status !== 'gameover';

  shopEggsCount.textContent = savedEggs.toLocaleString();
  shopBugProgress.textContent = `${rem.toLocaleString()} / ${BUGS_PER_EGG.toLocaleString()}`;
  shopCannonHeading.textContent = `CANNONS (${unlockedCannonCount} / ${visibleCannonIds.length})`;
  shopCannonNote.textContent = activeRunLocked
    ? `LOCKED TO ${engine.getEquippedCannonDef().shortLabel} THIS RUN`
    : 'EQUIP BEFORE PLAYING';
  collectionHeading.textContent = `CHICKENS (${unlockedCount} / ${visibleIds.length})`;
  const supportTotal = visibleIds.filter((id) => CHICKEN_DEFS[id].isSupport).length;
  for (const fBtn of document.querySelectorAll<HTMLButtonElement>('.coll-filter-btn')) {
    const f = fBtn.dataset.filter;
    if (f === 'all') fBtn.textContent = `ALL (${visibleIds.length})`;
    else if (f === 'gacha') fBtn.textContent = `EGGS (${GEM_EGG_CHICKEN_IDS.length})`;
    else if (f === 'starter') fBtn.textContent = `STARTERS (${STARTER_CHICKEN_IDS.length})`;
    else if (f === 'support') fBtn.textContent = `SUPPORT (${supportTotal})`;
  }

  btnBuyEgg1.disabled = savedEggs < 1;
  btnBuyEgg4.disabled = savedEggs < 4;
  btnBuyEgg8.disabled = savedEggs < 8;

  shopCannonGrid.innerHTML = '';
  for (const cId of visibleCannonIds) {
    const cDef = CANNON_DEFS[cId];
    const unlocked = PROGRESSION.isCannonUnlocked(cId);
    const isEquipped = unlocked && cId === equippedCannonId;
    const canAfford = !unlocked && savedEggs >= cDef.gemEggCost;
    const iconUrl = PIXEL_ATLAS.getIconUrl(cDef.iconId);

    const card = document.createElement('div');
    card.className = `shop-cannon-card${isEquipped ? ' equipped' : ''}`;
    const btnClass = isEquipped
      ? 'shop-cannon-action-btn is-equipped'
      : unlocked
      ? 'shop-cannon-action-btn equip-ready'
      : 'shop-cannon-action-btn buy-gem';
    const btnDisabled = !unlocked && !canAfford;
    const btnHtml = isEquipped
      ? 'EQUIPPED'
      : unlocked
      ? 'EQUIP'
      : `<img class="px-icon px-icon-sm" src="${gemEggIconUrl}" alt="" />BUY (${cDef.gemEggCost})`;

    card.innerHTML = `
      <div>
        <div class="cannon-card-top">
          <div class="cannon-card-title-row">
            <img class="px-icon px-icon-sm" src="${iconUrl}" alt="" />
            <span class="cannon-card-name">${cDef.name}</span>
          </div>
        </div>
        <div class="cannon-card-badge" style="color:${cDef.accentColor}; margin-top:4px">${cDef.badgeText} • ${cDef.chargeSec}S</div>
        <div class="cannon-card-desc" style="margin-top:4px">${cDef.description}</div>
      </div>
      <button type="button" class="${btnClass}" ${btnDisabled ? 'disabled' : ''}>${btnHtml}</button>
    `;
    card.querySelector('button')!.addEventListener('click', () => handleCannonSelectOrBuy(cId));
    shopCannonGrid.appendChild(card);
  }

  let filteredIds: readonly ChickenTypeId[] = visibleIds;
  if (activeCollectionFilter === 'gacha') {
    filteredIds = GEM_EGG_CHICKEN_IDS;
  } else if (activeCollectionFilter === 'starter') {
    filteredIds = STARTER_CHICKEN_IDS;
  } else if (activeCollectionFilter === 'support') {
    filteredIds = visibleIds.filter((id) => CHICKEN_DEFS[id].isSupport);
  } else if (activeCollectionFilter === 'mutated') {
    filteredIds = visibleIds.filter((id) => PROGRESSION.getMutation(id) !== null);
  }

  collectionGrid.innerHTML = '';
  if (filteredIds.length === 0) {
    const empty = document.createElement('div');
    empty.style.gridColumn = '1 / -1';
    empty.style.padding = '18px';
    empty.style.textAlign = 'center';
    empty.style.color = '#94a3b8';
    empty.style.fontSize = '11px';
    empty.textContent = 'No mutations yet.';
    collectionGrid.appendChild(empty);
    return;
  }

  for (const id of filteredIds) {
    const def = CHICKEN_DEFS[id];
    const unlocked = PROGRESSION.isUnlocked(id);
    if (!unlocked && (id === 'complete_cluck' || id === 'synth_chicken')) continue;
    const mut = PROGRESSION.getMutation(id);
    const plusLv = PROGRESSION.getPlusLevel(id);
    const spr = PIXEL_ATLAS.getChickenSprite(id);
    const isStarter = STARTER_CHICKEN_IDS.includes(id);

    const card = document.createElement('div');
    card.className = `coll-card${!unlocked ? ' locked' : ''}${mut ? ` mut-${mut}` : ''}`;

    if (!unlocked) {
      const oddsStr = formatHatchOddsPercent(getChickenHatchChancePercent(id));
      card.title = `Locked • ${oddsStr} • ${def.baseCost.toLocaleString()} Corn`;
      card.innerHTML = `
        <img class="coll-portrait" src="${spr?.lockedPortraitUrl ?? ''}" alt="" />
        <div class="coll-meta">
          <div class="coll-name-row">
            <span class="coll-name">???</span>
          </div>
          <span class="coll-role">${def.role}</span>
          <div class="coll-bottom-row">
            <span class="coll-cost">${formatCompactCost(def.baseCost)}</span>
            <span class="mut-badge" style="color:#f472b6">${oddsStr}</span>
          </div>
        </div>
      `;
    } else if (id === 'complete_cluck') {
      const zMut: 'mastered' | 'aether' | 'doomsday' =
        mut === 'doomsday' ? 'doomsday' : mut === 'aether' ? 'aether' : 'mastered';
      const mutDef = MUTATION_DEFS[zMut];
      const nextMut = PROGRESSION.getNextCompleteCluckMutation() ?? 'aether';
      const nextLabel = MUTATION_DEFS[nextMut].name.toUpperCase();
      const btnExtraCls =
        zMut === 'doomsday' ? ' is-doomsday' : zMut === 'aether' ? ' is-aether' : '';
      card.title = `${def.name} — ${mutDef.name.toUpperCase()} (${mutDef.summary})`;
      card.innerHTML = `
        <img class="coll-portrait" src="${spr?.portraitUrl ?? ''}" style="border-color:${mutDef.color}" alt="" />
        <div class="coll-meta">
          <div class="coll-name-row">
            <span class="coll-name">${def.name}</span>
          </div>
          <span class="coll-role" style="color:${mutDef.color}">${mutDef.summary}</span>
          <div class="coll-bottom-row">
            <span class="coll-cost">${formatCompactCost(def.baseCost)}</span>
            <span class="mut-badge ${zMut}">${mutDef.name}</span>
          </div>
          <button type="button" class="complete-swap-btn${btnExtraCls}">${nextLabel}</button>
        </div>
      `;
      card.querySelector('button')!.addEventListener('click', (ev) => {
        ev.stopPropagation();
        handleToggleCompleteCluckMutation();
      });
    } else {
      const mutDef = mut ? MUTATION_DEFS[mut] : null;
      const oddsStr = formatHatchOddsPercent(getChickenHatchChancePercent(id));
      card.title = mutDef
        ? `${def.name}${plusLv > 0 ? ` +${plusLv}` : ''} — ${mutDef.name} (${mutDef.summary})`
        : `${def.name} (${def.role}) • ${oddsStr}`;
      card.innerHTML = `
        <img class="coll-portrait" src="${spr?.portraitUrl ?? ''}" alt="" />
        <div class="coll-meta">
          <div class="coll-name-row">
            <span class="coll-name">${def.name}</span>
            ${plusLv > 0 ? `<span class="coll-plus">+${plusLv}</span>` : ''}
          </div>
          <span class="coll-role">${def.role}</span>
          <div class="coll-bottom-row">
            <span class="coll-cost">${formatCompactCost(def.baseCost)}</span>
            ${
              mutDef
                ? `<span class="mut-badge ${mut}">${mutDef.name}</span>`
                : `<span class="mut-badge" style="color:#64748b">${isStarter ? 'STARTER' : 'OWNED'}</span>`
            }
          </div>
        </div>
      `;
    }
    collectionGrid.appendChild(card);
  }
}

function persistFullGameState(): void {
  PROGRESSION.savePrefs({
    pendingMapId,
    pendingDifficultyId,
    isMuted: engine.audio.getMuted(),
    inIdleMode,
    lastIdleSyncMs: inIdleMode ? idleSim.getLastWallMs() : undefined,
  });
  if (hasStartedRun && engine.status !== 'gameover') {
    const snap = engine.serializeRun(inMainMenu);
    if (snap) {
      PROGRESSION.saveActiveRun(snap);
    }
  }
}

function bankActiveRunKillsIfNeeded(): void {
  if (
    hasStartedRun &&
    !engine.isSandboxMode() &&
    engine.status !== 'gameover' &&
    engine.totalBugsPopped > engine.bugsBankedThisRun
  ) {
    engine.bankPendingRunBugs();
  }
}

function flushAllSavesBeforeExit(): void {
  if (inIdleMode) {
    idleSim.syncWallClock(Date.now());
  }
  bankActiveRunKillsIfNeeded();
  PROGRESSION.save();
  persistFullGameState();
}

function formatIdleDuration(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function renderIdleModeUi(): void {
  const savedEggs = PROGRESSION.getEggs();
  const rem = PROGRESSION.getBugKillRemainder();
  const pct = Math.min(100, (rem / BUGS_PER_EGG) * 100);
  const killsLeft = Math.max(1, BUGS_PER_EGG - rem);
  const secLeft = Math.ceil(killsLeft / IDLE_KILLS_PER_SEC);
  const etaMins = Math.floor(secLeft / 60);
  const etaSecs = secLeft % 60;

  idleStatTime.textContent = formatIdleDuration(idleSim.sessionElapsedSec);
  idleStatKills.textContent = idleSim.sessionKills.toLocaleString();
  idleStatEarned.textContent = `+${idleSim.sessionGemEggsEarned.toLocaleString()}`;
  idleStatBank.textContent = savedEggs.toLocaleString();
  idleProgressText.textContent = `${rem.toLocaleString()} / ${BUGS_PER_EGG.toLocaleString()}`;
  idleProgressFill.style.width = `${pct.toFixed(1)}%`;
  idleEtaText.textContent = `~${etaMins}M ${String(etaSecs).padStart(2, '0')}S`;
  lblIdleOpenEggs.textContent =
    savedEggs > 0 ? `SHOP (${savedEggs})` : 'SHOP';
}

function openIdleMode(resumeFromWallMs?: number): void {
  if (inCutscene) return;
  if (!inIdleMode) {
    if (inGemShop) idleReturnDestination = 'shop';
    else if (inMainMenu) idleReturnDestination = 'menu';
    else idleReturnDestination = 'game';
  }

  // Bank any unbanked active-run kills first so progress meter is 100% accurate
  bankActiveRunKillsIfNeeded();

  inIdleMode = true;
  rulesModal.classList.add('hidden');
  secretCodeModal.classList.add('hidden');
  idleModeScreen.classList.remove('hidden');
  idleSim.start(Date.now(), resumeFromWallMs);
  renderIdleModeUi();
  persistFullGameState();
}

function closeIdleMode(goToGemShop = false): void {
  if (!inIdleMode) return;
  idleSim.stop(Date.now());
  inIdleMode = false;
  idleModeScreen.classList.add('hidden');
  persistFullGameState();

  if (goToGemShop || idleReturnDestination === 'shop') {
    openGemEggShop();
  } else if (idleReturnDestination === 'game' && hasStartedRun && engine.status !== 'gameover') {
    resumeActiveRun();
  } else {
    openMainMenu();
  }
}

idleSim.onStatsUpdated = () => {
  if (!inIdleMode) return;
  renderIdleModeUi();
  persistFullGameState();
};

idleSim.onEggEarned = () => {
  engine.audio.playUpgrade();
  refreshFullUi();
};

function openMainMenu(): void {
  const wasInBattle = !inMainMenu && !inGemShop;
  inMainMenu = true;
  inGemShop = false;
  if (wasInBattle) {
    pendingMapId = engine.mapId;
    pendingDifficultyId = engine.difficultyId;
  }
  bankActiveRunKillsIfNeeded();
  victoryModal.classList.add('hidden');
  gameoverModal.classList.add('hidden');
  gemShopScreen.classList.add('hidden');
  persistFullGameState();
  renderMainMenu();
  mainMenuScreen.classList.remove('hidden');
}

function openGemEggShop(): void {
  inMainMenu = true;
  inGemShop = true;
  bankActiveRunKillsIfNeeded();
  victoryModal.classList.add('hidden');
  gameoverModal.classList.add('hidden');
  secretCodeModal.classList.add('hidden');
  mainMenuScreen.classList.add('hidden');
  persistFullGameState();
  renderGemEggShop();
  gemShopScreen.classList.remove('hidden');
}

function closeGemEggShop(): void {
  inGemShop = false;
  gemShopScreen.classList.add('hidden');
  renderMainMenu();
  mainMenuScreen.classList.remove('hidden');
}

// ==================== GEM EGG BREAKING CUTSCENE (1X / 4X / 8X) ====================
let cutsceneTimers: number[] = [];
let activeCutsceneOutcomes: EggRollOutcome[] = [];
let activeCutsceneSlots: HTMLDivElement[] = [];
let cutsceneFinished = false;

function clearCutsceneTimers(): void {
  for (const id of cutsceneTimers) {
    window.clearTimeout(id);
  }
  cutsceneTimers = [];
}

function triggerCutsceneFlash(): void {
  cutsceneFlash.classList.add('active');
  const t = window.setTimeout(() => {
    cutsceneFlash.classList.remove('active');
  }, 150);
  cutsceneTimers.push(t);
}

function renderRevealedSlotHtml(
  slot: HTMLDivElement,
  outcome: EggRollOutcome,
  isSingleHero: boolean
): void {
  slot.classList.remove('wobbling', 'cracking');
  const def = CHICKEN_DEFS[outcome.unitId];
  const spr = PIXEL_ATLAS.getChickenSprite(outcome.unitId);

  if (outcome.isNewUnit) {
    const oddsStr = formatHatchOddsPercent(getChickenHatchChancePercent(outcome.unitId));
    slot.classList.add('revealed-new');
    slot.innerHTML = `
      <span class="reveal-kicker-pill" style="color:#facc15; background:#3a290c">NEW! (${oddsStr})</span>
      <img class="reveal-unit-img" src="${spr?.portraitUrl ?? ''}" alt="" />
      <div class="reveal-unit-name">${def.name}</div>
      <div class="reveal-unit-role">${def.role} &bull; ${formatCompactCost(def.baseCost)}</div>
      <div class="reveal-mut-summary">${
        isSingleHero ? def.tiers[0].description : 'UNLOCKED!'
      }</div>
    `;
  } else {
    const rolled = outcome.rolledMutation ?? 'common';
    const rolledDef = MUTATION_DEFS[rolled];
    const activeTier = outcome.activeMutation ?? rolled;
    const activeDef = MUTATION_DEFS[activeTier];
    slot.classList.add(`revealed-${rolled}`);

    const bannerLabel = outcome.mutationUpgraded
      ? `${rolledDef.name.toUpperCase()}!`
      : `${rolledDef.name.toUpperCase()} (+${outcome.plusLevel})`;
    const detailLine = outcome.mutationUpgraded
      ? `${activeDef.summary}`
      : `${activeDef.name.toUpperCase()} • +${outcome.plusLevel * 3}% DMG`;

    slot.innerHTML = `
      <span class="reveal-kicker-pill" style="color:${rolledDef.color}; background:${rolledDef.bgTint}">${bannerLabel}</span>
      <img class="reveal-unit-img" src="${spr?.portraitUrl ?? ''}" style="border-color:${rolledDef.color}" alt="" />
      <div class="reveal-unit-name">${def.name} +${outcome.plusLevel}</div>
      <div class="reveal-unit-role">${def.role}</div>
      <div class="reveal-mut-summary" style="color:${rolledDef.color}">${detailLine}</div>
    `;
  }
}

function finalizeCutsceneState(): void {
  cutsceneFinished = true;
  const count = activeCutsceneOutcomes.length;
  const newCount = activeCutsceneOutcomes.filter((o) => o.isNewUnit).length;
  const mutCount = count - newCount;

  cutsceneTitle.textContent =
    count === 1
      ? activeCutsceneOutcomes[0].isNewUnit
        ? 'NEW CHICKEN!'
        : 'MUTATION!'
      : `${count}X HATCHED!`;
  cutsceneSubtitle.textContent =
    count === 1
      ? `EGGS LEFT: ${PROGRESSION.getEggs().toLocaleString()}`
      : `${newCount} NEW, ${mutCount} MUTATED • LEFT: ${PROGRESSION.getEggs().toLocaleString()}`;

  btnCutsceneSkip.classList.add('hidden');
  const eggsNow = PROGRESSION.getEggs();
  btnCutsceneAgain1.disabled = eggsNow < 1;
  btnCutsceneAgain4.disabled = eggsNow < 4;
  btnCutsceneAgain8.disabled = eggsNow < 8;
  cutsceneDoneActions.classList.remove('hidden');
  renderGemEggShop();
  renderMainMenu();
  refreshFullUi();
}

function skipCutsceneToRevealAll(): void {
  if (cutsceneFinished || !inCutscene) return;
  clearCutsceneTimers();
  triggerCutsceneFlash();

  const isSingle = activeCutsceneOutcomes.length === 1;
  let playedLegendary = false;
  for (let i = 0; i < activeCutsceneOutcomes.length; i++) {
    const out = activeCutsceneOutcomes[i];
    const slot = activeCutsceneSlots[i];
    if (slot && !slot.dataset.revealed) {
      slot.dataset.revealed = '1';
      renderRevealedSlotHtml(slot, out, isSingle);
    }
    if (out.isNewUnit || out.rolledMutation === 'legendary' || out.rolledMutation === 'epic') {
      playedLegendary = true;
    }
  }
  engine.audio.playEggReveal(playedLegendary ? 'legendary' : 'rare');
  finalizeCutsceneState();
}

function startGemEggPurchase(count: 1 | 4 | 8): void {
  const outcomes = PROGRESSION.buyGemEggs(count);
  if (!outcomes) {
    engine.audio.playBlockedClick();
    return;
  }
  engine.invalidateStatsCache();

  clearCutsceneTimers();
  inCutscene = true;
  cutsceneFinished = false;
  activeCutsceneOutcomes = outcomes;
  activeCutsceneSlots = [];

  cutsceneTitle.textContent = 'HATCHING...';
  cutsceneSubtitle.textContent = '';
  btnCutsceneSkip.classList.remove('hidden');
  cutsceneDoneActions.classList.add('hidden');

  cutsceneStage.innerHTML = '';
  const grid = document.createElement('div');
  grid.className =
    count === 1 ? 'cutscene-grid-single' : count === 4 ? 'cutscene-grid-4' : 'cutscene-grid-8';

  const isSingle = count === 1;
  for (let i = 0; i < count; i++) {
    const slot = document.createElement('div');
    slot.className = `hatch-slot wobbling${isSingle ? ' single-hero' : ''}`;
    slot.innerHTML = `
      <img class="hatch-egg-img" src="${PIXEL_ATLAS.gemEggStageUrls[0]}" alt="" />
      <div class="hatch-slot-status">EGG #${i + 1}</div>
    `;
    grid.appendChild(slot);
    activeCutsceneSlots.push(slot);
  }
  cutsceneStage.appendChild(grid);
  eggCutsceneModal.classList.remove('hidden');
  engine.audio.playEggWobble();

  if (isSingle) {
    const slot = activeCutsceneSlots[0];
    const outcome = outcomes[0];
    const setStage = (ms: number, fn: () => void) => {
      cutsceneTimers.push(window.setTimeout(fn, ms));
    };

    setStage(480, () => {
      const img = slot.querySelector<HTMLImageElement>('.hatch-egg-img');
      const st = slot.querySelector<HTMLElement>('.hatch-slot-status');
      if (img) img.src = PIXEL_ATLAS.gemEggStageUrls[1];
      if (st) st.textContent = 'CRACKING...';
      slot.classList.remove('wobbling');
      slot.classList.add('cracking');
      engine.audio.playEggCrack(1);
    });

    setStage(980, () => {
      const img = slot.querySelector<HTMLImageElement>('.hatch-egg-img');
      const st = slot.querySelector<HTMLElement>('.hatch-slot-status');
      if (img) img.src = PIXEL_ATLAS.gemEggStageUrls[2];
      if (st) st.textContent = 'ALMOST...';
      engine.audio.playEggCrack(2);
    });

    setStage(1440, () => {
      const img = slot.querySelector<HTMLImageElement>('.hatch-egg-img');
      const st = slot.querySelector<HTMLElement>('.hatch-slot-status');
      if (img) img.src = PIXEL_ATLAS.gemEggStageUrls[3];
      if (st) st.textContent = 'OPEN!';
      triggerCutsceneFlash();
    });

    setStage(1680, () => {
      slot.dataset.revealed = '1';
      renderRevealedSlotHtml(slot, outcome, true);
      engine.audio.playEggReveal(outcome.isNewUnit ? 'new' : (outcome.rolledMutation ?? 'common'));
      finalizeCutsceneState();
    });
  } else {
    // 4x or 8x Multi-Hatch Sequential Cascade!
    const stepDelay = count === 4 ? 390 : 280;
    for (let i = 0; i < count; i++) {
      const slot = activeCutsceneSlots[i];
      const outcome = outcomes[i];
      const baseMs = 320 + i * stepDelay;

      cutsceneTimers.push(
        window.setTimeout(() => {
          const img = slot.querySelector<HTMLImageElement>('.hatch-egg-img');
          if (img) img.src = PIXEL_ATLAS.gemEggStageUrls[1];
          slot.classList.remove('wobbling');
          slot.classList.add('cracking');
          engine.audio.playEggCrack(1);
        }, baseMs)
      );

      cutsceneTimers.push(
        window.setTimeout(() => {
          const img = slot.querySelector<HTMLImageElement>('.hatch-egg-img');
          if (img) img.src = PIXEL_ATLAS.gemEggStageUrls[2];
        }, baseMs + 110)
      );

      cutsceneTimers.push(
        window.setTimeout(() => {
          const img = slot.querySelector<HTMLImageElement>('.hatch-egg-img');
          if (img) img.src = PIXEL_ATLAS.gemEggStageUrls[3];
          if (
            outcome.isNewUnit ||
            outcome.rolledMutation === 'epic' ||
            outcome.rolledMutation === 'legendary'
          ) {
            triggerCutsceneFlash();
          }
        }, baseMs + 210)
      );

      cutsceneTimers.push(
        window.setTimeout(() => {
          slot.dataset.revealed = '1';
          renderRevealedSlotHtml(slot, outcome, false);
          engine.audio.playEggReveal(
            outcome.isNewUnit ? 'new' : (outcome.rolledMutation ?? 'common')
          );
          if (i === count - 1) {
            finalizeCutsceneState();
          }
        }, baseMs + 310)
      );
    }
  }
}

function closeCutsceneModal(): void {
  clearCutsceneTimers();
  inCutscene = false;
  eggCutsceneModal.classList.add('hidden');
  renderGemEggShop();
}

// ==================== STRICT 460:300 STAGE ASPECT RATIO FIT ====================
function syncStageAspectRatio(): void {
  if (typeof window === 'undefined') return;
  if (window.innerWidth <= 960) {
    canvasFrame.style.width = '';
    canvasFrame.style.height = '';
    return;
  }
  // Subtract stage-panel padding (4px * 2 = 8px) so canvas-frame fits cleanly with zero overflow
  const availW = Math.max(0, stagePanel.clientWidth - 8);
  const availH = Math.max(0, stagePanel.clientHeight - 8);
  if (availW <= 0 || availH <= 0) return;

  const targetRatio = PIXEL_CANVAS_W / PIXEL_CANVAS_H; // 460 / 300
  let fitW = availW;
  let fitH = Math.round(fitW / targetRatio);
  if (fitH > availH) {
    fitH = availH;
    fitW = Math.round(fitH * targetRatio);
  }
  canvasFrame.style.width = `${fitW}px`;
  canvasFrame.style.height = `${fitH}px`;
}

if (typeof ResizeObserver !== 'undefined') {
  const stageResizeObs = new ResizeObserver(() => syncStageAspectRatio());
  stageResizeObs.observe(stagePanel);
}
window.addEventListener('resize', syncStageAspectRatio);

// ==================== GAMEPLAY LAUNCH & RESUME ====================
function launchSelectedRun(): void {
  selectedTowerId = null;
  ghost.typeId = null;
  placementBanner.classList.add('hidden');
  secretCodeModal.classList.add('hidden');
  appInstallModal.classList.add('hidden');
  hasStartedRun = true;
  inMainMenu = false;
  inGemShop = false;
  mainMenuScreen.classList.add('hidden');
  gemShopScreen.classList.add('hidden');
  engine.startNewRun(pendingMapId, pendingDifficultyId);
  renderer.setMap(pendingMapId);
  if (!engine.isSandboxMode() && activeShopTab === 'summon') {
    switchShopTab('troops');
  }
  syncStageAspectRatio();
  refreshFullUi();
}

function resumeActiveRun(): void {
  if (!hasStartedRun || engine.status === 'gameover') return;
  secretCodeModal.classList.add('hidden');
  appInstallModal.classList.add('hidden');
  inMainMenu = false;
  inGemShop = false;
  mainMenuScreen.classList.add('hidden');
  gemShopScreen.classList.add('hidden');
  syncStageAspectRatio();
  refreshFullUi();
}

const ghost: GhostPlacementState = {
  typeId: null,
  mouseX: MAP_WIDTH / 2,
  mouseY: MAP_HEIGHT / 2,
  insideCanvas: false,
};

function clientToLogicalCoords(clientX: number, clientY: number): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  return {
    x: ((clientX - rect.left) / rect.width) * MAP_WIDTH,
    y: ((clientY - rect.top) / rect.height) * MAP_HEIGHT,
  };
}

function setPlacementType(typeId: ChickenTypeId | null): void {
  if (typeId && !engine.isChickenUnlocked(typeId)) {
    engine.audio.playBlockedClick();
    bannerTitle.textContent = 'LOCKED';
    bannerDesc.textContent = 'Unlock in Shop!';
    return;
  }
  ghost.typeId = typeId;
  if (typeId) {
    selectedTowerId = null;
    const def = CHICKEN_DEFS[typeId];
    const cost = engine.getTowerBaseCost(typeId);
    placementText.textContent = `PLACING ${def.name.toUpperCase()} (${formatCompactCost(cost)})`;
    placementBanner.classList.remove('hidden');
  } else {
    placementBanner.classList.add('hidden');
  }
  refreshFullUi();
}

// ==================== PIXEL SHOP RENDERING ====================
const cornIconUrl = PIXEL_ATLAS.getIconUrl('corn');
const lockIconUrl = PIXEL_ATLAS.getIconUrl('lock');

// Cached live shop button arrays & structural signatures to avoid DOM rebuilds / 60 FPS scans!
let cachedTroopBtns: HTMLButtonElement[] = [];
let cachedCornUpgBtns: HTMLButtonElement[] = [];
let lastTroopGridSig = '';
let lastAffordCorn = -1;
let lastHudCornRendered = -2;
let lastAffordTowerId: number | null = null;

interface CachedUpgradeRow {
  titleEl: HTMLElement;
  effectEl: HTMLElement;
  btnEl: HTMLButtonElement;
  lastLvl: number;
  lastCost: number;
}
let cachedClickerRows: CachedUpgradeRow[] = [];
let cachedTdRows: CachedUpgradeRow[] = [];

function renderTroopCards(): void {
  const visibleIds = PROGRESSION.getVisibleChickenIds();
  setText(lblTabTroops, `TROOPS ${PROGRESSION.getUnlockedCount()}/${visibleIds.length}`);

  // Build structural signature so we ONLY rebuild troopGrid DOM when unlocks/mutations/difficulty change!
  let sig = `${engine.difficultyId}|`;
  for (let i = 0; i < visibleIds.length; i++) {
    const id = visibleIds[i];
    const unl = engine.isChickenUnlocked(id);
    if (!unl && (id === 'complete_cluck' || id === 'synth_chicken')) continue;
    sig += `${id}:${unl ? 1 : 0}:${PROGRESSION.getMutation(id) ?? ''}:${PROGRESSION.getPlusLevel(id)};`;
  }

  if (sig === lastTroopGridSig && cachedTroopBtns.length > 0) {
    const cornNow = engine.corn;
    const selType = ghost.typeId;
    for (let i = 0; i < cachedTroopBtns.length; i++) {
      const btn = cachedTroopBtns[i];
      if (btn.dataset.unlocked !== '1') continue;
      const tid = btn.dataset.troopId as ChickenTypeId | undefined;
      const cost = Number(btn.dataset.cost ?? '0');
      btn.classList.toggle('selected', tid === selType);
      btn.classList.toggle('unaffordable', cornNow < cost);
    }
    lastAffordCorn = cornNow;
    return;
  }

  lastTroopGridSig = sig;
  troopGrid.innerHTML = '';
  cachedTroopBtns = [];
  lastAffordCorn = -1;
  const frag = document.createDocumentFragment();

  for (const id of visibleIds) {
    const def = CHICKEN_DEFS[id];
    const unlocked = engine.isChickenUnlocked(id);
    if (!unlocked && (id === 'complete_cluck' || id === 'synth_chicken')) continue;
    const cost = engine.getTowerBaseCost(id);
    const canAfford = unlocked && engine.corn >= cost;
    const isSelected = ghost.typeId === id;
    const spr = PIXEL_ATLAS.getChickenSprite(id);
    const mut = PROGRESSION.getMutation(id);
    const plusLv = PROGRESSION.getPlusLevel(id);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.troopId = id;
    btn.dataset.cost = String(cost);
    btn.dataset.unlocked = unlocked ? '1' : '0';

    if (!unlocked) {
      btn.className = 'troop-btn locked-troop';
      btn.title = 'Locked — Unlock in Shop!';
      btn.innerHTML = `
        <img class="troop-portrait" src="${spr?.lockedPortraitUrl ?? ''}" alt="" />
        <div class="troop-meta">
          <div class="troop-top">
            <span class="troop-cost" style="color:#f472b6"><img class="px-icon px-icon-sm" src="${lockIconUrl}" alt="" />EGG</span>
          </div>
          <span class="troop-name">??? (${formatCompactCost(def.baseCost)})</span>
          <span class="troop-role">Shop</span>
        </div>
      `;
      btn.addEventListener('click', () => setPlacementType(id));
    } else {
      const mutDef = mut ? MUTATION_DEFS[mut] : null;
      btn.className = `troop-btn${isSelected ? ' selected' : ''}${!canAfford ? ' unaffordable' : ''}`;
      btn.title = `${def.name}${plusLv > 0 ? ` +${plusLv}` : ''} (${def.role})${
        mutDef ? ` [${mutDef.name.toUpperCase()}: ${mutDef.summary}]` : ''
      } — ${cost.toLocaleString()} Corn`;

      const shortMutLabel = mut
        ? `${mut.slice(0, 3).toUpperCase()}${plusLv > 0 ? `+${plusLv}` : ''}`
        : '';

      btn.innerHTML = `
        <img class="troop-portrait" src="${spr?.portraitUrl ?? ''}" alt="" style="${
        mutDef ? `border-color:${mutDef.color}` : ''
      }" />
        ${
          mutDef
            ? `<span class="troop-mut-tag" style="color:${mutDef.color}; background:${mutDef.bgTint}">${shortMutLabel}</span>`
            : ''
        }
        <div class="troop-meta">
          <div class="troop-top">
            <span class="troop-cost"><img class="px-icon px-icon-sm" src="${cornIconUrl}" alt="" />${formatCompactCost(cost)}</span>
          </div>
          <span class="troop-name">${def.name}</span>
          <span class="troop-role" style="${def.isSupport ? 'color:#67e8f9; font-weight:700' : ''}">${def.role}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        if (ghost.typeId === id) {
          setPlacementType(null);
        } else {
          setPlacementType(id);
        }
      });
    }
    cachedTroopBtns.push(btn);
    frag.appendChild(btn);
  }
  troopGrid.appendChild(frag);
}

function renderUpgradeLists(): void {
  lastAffordCorn = -1;

  // Build DOM rows ONCE on first render; update text/costs in-place on subsequent calls!
  if (cachedClickerRows.length !== CLICKER_UPGRADES.length || cachedTdRows.length !== TD_UPGRADES.length) {
    cachedCornUpgBtns = [];
    cachedClickerRows = [];
    cachedTdRows = [];

    clickerUpgList.innerHTML = '';
    const clickerFrag = document.createDocumentFragment();
    for (const def of CLICKER_UPGRADES) {
      const iconUrl = PIXEL_ATLAS.getIconUrl(def.iconId);
      const row = document.createElement('div');
      row.className = 'upg-row';
      row.innerHTML = `
        <div class="upg-icon-box">
          <img class="px-icon px-icon-md" src="${iconUrl}" alt="" />
        </div>
        <div class="upg-info">
          <div class="upg-title"></div>
          <div class="upg-effect"></div>
          <div class="upg-desc">${def.description}</div>
        </div>
        <button type="button" class="upg-buy-btn"></button>
      `;
      const titleEl = row.querySelector<HTMLElement>('.upg-title')!;
      const effectEl = row.querySelector<HTMLElement>('.upg-effect')!;
      const btn = row.querySelector('button')!;
      btn.addEventListener('click', () => {
        engine.buyClickerUpgrade(def.id);
      });
      cachedCornUpgBtns.push(btn);
      cachedClickerRows.push({ titleEl, effectEl, btnEl: btn, lastLvl: -1, lastCost: -1 });
      clickerFrag.appendChild(row);
    }
    clickerUpgList.appendChild(clickerFrag);

    tdUpgList.innerHTML = '';
    const tdFrag = document.createDocumentFragment();
    for (const def of TD_UPGRADES) {
      const iconUrl = PIXEL_ATLAS.getIconUrl(def.iconId);
      const row = document.createElement('div');
      row.className = 'upg-row';
      row.innerHTML = `
        <div class="upg-icon-box">
          <img class="px-icon px-icon-md" src="${iconUrl}" alt="" />
        </div>
        <div class="upg-info">
          <div class="upg-title"></div>
          <div class="upg-effect"></div>
          <div class="upg-desc">${def.description}</div>
        </div>
        <button type="button" class="upg-buy-btn"></button>
      `;
      const titleEl = row.querySelector<HTMLElement>('.upg-title')!;
      const effectEl = row.querySelector<HTMLElement>('.upg-effect')!;
      const btn = row.querySelector('button')!;
      btn.addEventListener('click', () => {
        engine.buyTdUpgrade(def.id);
      });
      cachedCornUpgBtns.push(btn);
      cachedTdRows.push({ titleEl, effectEl, btnEl: btn, lastLvl: -1, lastCost: -1 });
      tdFrag.appendChild(row);
    }
    tdUpgList.appendChild(tdFrag);
  }

  for (let i = 0; i < CLICKER_UPGRADES.length; i++) {
    const def = CLICKER_UPGRADES[i];
    const cache = cachedClickerRows[i];
    const lvl = engine.clickerLevels[def.id];
    const maxed = lvl >= def.maxLevel;
    const cost = maxed ? 0 : engine.getScaledUpgradeCost(def, lvl);
    if (lvl !== cache.lastLvl || cost !== cache.lastCost) {
      cache.lastLvl = lvl;
      cache.lastCost = cost;
      cache.titleEl.textContent = `${def.name} (LV ${lvl}/${def.maxLevel})`;
      cache.effectEl.textContent = `${def.getEffectLabel(lvl)}${
        maxed ? ' [MAX]' : ` -> ${def.getEffectLabel(lvl + 1)}`
      }`;
      cache.btnEl.dataset.cost = String(cost);
      cache.btnEl.dataset.maxed = maxed ? '1' : '0';
      cache.btnEl.innerHTML = maxed
        ? 'MAX'
        : `<img class="px-icon px-icon-sm" src="${cornIconUrl}" alt="" />${formatCompactCost(cost)}`;
    }
    cache.btnEl.disabled = maxed || engine.corn < cost;
  }

  for (let i = 0; i < TD_UPGRADES.length; i++) {
    const def = TD_UPGRADES[i];
    const cache = cachedTdRows[i];
    const lvl = engine.tdLevels[def.id];
    const maxed = lvl >= def.maxLevel;
    const cost = maxed ? 0 : engine.getScaledUpgradeCost(def, lvl);
    if (lvl !== cache.lastLvl || cost !== cache.lastCost) {
      cache.lastLvl = lvl;
      cache.lastCost = cost;
      cache.titleEl.textContent = `${def.name} (LV ${lvl}/${def.maxLevel})`;
      cache.effectEl.textContent = `${def.getEffectLabel(lvl)}${
        maxed ? ' [MAX]' : ` -> ${def.getEffectLabel(lvl + 1)}`
      }`;
      cache.btnEl.dataset.cost = String(cost);
      cache.btnEl.dataset.maxed = maxed ? '1' : '0';
      cache.btnEl.innerHTML = maxed
        ? 'MAX'
        : `<img class="px-icon px-icon-sm" src="${cornIconUrl}" alt="" />${formatCompactCost(cost)}`;
    }
    cache.btnEl.disabled = maxed || engine.corn < cost;
  }
}

function formatInspectorStats(towerId: number): string {
  const tower = engine.getTowerById(towerId);
  if (!tower) return '';
  const def = CHICKEN_DEFS[tower.typeId];
  const eff = engine.getEffectiveChickenStats(tower);

  const dmgText =
    eff.effectiveDamage >= 10000
      ? formatCompactCost(Math.round(eff.effectiveDamage))
      : Number.isInteger(eff.effectiveDamage)
      ? eff.effectiveDamage.toLocaleString()
      : eff.effectiveDamage.toFixed(1);

  if (def.isSupport) {
    const buffedCount = engine.getTowersBuffedBy(tower).length;
    if (eff.effectiveDamage <= 0) {
      return `SUPPORT AURA | RNG ${eff.effectiveRange} | BUFFING ${buffedCount} ${
        buffedCount === 1 ? 'UNIT' : 'UNITS'
      }`;
    }
    return `DMG ${dmgText} | ${eff.effectiveFireRate.toFixed(1)}/S | RNG ${eff.effectiveRange} | BUFFING ${buffedCount}`;
  }

  const dealtText = formatCompactCost(Math.round(tower.totalPopDamage));
  const buffTag = eff.supportBuffCount > 0 ? ` | BUFF x${eff.supportBuffCount}` : '';
  const camoTag = eff.effectiveCamo ? ' | CAMO' : '';
  const kbTag = eff.effectiveKnockback > 0 ? ' | KB' : '';
  const critTag =
    eff.effectiveCritChance > 0 ? ` | ${Math.round(eff.effectiveCritChance * 100)}% CRIT` : '';
  return `DMG ${dmgText} | ${eff.effectiveFireRate.toFixed(1)}/S | RNG ${eff.effectiveRange} | DEALT ${dealtText}${buffTag}${camoTag}${kbTag}${critTag}`;
}

function renderInspector(): void {
  const tower =
    selectedTowerId !== null
      ? engine.getTowerById(selectedTowerId) ?? null
      : null;

  if (!tower) {
    inspectorCard.classList.add('hidden');
    return;
  }

  const def = CHICKEN_DEFS[tower.typeId];
  const eff = engine.getEffectiveChickenStats(tower);
  const tierNum = tower.tier + 1;
  const spr = PIXEL_ATLAS.getChickenSprite(tower.typeId);

  inspPortrait.src = spr?.portraitUrl ?? '';
  const fullTitle = `${def.name}${eff.plusLevel > 0 ? ` +${eff.plusLevel}` : ''}`;
  setText(inspName, fullTitle);
  inspName.title = fullTitle;
  setText(inspTierBadge, tower.tier === MAX_CHICKEN_TIER_INDEX ? 'T7 MAX' : `T${tierNum}/7`);

  if (eff.mutationTier) {
    setText(inspMutBadge, `${MUTATION_DEFS[eff.mutationTier].name.toUpperCase()}`);
    inspMutBadge.className = `mut-badge ${eff.mutationTier}`;
  } else {
    inspMutBadge.className = 'mut-badge hidden';
  }

  const statsLine = formatInspectorStats(tower.id);
  setText(inspStats, statsLine);
  inspStats.title = statsLine;
  setText(btnInspTarget, `AIM: ${tower.targetMode.toUpperCase()}`);
  btnInspTarget.classList.toggle('hidden', eff.effectiveDamage <= 0);

  if (tower.typeId === 'complete_cluck') {
    const curMut = eff.mutationTier;
    const nextMut = PROGRESSION.getNextCompleteCluckMutation() ?? 'aether';
    const nextName = MUTATION_DEFS[nextMut].name.toUpperCase();
    setText(btnInspCompleteMut, nextName);
    btnInspCompleteMut.classList.toggle('is-aether', curMut === 'aether');
    btnInspCompleteMut.classList.toggle('is-doomsday', curMut === 'doomsday');
    btnInspCompleteMut.title = `Swap to ${MUTATION_DEFS[nextMut].name} (${MUTATION_DEFS[nextMut].summary})`;
    btnInspCompleteMut.classList.remove('hidden');
  } else {
    btnInspCompleteMut.classList.add('hidden');
  }

  if (tower.tier < MAX_CHICKEN_TIER_INDEX) {
    const nextTierIdx = (tower.tier + 1) as ChickenUpgradeTierIndex;
    const nextTier = def.tiers[nextTierIdx];
    const upgCost = engine.getTowerUpgradeCost(tower.typeId, nextTierIdx);
    const nextText = `NEXT: ${nextTier.description}`;
    setText(inspNextDesc, nextText);
    inspNextDesc.title = nextText;
    setText(btnInspUpgrade, `T${tierNum + 1} (${formatCompactCost(upgCost)})`);
    btnInspUpgrade.title = `Tier ${tierNum + 1} (${upgCost.toLocaleString()} Corn)`;
    btnInspUpgrade.disabled = engine.corn < upgCost;
  } else {
    const maxText =
      tower.typeId === 'malevolent_chicken'
        ? 'Drops a Shrine every 10s!'
        : tower.typeId === 'limitless_chicken'
        ? 'Fires Hollow Purple every 10s!'
        : tower.typeId === 'complete_cluck'
        ? 'Fires Deathray every 8s!'
        : 'Max Tier!';
    setText(inspNextDesc, maxText);
    inspNextDesc.title = maxText;
    setText(btnInspUpgrade, 'MAX');
    btnInspUpgrade.title = maxText;
    btnInspUpgrade.disabled = true;
  }

  const refund = Math.round(tower.totalSpent * 0.7);
  setText(btnInspSell, `SELL +${formatCompactCost(refund)}`);
  btnInspSell.title = `Sell for +${refund.toLocaleString()} Corn`;
  inspectorCard.classList.remove('hidden');
}

function populateDefeatEndscreen(): void {
  const rep = engine.lastDefeatSummary;
  const mapName = MAP_DEFS[engine.mapId].name;
  const diffBadge = engine.getDifficulty().badge;
  defeatStageTag.textContent = `${mapName.toUpperCase()} • ${diffBadge}`;

  if (!rep) {
    gameoverSummary.textContent = `Lost on Wave ${engine.waveNumber}.`;
    return;
  }

  const killerName = rep.killerEnemyId ? ENEMY_DEFS[rep.killerEnemyId].name : 'Fox';
  gameoverSummary.textContent = `${killerName} reached the Nest on Wave ${rep.waveReached}.`;

  if (rep.bossName && rep.bossHpPercentRemaining !== null) {
    defeatBossLabel.textContent = `BOSS HP: ${rep.bossName.toUpperCase()}`;
    defeatBossPct.textContent = `${rep.bossHpPercentRemaining}%`;
    defeatBossFill.style.width = `${rep.bossHpPercentRemaining}%`;
  } else {
    defeatBossLabel.textContent = `WAVE ${rep.waveReached}`;
    defeatBossPct.textContent = `${rep.waveProgressPercent}%`;
    defeatBossFill.style.width = `${rep.waveProgressPercent}%`;
  }

  if (engine.isSandboxMode()) {
    defeatEggsEarned.textContent = '0 EGGS (SANDBOX)';
  } else {
    defeatEggsEarned.textContent = `+${rep.eggsEarnedThisRun.toLocaleString()} ${
      rep.eggsEarnedThisRun === 1 ? 'EGG' : 'EGGS'
    }`;
  }
  defeatEggsBank.textContent = `OWNED: ${rep.totalSavedEggs.toLocaleString()}`;
  defeatRemainderText.textContent = `${rep.newBugRemainder.toLocaleString()} / ${BUGS_PER_EGG.toLocaleString()}`;
  defeatRemainderFill.style.width = `${Math.min(
    100,
    Math.round((rep.newBugRemainder / BUGS_PER_EGG) * 100)
  )}%`;

  defeatStatWave.textContent = rep.freeplay ? `WAVE ${rep.waveReached} (FREE)` : `WAVE ${rep.waveReached} / ${CAMPAIGN_WAVES}`;
  defeatStatBugs.textContent = rep.totalBugsKilledThisRun.toLocaleString();
  defeatStatCorn.textContent = engine.isSandboxMode() ? 'INF' : formatCompactCost(rep.totalCornHarvested);

  if (rep.mvpUnitId) {
    const mvpDef = CHICKEN_DEFS[rep.mvpUnitId];
    const mvpSpr = PIXEL_ATLAS.getChickenSprite(rep.mvpUnitId);
    defeatMvpImg.src = mvpSpr?.portraitUrl ?? '';
    defeatMvpImg.classList.remove('hidden');
    defeatStatMvp.textContent = `${mvpDef.name} (${formatCompactCost(rep.mvpDamage)})`;
  } else {
    defeatMvpImg.classList.add('hidden');
    defeatStatMvp.textContent = 'NONE';
  }

  lblDefeatShopBtn.textContent =
    rep.totalSavedEggs > 0 ? `SHOP (${rep.totalSavedEggs})` : 'SHOP';
}

let activeShopTab: 'troops' | 'summon' | 'clicker' | 'td' = 'troops';
let sandboxSpawnQty = 1;
let lastSandboxRenderedWave = -1;

function buildSandboxEnemyButton(eId: EnemyTypeId): HTMLButtonElement {
  const def = ENEMY_DEFS[eId];
  const spr = PIXEL_ATLAS.getEnemySprite(eId);
  const hp = engine.getEnemyScaledHp(eId);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `sandbox-enemy-btn${def.isFoxBoss ? ' fox-boss-card' : ''}`;
  btn.dataset.enemyId = eId;
  btn.title = `Summon ${def.name} (HP: ${hp.toLocaleString()} at Wave ${engine.waveNumber}, Speed: ${def.speed})`;

  const tags: string[] = [];
  if (def.isFoxBoss) tags.push('<span class="sbx-trait-tag" style="color:#facc15">FOX</span>');
  if (def.isCamo) tags.push('<span class="sbx-trait-tag" style="color:#c084fc">CAMO</span>');
  if (def.isArmored) tags.push('<span class="sbx-trait-tag" style="color:#94a3b8">ARMOR</span>');

  btn.innerHTML = `
    <img class="sbx-enemy-portrait" src="${spr?.portraitUrl ?? ''}" alt="" />
    <div class="sbx-enemy-meta">
      <div class="sbx-enemy-name">${def.name}</div>
      <div class="sbx-enemy-sub">
        <span class="sbx-hp-lbl" style="color:#67e8f9">HP ${formatCompactCost(hp)}</span>
        ${tags.join('')}
      </div>
    </div>
  `;
  btn.addEventListener('click', () => {
    engine.summonSandboxEnemy(eId, sandboxSpawnQty);
  });
  return btn;
}

function renderSandboxSummoner(): void {
  if (!engine.isSandboxMode()) return;
  setText(sandboxWaveLbl, `WAVE ${engine.waveNumber}`);
  const activeCount = engine.enemies.length;
  setText(
    btnSbxClear,
    activeCount > 0 ? `CLEAR (${activeCount})` : 'CLEAR'
  );

  if (sandboxBugGrid.childElementCount === 0) {
    const bugFrag = document.createDocumentFragment();
    for (const id of BUG_ENEMY_IDS) {
      bugFrag.appendChild(buildSandboxEnemyButton(id));
    }
    sandboxBugGrid.appendChild(bugFrag);

    const foxFrag = document.createDocumentFragment();
    for (const id of FOX_BOSS_IDS) {
      foxFrag.appendChild(buildSandboxEnemyButton(id));
    }
    sandboxFoxGrid.appendChild(foxFrag);
    lastSandboxRenderedWave = engine.waveNumber;
    return;
  }

  if (lastSandboxRenderedWave !== engine.waveNumber) {
    lastSandboxRenderedWave = engine.waveNumber;
    const allBtns = document.querySelectorAll<HTMLButtonElement>('#tab-summon .sandbox-enemy-btn');
    for (const btn of allBtns) {
      const eId = btn.dataset.enemyId as EnemyTypeId | undefined;
      if (!eId || !(eId in ENEMY_DEFS)) continue;
      const hp = engine.getEnemyScaledHp(eId);
      const hpSpan = btn.querySelector<HTMLElement>('.sbx-hp-lbl');
      if (hpSpan) hpSpan.textContent = `HP ${formatCompactCost(hp)}`;
      btn.title = `${ENEMY_DEFS[eId].name} • HP ${hp.toLocaleString()}`;
    }
  }
}

let lastBattleEggsKey = '';

function updateHudBattleEggsLive(): void {
  const saved = PROGRESSION.getEggs();
  const isSbx = engine.isSandboxMode();
  if (isSbx) {
    const key = `sbx|${saved}`;
    if (key === lastBattleEggsKey) return;
    lastBattleEggsKey = key;
    setText(lblHudBattleEggs, 'EGGS');
    setText(hudBattleEggs, `${saved.toLocaleString()} (OFF)`);
    hudSavedEggPill.title = 'Sandbox: 0 Gem Eggs.';
    return;
  }
  const unbanked = Math.max(0, engine.totalBugsPopped - engine.bugsBankedThisRun);
  const liveRemainder = (PROGRESSION.getBugKillRemainder() + unbanked) % BUGS_PER_EGG;
  const earnedRun = engine.status !== 'gameover' ? engine.eggsEarnedThisRun : 0;
  const key = `${saved}|${liveRemainder}|${earnedRun}`;
  if (key === lastBattleEggsKey) return;
  lastBattleEggsKey = key;
  setText(lblHudBattleEggs, `EGGS (${liveRemainder}/1K)`);
  setText(
    hudBattleEggs,
    earnedRun > 0 ? `${saved.toLocaleString()} (+${earnedRun.toLocaleString()})` : saved.toLocaleString()
  );
  hudSavedEggPill.title = `${liveRemainder.toLocaleString()} / 1,000 kills`;
}

function refreshFullUi(): void {
  const isSandbox = engine.isSandboxMode();
  const mapName = MAP_DEFS[engine.mapId].name.toUpperCase();
  const diffBadge = engine.getDifficulty().badge;
  setText(brandSubText, `${mapName} • ${diffBadge}`);

  setText(hudCorn, isSandbox ? 'INF' : engine.corn.toLocaleString());
  setText(hudEggs, isSandbox ? 'INF' : `${engine.eggs} / ${engine.maxEggs}`);
  setText(
    hudWave,
    isSandbox
      ? `W${engine.waveNumber}`
      : engine.freeplayUnlocked
      ? `${engine.waveNumber} (FREE)`
      : `${Math.min(engine.waveNumber, CAMPAIGN_WAVES)} / ${CAMPAIGN_WAVES}`
  );
  setText(hudPops, engine.totalBugsPopped.toLocaleString());
  updateHudBattleEggsLive();
  if (engine.isSandboxMode() && activeShopTab === 'summon') {
    const activeCount = engine.enemies.length;
    setText(
      btnSbxClear,
      activeCount > 0 ? `CLEAR (${activeCount})` : 'CLEAR'
    );
  }

  shopTabsBar.classList.toggle('has-sandbox', isSandbox);
  btnTabSummon.classList.toggle('hidden', !isSandbox);
  btnOpenSummonQuick.classList.toggle('hidden', !isSandbox);
  setText(lblClickerTitle, isSandbox ? 'SANDBOX' : 'CLICKER');
  if (!isSandbox && activeShopTab === 'summon') {
    switchShopTab('troops');
  }

  const waveDef = getWaveDefinition(engine.waveNumber, engine.difficultyId);
  if (isSandbox && !engine.waveActive) {
    setText(bannerTitle, `SANDBOX (WAVE ${engine.waveNumber})`);
    setText(bannerDesc, 'Infinite Corn! Use SUMMON to test.');
  } else {
    setText(bannerTitle, `WAVE ${waveDef.waveNumber}: ${waveDef.title.toUpperCase()}`);
    setText(bannerDesc, waveDef.callout);
  }

  const baseClick = getBaseCornPerClick(engine.clickerLevels.beakPower);
  const waveMult = getCornucopiaWaveMult(engine.clickerLevels.cornucopia, engine.waveNumber);
  const effectiveBasePeck = Math.max(1, Math.round(baseClick * waveMult));
  const autoRate = getFarmhandAutoRate(engine.clickerLevels.farmhandChicks);
  setText(
    clickMainLabel,
    isSandbox
      ? `INF • +${effectiveBasePeck.toLocaleString()}/CLICK`
      : autoRate > 0
      ? `+${effectiveBasePeck.toLocaleString()} • AUTO ${autoRate.toFixed(1)}/S`
      : `+${effectiveBasePeck.toLocaleString()} / CLICK`
  );

  if (engine.waveActive) {
    clickerCard.classList.remove('locked');
    setText(clickStatusNote, isSandbox ? 'SANDBOX ACTIVE' : 'CLICK FOR CORN!');
    const rem = engine.getPendingWaveEnemyTotal();
    setText(btnStartWave, `WAVE ${waveDef.waveNumber} (${rem} LEFT)`);
    btnStartWave.classList.add('wave-running');
    btnStartWave.disabled = true;
  } else if (isSandbox) {
    clickerCard.classList.remove('locked');
    setText(clickStatusNote, 'SANDBOX READY');
    setText(btnStartWave, `RUN WAVE ${waveDef.waveNumber}`);
    btnStartWave.classList.remove('wave-running');
    btnStartWave.disabled = false;
  } else {
    clickerCard.classList.add('locked');
    setText(clickStatusNote, 'START WAVE TO CLICK');
    setText(btnStartWave, `START WAVE ${waveDef.waveNumber}`);
    btnStartWave.classList.remove('wave-running');
    btnStartWave.disabled = false;
  }

  renderTroopCards();
  renderSandboxSummoner();
  renderUpgradeLists();
  renderInspector();
  updateLiveClickerMeters();

  if (!inMainMenu && engine.status === 'victory_prompt') {
    const earned = engine.lastVictoryEggsEarned;
    victorySummary.textContent = `Cleared ${MAP_DEFS[engine.mapId].name} (${engine.getDifficulty().badge})!`;
    victoryEggsEarned.textContent = `+${earned.toLocaleString()} ${
      earned === 1 ? 'EGG' : 'EGGS'
    }`;
    victoryEggsTotal.textContent = `OWNED: ${PROGRESSION.getEggs().toLocaleString()}`;
    victoryModal.classList.remove('hidden');
  } else {
    victoryModal.classList.add('hidden');
  }

  if (!inMainMenu && engine.status === 'gameover') {
    populateDefeatEndscreen();
    gameoverModal.classList.remove('hidden');
  } else {
    gameoverModal.classList.add('hidden');
  }

  // Only flush synchronous localStorage immediately when between waves / on victory / on defeat!
  if (!engine.waveActive || engine.status !== 'playing') {
    persistFullGameState();
  }
}

engine.onUiChange = refreshFullUi;
engine.onCornChange = syncLiveShopAffordability;
engine.onHudStatsChange = () => {
  setText(hudEggs, engine.isSandboxMode() ? 'INF' : `${engine.eggs} / ${engine.maxEggs}`);
};

function syncLiveShopAffordability(): void {
  const cornNow = engine.corn;
  const hudVal = engine.isSandboxMode() ? -1 : cornNow;
  if (hudVal !== lastHudCornRendered) {
    lastHudCornRendered = hudVal;
    setText(hudCorn, hudVal === -1 ? 'INF' : cornNow.toLocaleString());
  }

  if (cornNow !== lastAffordCorn) {
    lastAffordCorn = cornNow;
    for (let i = 0; i < cachedTroopBtns.length; i++) {
      const btn = cachedTroopBtns[i];
      if (btn.dataset.unlocked !== '1') continue;
      const cost = Number(btn.dataset.cost ?? '0');
      btn.classList.toggle('unaffordable', cornNow < cost);
    }
    for (let i = 0; i < cachedCornUpgBtns.length; i++) {
      const btn = cachedCornUpgBtns[i];
      if (btn.dataset.maxed === '1') {
        btn.disabled = true;
      } else {
        const cost = Number(btn.dataset.cost ?? '0');
        btn.disabled = cornNow < cost;
      }
    }
    if (selectedTowerId !== null) {
      lastAffordTowerId = selectedTowerId;
      const tower = engine.getTowerById(selectedTowerId);
      if (tower && tower.tier < MAX_CHICKEN_TIER_INDEX) {
        const nextTierIdx = (tower.tier + 1) as ChickenUpgradeTierIndex;
        const upgCost = engine.getTowerUpgradeCost(tower.typeId, nextTierIdx);
        btnInspUpgrade.disabled = cornNow < upgCost;
      }
    }
  } else if (selectedTowerId !== null && selectedTowerId !== lastAffordTowerId) {
    lastAffordTowerId = selectedTowerId;
    const tower = engine.getTowerById(selectedTowerId);
    if (tower && tower.tier < MAX_CHICKEN_TIER_INDEX) {
      const nextTierIdx = (tower.tier + 1) as ChickenUpgradeTierIndex;
      const upgCost = engine.getTowerUpgradeCost(tower.typeId, nextTierIdx);
      btnInspUpgrade.disabled = cornNow < upgCost;
    }
  }
}

// ==================== REAL-TIME PIXEL METERS & CLUCK CANNON HUD ====================
let lastInspLiveSyncMs = 0;
let lastCannonTitleId = '';
let lastMeterCpsWidth = '';
let lastMeterFrenzyWidth = '';
let lastCannonBarWidth = '';
let lastCannonBarBg = '';
let lastLivePopsRendered = -1;
let lastCpsCappedState: boolean | null = null;
let lastCannonReadyClass: boolean | null = null;
let lastCannonBuffClass: boolean | null = null;
let lastWaveBtnRem = -1;
let lastWaveBtnNum = -1;

function updateLiveClickerMeters(): void {
  const cps = engine.getCurrentCps();
  const isAtCap = cps >= MAX_CPS_CAP || engine.capHitFlash > 0.15;
  setText(cpsBadge, isAtCap ? `MAX ${MAX_CPS_CAP} CPS` : `${cps} / ${MAX_CPS_CAP} CPS`);
  if (isAtCap !== lastCpsCappedState) {
    lastCpsCappedState = isAtCap;
    cpsBadge.classList.toggle('capped', isAtCap);
  }

  setText(meterCpsText, `${cps} / ${MAX_CPS_CAP}`);
  const cpsW = `${Math.min(100, Math.round((cps / MAX_CPS_CAP) * 100))}%`;
  if (cpsW !== lastMeterCpsWidth) {
    lastMeterCpsWidth = cpsW;
    meterCpsFill.style.width = cpsW;
  }

  const fMult = engine.getCurrentFrenzyMultiplier();
  setText(
    frenzyLabel,
    engine.cannonCornBoostTimer > 0
      ? `FRENZY ${fMult.toFixed(1)}X • 2X!`
      : `FRENZY ${fMult.toFixed(1)}X`
  );
  const frenzyW = `${Math.round(engine.frenzyMeter * 100)}%`;
  if (frenzyW !== lastMeterFrenzyWidth) {
    lastMeterFrenzyWidth = frenzyW;
    meterFrenzyFill.style.width = frenzyW;
  }

  if (engine.clickerLevels.harvestBasket > 0) {
    const step = engine.waveClickCounter % 12;
    setText(basketLabel, `COB ${step}/12`);
  } else {
    setText(basketLabel, 'COB: OFF');
  }

  // Cluck Cannon live gauge + equipped loadout icon & active buff timer!
  const eqCannon = engine.getEquippedCannonDef();
  if (lastCannonTitleId !== eqCannon.id) {
    lastCannonTitleId = eqCannon.id;
    iconCluckCannon.src = PIXEL_ATLAS.getIconUrl(eqCannon.iconId);
    btnCluckCannon.title = `${eqCannon.name} (${eqCannon.chargeSec}s) — ${eqCannon.description}`;
  }

  const cannonPct = Math.min(100, Math.floor(engine.cannonCharge * 100));
  const cannonReady = engine.cannonCharge >= 1 && (engine.waveActive || engine.enemies.length > 0);
  const buffActive =
    engine.cannonTimeStopVisualTimer > 0 ||
    engine.cannonDamageBoostTimer > 0 ||
    engine.cannonCornBoostTimer > 0;

  const nextBarW = `${cannonPct}%`;
  if (nextBarW !== lastCannonBarWidth) {
    lastCannonBarWidth = nextBarW;
    cannonBarFill.style.width = nextBarW;
  }
  const nextBarBg = cannonReady ? '#facc15' : eqCannon.accentColor;
  if (nextBarBg !== lastCannonBarBg) {
    lastCannonBarBg = nextBarBg;
    cannonBarFill.style.background = nextBarBg;
  }
  if (cannonReady !== lastCannonReadyClass) {
    lastCannonReadyClass = cannonReady;
    btnCluckCannon.classList.toggle('ready', cannonReady);
  }
  const nextBuffClass = !cannonReady && buffActive;
  if (nextBuffClass !== lastCannonBuffClass) {
    lastCannonBuffClass = nextBuffClass;
    btnCluckCannon.classList.toggle('buff-active', nextBuffClass);
  }

  if (cannonReady) {
    setText(lblCannonState, `FIRE! [TAB]`);
  } else if (engine.cannonTimeStopVisualTimer > 0) {
    setText(lblCannonState, `FREEZE ${engine.cannonTimeStopVisualTimer.toFixed(1)}S`);
  } else if (engine.cannonDamageBoostTimer > 0) {
    setText(lblCannonState, `2X DMG ${engine.cannonDamageBoostTimer.toFixed(1)}S`);
  } else if (engine.cannonCornBoostTimer > 0) {
    setText(lblCannonState, `2X CORN ${engine.cannonCornBoostTimer.toFixed(1)}S`);
  } else if (engine.cannonCharge >= 1) {
    setText(lblCannonState, `READY`);
  } else {
    setText(lblCannonState, `${eqCannon.shortLabel} ${cannonPct}%`);
  }

  if (engine.totalBugsPopped !== lastLivePopsRendered) {
    lastLivePopsRendered = engine.totalBugsPopped;
    setText(hudPops, engine.totalBugsPopped.toLocaleString());
  }
  updateHudBattleEggsLive();
  if (engine.isSandboxMode() && activeShopTab === 'summon') {
    const activeCount = engine.enemies.length;
    setText(
      btnSbxClear,
      activeCount > 0 ? `CLEAR (${activeCount})` : 'CLEAR'
    );
  }

  if (engine.waveActive) {
    syncLiveShopAffordability();
    const rem = engine.getPendingWaveEnemyTotal();
    if (rem !== lastWaveBtnRem || engine.waveNumber !== lastWaveBtnNum) {
      lastWaveBtnRem = rem;
      lastWaveBtnNum = engine.waveNumber;
      setText(btnStartWave, `WAVE ${engine.waveNumber} (${rem} LEFT)`);
    }
    if (selectedTowerId !== null) {
      const now = performance.now();
      if (now - lastInspLiveSyncMs >= 160) {
        lastInspLiveSyncMs = now;
        setText(inspStats, formatInspectorStats(selectedTowerId));
      }
    }
  } else {
    lastWaveBtnRem = -1;
  }
}

function triggerPixelHenPeckFrame(): void {
  henSceneImg.src = PIXEL_ATLAS.henhousePeckUrl;
  if (peckAnimTimeout !== null) {
    window.clearTimeout(peckAnimTimeout);
  }
  peckAnimTimeout = window.setTimeout(() => {
    henSceneImg.src = PIXEL_ATLAS.henhouseIdleUrl;
    peckAnimTimeout = null;
  }, 95);
}

const clickFloatPool: HTMLSpanElement[] = [];
let clickFloatPoolCursor = 0;
const MAX_CLICK_FLOATS = 10;

function spawnClickFloat(text: string, color: string, clientX?: number, clientY?: number): void {
  let relX: number;
  let relY: number;
  if (clientX !== undefined && clientY !== undefined && clientX > 0 && clientY > 0) {
    const rect = btnHenClick.getBoundingClientRect();
    relX = clientX - rect.left + (Math.random() - 0.5) * 20;
    relY = clientY - rect.top - 8;
  } else {
    const w = btnHenClick.clientWidth || 180;
    const h = btnHenClick.clientHeight || 64;
    relX = w / 2 + (Math.random() - 0.5) * 50;
    relY = h / 2;
  }

  let el: HTMLSpanElement;
  if (clickFloatPool.length < MAX_CLICK_FLOATS) {
    el = document.createElement('span');
    el.className = 'click-float-num';
    el.addEventListener('animationend', () => {
      el.style.display = 'none';
    });
    clickFloatPool.push(el);
    clickFloatLayer.appendChild(el);
  } else {
    el = clickFloatPool[clickFloatPoolCursor];
    clickFloatPoolCursor = (clickFloatPoolCursor + 1) % MAX_CLICK_FLOATS;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
  }

  el.textContent = text;
  el.style.left = `${Math.round(relX)}px`;
  el.style.top = `${Math.round(relY)}px`;
  el.style.color = color;
  el.style.display = 'block';
}

let pendingAutoFloatCorn = 0;
let pendingAutoFloatMega = false;
let lastAutoFloatPerfMs = 0;

engine.onAutoPeck = (res) => {
  pendingAutoFloatCorn += res.amountEarned;
  if (res.isMegaCob) pendingAutoFloatMega = true;
  const now = performance.now();
  if (now - lastAutoFloatPerfMs >= 240) {
    lastAutoFloatPerfMs = now;
    if (peckAnimTimeout === null) {
      triggerPixelHenPeckFrame();
    }
    const label = pendingAutoFloatMega
      ? `+${pendingAutoFloatCorn.toLocaleString()} COB!`
      : `+${pendingAutoFloatCorn.toLocaleString()}`;
    const color = pendingAutoFloatMega ? '#4ADE80' : '#7DD3FC';
    spawnClickFloat(label, color);
    pendingAutoFloatCorn = 0;
    pendingAutoFloatMega = false;
  }
};

// ==================== INPUT LISTENERS ====================
btnHenClick.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  const res = engine.handleHenClick(performance.now());
  if (!res.accepted) {
    if (res.reason === 'between_waves') {
      spawnClickFloat('START WAVE!', '#94A3B8', e.clientX, e.clientY);
    }
    updateLiveClickerMeters();
    return;
  }

  triggerPixelHenPeckFrame();

  if (res.isMegaCob) {
    spawnClickFloat(`+${res.amountEarned.toLocaleString()} COB!`, '#4ADE80', e.clientX, e.clientY);
  } else if (res.isCrit && res.isTwinPeck) {
    spawnClickFloat(`+${res.amountEarned.toLocaleString()} 2X CRIT!`, '#F472B6', e.clientX, e.clientY);
  } else if (res.isCrit) {
    spawnClickFloat(`+${res.amountEarned.toLocaleString()} CRIT!`, '#FEF08A', e.clientX, e.clientY);
  } else if (res.isTwinPeck) {
    spawnClickFloat(`+${res.amountEarned.toLocaleString()} 2X!`, '#38BDF8', e.clientX, e.clientY);
  } else {
    spawnClickFloat(`+${res.amountEarned.toLocaleString()}`, '#FFFFFF', e.clientX, e.clientY);
  }
  updateLiveClickerMeters();
});

btnHenClick.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
  }
});

function switchShopTab(which: 'troops' | 'summon' | 'clicker' | 'td'): void {
  if (which === 'summon' && !engine.isSandboxMode()) {
    which = 'troops';
  }
  activeShopTab = which;
  document.querySelectorAll<HTMLButtonElement>('.shop-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === which);
  });
  document.getElementById('tab-troops')!.classList.toggle('hidden', which !== 'troops');
  document.getElementById('tab-summon')!.classList.toggle('hidden', which !== 'summon');
  document.getElementById('tab-clicker')!.classList.toggle('hidden', which !== 'clicker');
  document.getElementById('tab-td')!.classList.toggle('hidden', which !== 'td');
  if (which === 'summon') {
    renderSandboxSummoner();
  }
}

btnOpenSummonQuick.addEventListener('click', () => {
  engine.audio.playUpgrade();
  switchShopTab('summon');
});

sandboxQtyGroup.querySelectorAll<HTMLButtonElement>('.sandbox-pill-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    sandboxSpawnQty = Math.max(1, Number(btn.dataset.qty ?? '1'));
    sandboxQtyGroup
      .querySelectorAll('.sandbox-pill-btn')
      .forEach((b) => b.classList.toggle('active', b === btn));
    engine.audio.playUpgrade();
  });
});

btnSbxWMinus10.addEventListener('click', () => engine.setSandboxWaveNumber(engine.waveNumber - 10));
btnSbxWMinus1.addEventListener('click', () => engine.setSandboxWaveNumber(engine.waveNumber - 1));
btnSbxWPlus1.addEventListener('click', () => engine.setSandboxWaveNumber(engine.waveNumber + 1));
btnSbxWPlus10.addEventListener('click', () => engine.setSandboxWaveNumber(engine.waveNumber + 10));
btnSbxW25.addEventListener('click', () => engine.setSandboxWaveNumber(25));
btnSbxW50.addEventListener('click', () => engine.setSandboxWaveNumber(50));
btnSbxClear.addEventListener('click', () => engine.clearSandboxEnemies());
btnSbxCannon.addEventListener('click', () => engine.instantChargeSandboxCannon());

btnCluckCannon.addEventListener('click', (e) => {
  e.stopPropagation();
  btnCluckCannon.blur();
  if (!engine.fireCluckCannon()) {
    engine.audio.playBlockedClick();
  }
  updateLiveClickerMeters();
});

// Shop tab switching
document.querySelectorAll<HTMLButtonElement>('.shop-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const which =
      (tab.dataset.tab as 'troops' | 'summon' | 'clicker' | 'td') ?? 'troops';
    switchShopTab(which);
  });
});

// Collection filter switching inside Gem Egg Shop
document.querySelectorAll<HTMLButtonElement>('.coll-filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.coll-filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeCollectionFilter =
      (btn.dataset.filter as 'all' | 'gacha' | 'starter' | 'support' | 'mutated') ?? 'all';
    engine.audio.playUpgrade();
    renderGemEggShop();
  });
});

// Gem Egg Shop navigation & purchases (1x, 4x, 8x!)
btnOpenGemShop.addEventListener('click', () => {
  engine.audio.playUpgrade();
  openGemEggShop();
});
btnMenuGemShopCta.addEventListener('click', () => {
  engine.audio.playUpgrade();
  openGemEggShop();
});
btnCloseGemShop.addEventListener('click', () => {
  engine.audio.playUpgrade();
  closeGemEggShop();
});

btnBuyEgg1.addEventListener('click', () => startGemEggPurchase(1));
btnBuyEgg4.addEventListener('click', () => startGemEggPurchase(4));
btnBuyEgg8.addEventListener('click', () => startGemEggPurchase(8));

btnCutsceneSkip.addEventListener('click', () => skipCutsceneToRevealAll());
btnCutsceneDone.addEventListener('click', () => closeCutsceneModal());
btnCutsceneAgain1.addEventListener('click', () => startGemEggPurchase(1));
btnCutsceneAgain4.addEventListener('click', () => startGemEggPurchase(4));
btnCutsceneAgain8.addEventListener('click', () => startGemEggPurchase(8));

// Canvas mouse tracking & placement / selection
canvas.addEventListener('mousemove', (e) => {
  const pt = clientToLogicalCoords(e.clientX, e.clientY);
  ghost.mouseX = pt.x;
  ghost.mouseY = pt.y;
  ghost.insideCanvas = true;
});

canvas.addEventListener('mouseleave', () => {
  ghost.insideCanvas = false;
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (ghost.typeId) setPlacementType(null);
  else {
    selectedTowerId = null;
    renderInspector();
  }
});

canvas.addEventListener('click', (e) => {
  const pt = clientToLogicalCoords(e.clientX, e.clientY);

  if (ghost.typeId) {
    const placed = engine.placeChicken(ghost.typeId, pt.x, pt.y);
    if (placed) {
      if (!e.shiftKey || engine.corn < engine.getTowerBaseCost(ghost.typeId)) {
        ghost.typeId = null;
        placementBanner.classList.add('hidden');
        selectedTowerId = placed.id;
      }
      refreshFullUi();
    }
    return;
  }

  let clickedTowerId: number | null = null;
  for (let i = engine.towers.length - 1; i >= 0; i--) {
    const t = engine.towers[i];
    const hitR = Math.max(24, getChickenFootprintRadius(t.typeId) + 4);
    if (Math.hypot(pt.x - t.x, pt.y - t.y) <= hitR) {
      clickedTowerId = t.id;
      break;
    }
  }
  selectedTowerId = clickedTowerId;
  renderInspector();
});

btnCancelPlace.addEventListener('click', () => setPlacementType(null));

btnInspCompleteMut.addEventListener('click', () => {
  handleToggleCompleteCluckMutation();
});

btnInspTarget.addEventListener('click', () => {
  if (selectedTowerId !== null) engine.cycleTargetMode(selectedTowerId);
});

btnInspUpgrade.addEventListener('click', () => {
  if (selectedTowerId !== null) engine.upgradeChickenTower(selectedTowerId);
});

btnInspSell.addEventListener('click', () => {
  if (selectedTowerId !== null) {
    engine.sellChickenTower(selectedTowerId);
    selectedTowerId = null;
    renderInspector();
  }
});

btnInspClose.addEventListener('click', () => {
  selectedTowerId = null;
  renderInspector();
});

btnStartWave.addEventListener('click', () => {
  btnStartWave.blur();
  engine.startNextWave();
});

btnSpeed.addEventListener('click', () => {
  btnSpeed.blur();
  engine.speedMultiplier = engine.speedMultiplier === 1 ? 2 : 1;
  lblSpeed.textContent = `${engine.speedMultiplier}X`;
  btnSpeed.classList.toggle('active-speed', engine.speedMultiplier === 2);
  persistFullGameState();
});

btnMute.addEventListener('click', () => {
  btnMute.blur();
  const muted = engine.audio.toggleMute();
  iconBtnSound.src = PIXEL_ATLAS.getIconUrl(muted ? 'sound_off' : 'sound_on');
  persistFullGameState();
});

btnRules.addEventListener('click', () => rulesModal.classList.remove('hidden'));
btnMenuRules.addEventListener('click', () => rulesModal.classList.remove('hidden'));
btnCloseRules.addEventListener('click', () => rulesModal.classList.add('hidden'));
rulesModal.addEventListener('click', (e) => {
  if (e.target === rulesModal) rulesModal.classList.add('hidden');
});

btnMenu.addEventListener('click', () => {
  btnMenu.blur();
  openMainMenu();
});
btnMenuStart.addEventListener('click', () => launchSelectedRun());
btnMenuResume.addEventListener('click', () => resumeActiveRun());
btnMenuEndRun.addEventListener('click', () => {
  if (!hasStartedRun || engine.status === 'gameover') return;
  inMainMenu = false;
  inGemShop = false;
  mainMenuScreen.classList.add('hidden');
  gemShopScreen.classList.add('hidden');
  engine.endRunEarly();
});

btnContinueFreeplay.addEventListener('click', () => {
  engine.freeplayUnlocked = true;
  engine.status = 'playing';
  refreshFullUi();
});

btnShopVictory.addEventListener('click', () => {
  engine.freeplayUnlocked = true;
  engine.status = 'playing';
  openGemEggShop();
});
btnMenuVictory.addEventListener('click', () => {
  engine.freeplayUnlocked = true;
  engine.status = 'playing';
  openMainMenu();
});

btnRestartGameover.addEventListener('click', () => {
  selectedTowerId = null;
  setPlacementType(null);
  engine.resetGame();
});

btnShopGameover.addEventListener('click', () => openGemEggShop());
btnMenuGameover.addEventListener('click', () => openMainMenu());

btnMenuIdle.addEventListener('click', () => {
  btnMenuIdle.blur();
  engine.audio.playUpgrade();
  openIdleMode();
});
btnShopIdle.addEventListener('click', () => {
  btnShopIdle.blur();
  engine.audio.playUpgrade();
  openIdleMode();
});
btnHudIdle.addEventListener('click', () => {
  btnHudIdle.blur();
  engine.audio.playUpgrade();
  openIdleMode();
});
btnIdleOpenEggs.addEventListener('click', () => {
  engine.audio.playUpgrade();
  closeIdleMode(true);
});
btnIdleExit.addEventListener('click', () => {
  engine.audio.playUpgrade();
  closeIdleMode(false);
});

// ==================== 4-TAP OMNICLUCK PRIME SECRET PROMO CODE VAULT ====================
let omniTapCount = 0;
let lastOmniTapMs = 0;
let omniTapBounceTimer: number | null = null;

function isSecretCodeModalOpen(): boolean {
  return !secretCodeModal.classList.contains('hidden');
}

function openSecretCodeModal(): void {
  secretCodeInput.value = '';
  secretCodeFeedback.className = 'secret-code-feedback';
  secretCodeFeedback.textContent = 'ENTER A CODE';
  secretCodeModal.classList.remove('hidden');
  window.setTimeout(() => secretCodeInput.focus(), 20);
}

function closeSecretCodeModal(): void {
  secretCodeModal.classList.add('hidden');
  secretCodeInput.blur();
}

// ==================== 2.5D VAULT PUZZLE, KEYPAD & SERAPHIM BOSS ====================
const MAX_KEYPAD_CHARS = 12;
let keypadBuffer = '';
let keypadAutoSubmitTimer: number | null = null;
let keypadErrorResetTimer: number | null = null;
let keypadSubmitting = false;

function formatKeypadBuffer(buf: string): string {
  if (!buf) return '_';
  return buf.split('').join(' ');
}

function syncPuzzleHeaderUi(): void {
  const room = vaultPuzzle.getRoom();
  if (room === 'boss') {
    puzzleHeading.textContent = 'SERAPHIM';
    puzzleStatusPill.textContent = 'HARDEST BOSS';
    puzzleStatusPill.classList.remove('ready');
    puzzleFooterHint.textContent =
      'YOUR TURN: FIGHT (CLICK FAST) OR ACT • BOSS TURN: WASD / ARROWS TO DODGE';
    return;
  }
  if (room === 'trex_boss') {
    puzzleHeading.textContent = 'T-REX';
    puzzleStatusPill.textContent = 'EASY BOSS';
    puzzleStatusPill.classList.remove('ready');
    puzzleFooterHint.textContent =
      'YOUR TURN: FIGHT (CLICK FAST) OR ACT • BOSS TURN: WASD / ARROWS TO DODGE';
    return;
  }
  if (room === 'spider_boss') {
    puzzleHeading.textContent = 'ROBO-SPIDER';
    puzzleStatusPill.textContent = 'MEDIUM BOSS';
    puzzleStatusPill.classList.remove('ready');
    puzzleFooterHint.textContent =
      'YOUR TURN: FIGHT OR ACT • BOSS TURN: GRAB TORCHES TO SHOOT & SLOW SPIDER';
    return;
  }
  if (room === 'fairy_boss') {
    puzzleHeading.textContent = 'BLACK FAIRY';
    puzzleStatusPill.textContent = 'FINAL BOSS';
    puzzleStatusPill.classList.remove('ready');
    puzzleFooterHint.textContent =
      'DRAIN BOSS TO 0 HP • SURVIVE ITS FINAL SELF-DESTRUCT ATTACK!';
    return;
  }
  puzzleHeading.textContent = room === 'cave' ? 'SECRET CAVE' : 'SECRET BEACH';
  puzzleFooterHint.textContent = 'WASD / ARROWS OR CLICK TO WALK • Z / E / SPACE TO USE';
  const pressed = vaultPuzzle.getButtonsPressedCount();
  const total = vaultPuzzle.getTotalButtonsCount();
  if (pressed >= total) {
    puzzleStatusPill.textContent = 'ROCK OPEN';
    puzzleStatusPill.classList.add('ready');
  } else {
    puzzleStatusPill.textContent = `BUTTONS: ${pressed} / ${total}`;
    puzzleStatusPill.classList.remove('ready');
  }
}

function clearKeypadTimers(): void {
  if (keypadAutoSubmitTimer !== null) {
    window.clearTimeout(keypadAutoSubmitTimer);
    keypadAutoSubmitTimer = null;
  }
  if (keypadErrorResetTimer !== null) {
    window.clearTimeout(keypadErrorResetTimer);
    keypadErrorResetTimer = null;
  }
}

function openPuzzleKeypadModal(): void {
  clearKeypadTimers();
  keypadSubmitting = false;
  keypadBuffer = '';
  puzzleKeypadDisplay.className = 'puzzle-keypad-display';
  puzzleKeypadDisplay.textContent = formatKeypadBuffer('');
  puzzleKeypadMsg.textContent = 'ENTER PASSCODE';
  puzzleKeypadModal.classList.remove('hidden');
  engine.audio.playUpgrade();
}

function closePuzzleKeypadModal(): void {
  clearKeypadTimers();
  keypadSubmitting = false;
  vaultPuzzle.setKeypadOpen(false);
  puzzleKeypadModal.classList.add('hidden');
}

function triggerPuzzleCompleteUnlock(): void {
  clearKeypadTimers();
  keypadSubmitting = true;
  puzzleKeypadDisplay.className = 'puzzle-keypad-display success';
  puzzleKeypadMsg.textContent = 'UNLOCKED!';
  PROGRESSION.unlockCompleteCluckViaPuzzle();
  engine.invalidateStatsCache();
  engine.audio.playEggReveal('legendary');
  vaultPuzzle.markCompleted();
  renderMainMenu();
  renderGemEggShop();
  refreshFullUi();

  window.setTimeout(() => {
    puzzleVictoryRewarded = true;
    puzzleKeypadModal.classList.add('hidden');
    puzzleUnlockImg.style.display = '';
    puzzleUnlockImg.src = PIXEL_ATLAS.getChickenSprite('complete_cluck')?.portraitUrl ?? '';
    puzzleUnlockImg.style.borderColor = '#2dd4bf';
    puzzleUnlockTitle.textContent = `${CHICKEN_DEFS.complete_cluck.name.toUpperCase()} UNLOCKED!`;
    puzzleUnlockSub.textContent = 'Mastered & Aether unlocked.';
    btnPuzzleClaim.textContent = 'OPEN SHOP';
    puzzleUnlockModal.classList.remove('hidden');
  }, 220);
}

function triggerPuzzleBossTransition(
  bannerText: string,
  enterFn: () => void
): void {
  clearKeypadTimers();
  keypadSubmitting = true;
  puzzleKeypadDisplay.className = 'puzzle-keypad-display success';
  puzzleKeypadMsg.textContent = bannerText;
  engine.audio.playEggReveal('epic');

  window.setTimeout(() => {
    keypadSubmitting = false;
    puzzleKeypadModal.classList.add('hidden');
    puzzleRetryModal.classList.add('hidden');
    enterFn();
    syncPuzzleHeaderUi();
  }, 220);
}

function submitPuzzleKeypad(): void {
  if (keypadSubmitting) return;
  clearKeypadTimers();
  if (keypadBuffer === PUZZLE_KEYPAD_CODE || keypadBuffer === PUZZLE_REDEMPTION_CODE) {
    if (!PROGRESSION.hasAllOtherChickens()) {
      puzzleKeypadDisplay.className = 'puzzle-keypad-display error';
      puzzleKeypadMsg.textContent = `NEED ALL ${REQUIRED_FOR_COMPLETE_CLUCK_IDS.length} UNITS (${PROGRESSION.getNonCompleteUnlockedCount()}/${REQUIRED_FOR_COMPLETE_CLUCK_IDS.length})`;
      engine.audio.playBlockedClick();
      keypadErrorResetTimer = window.setTimeout(() => {
        keypadBuffer = '';
        puzzleKeypadDisplay.className = 'puzzle-keypad-display';
        puzzleKeypadDisplay.textContent = formatKeypadBuffer('');
        puzzleKeypadMsg.textContent = 'ENTER PASSCODE';
      }, 750);
      return;
    }
    if (keypadBuffer === PUZZLE_KEYPAD_CODE) {
      triggerPuzzleCompleteUnlock();
    } else {
      triggerPuzzleBossTransition('SANCTUM OPEN!', () => vaultPuzzle.enterBossRoom());
    }
    return;
  }
  if (keypadBuffer === PUZZLE_ROAR_CODE) {
    triggerPuzzleBossTransition('CANYON OPEN!', () => vaultPuzzle.enterTrexBossRoom());
    return;
  }
  if (keypadBuffer === PUZZLE_SYNTH_CODE) {
    triggerPuzzleBossTransition('SYNTH ARENA!', () => vaultPuzzle.enterSpiderBossRoom());
    return;
  }
  if (keypadBuffer === PUZZLE_FAIRY_CODE) {
    triggerPuzzleBossTransition('ABYSS OPEN!', () => vaultPuzzle.enterFairyBossRoom());
    return;
  }
  puzzleKeypadDisplay.className = 'puzzle-keypad-display error';
  puzzleKeypadMsg.textContent = 'WRONG CODE';
  engine.audio.playBlockedClick();
  keypadErrorResetTimer = window.setTimeout(() => {
    keypadBuffer = '';
    puzzleKeypadDisplay.className = 'puzzle-keypad-display';
    puzzleKeypadDisplay.textContent = formatKeypadBuffer('');
    puzzleKeypadMsg.textContent = 'ENTER PASSCODE';
  }, 420);
}

function appendKeypadChar(ch: string): void {
  if (keypadSubmitting || keypadBuffer.length >= MAX_KEYPAD_CHARS) return;
  clearKeypadTimers();
  keypadBuffer += ch;
  puzzleKeypadDisplay.className = 'puzzle-keypad-display';
  puzzleKeypadDisplay.textContent = formatKeypadBuffer(keypadBuffer);
  puzzleKeypadMsg.textContent = 'ENTER PASSCODE';
  engine.audio.playUpgrade();

  if (
    keypadBuffer === PUZZLE_KEYPAD_CODE ||
    keypadBuffer === PUZZLE_REDEMPTION_CODE ||
    keypadBuffer === PUZZLE_ROAR_CODE ||
    keypadBuffer === PUZZLE_SYNTH_CODE ||
    keypadBuffer === PUZZLE_FAIRY_CODE
  ) {
    keypadAutoSubmitTimer = window.setTimeout(() => {
      submitPuzzleKeypad();
    }, 180);
  }
}

function deleteKeypadChar(): void {
  if (keypadSubmitting || keypadBuffer.length === 0) return;
  clearKeypadTimers();
  keypadBuffer = keypadBuffer.slice(0, -1);
  puzzleKeypadDisplay.className = 'puzzle-keypad-display';
  puzzleKeypadDisplay.textContent = formatKeypadBuffer(keypadBuffer);
  engine.audio.playUpgrade();
}

function clearKeypadChars(): void {
  if (keypadSubmitting) return;
  clearKeypadTimers();
  keypadBuffer = '';
  puzzleKeypadDisplay.className = 'puzzle-keypad-display';
  puzzleKeypadDisplay.textContent = formatKeypadBuffer('');
  puzzleKeypadMsg.textContent = 'ENTER PASSCODE';
  engine.audio.playUpgrade();
}

function initPuzzleKeypadButtons(): void {
  const frag = document.createDocumentFragment();
  for (let code = 65; code <= 90; code++) {
    const letter = String.fromCharCode(code);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'keypad-key-btn';
    btn.textContent = letter;
    btn.addEventListener('click', () => appendKeypadChar(letter));
    frag.appendChild(btn);
  }
  puzzleKeypadGrid.appendChild(frag);
}
initPuzzleKeypadButtons();

let puzzleVictoryRewarded = true;

vaultPuzzle.onStatusChange = () => syncPuzzleHeaderUi();
vaultPuzzle.onOpenKeypad = () => openPuzzleKeypadModal();
vaultPuzzle.onButtonPressedSound = () => engine.audio.playUpgrade();
vaultPuzzle.onDoorUnlockedSound = () => engine.audio.playEggReveal('epic');
vaultPuzzle.onBossDefeated = (bossKind) => {
  puzzleRetryModal.classList.add('hidden');

  if (bossKind === 'fairy') {
    // Purely cosmetic reward: unlocks black pulsing menu borders (0 competitive advantage)!
    puzzleVictoryRewarded = false;
    PROGRESSION.unlockBlackFairyMenuViaBoss();
    engine.audio.playEggReveal('epic');
    renderMainMenu();
    puzzleUnlockImg.style.display = 'none';
    puzzleUnlockTitle.textContent = 'ABYSSAL BORDERS UNLOCKED!';
    puzzleUnlockSub.textContent = 'Cosmetic Trophy: Black pulsing menu borders.';
    btnPuzzleClaim.textContent = 'VIEW MENU';
    puzzleUnlockModal.classList.remove('hidden');
    return;
  }

  puzzleVictoryRewarded = true;
  puzzleUnlockImg.style.display = '';
  btnPuzzleClaim.textContent = 'OPEN SHOP';

  if (bossKind === 'trex') {
    PROGRESSION.unlockSkeletonCannonViaBoss(!hasStartedRun);
    if (!hasStartedRun) {
      engine.equippedCannon = PROGRESSION.getEquippedCannon();
    }
    engine.audio.playEggReveal('legendary');
    renderMainMenu();
    renderGemEggShop();
    refreshFullUi();

    puzzleUnlockImg.src = PIXEL_ATLAS.getIconUrl('cannon_skeleton');
    puzzleUnlockImg.style.borderColor = '#e2e8f0';
    puzzleUnlockTitle.textContent = 'SKELETON CANNON UNLOCKED!';
    puzzleUnlockSub.textContent = 'Bone jaws chomp, stun 3s & weaken foes.';
    puzzleUnlockModal.classList.remove('hidden');
    return;
  }

  if (bossKind === 'spider') {
    PROGRESSION.unlockSynthChickenViaBoss();
    engine.invalidateStatsCache();
    engine.audio.playEggReveal('legendary');
    renderMainMenu();
    renderGemEggShop();
    refreshFullUi();

    puzzleUnlockImg.src = PIXEL_ATLAS.getChickenSprite('synth_chicken')?.portraitUrl ?? '';
    puzzleUnlockImg.style.borderColor = '#f472b6';
    puzzleUnlockTitle.textContent = 'SYNTH CHICKEN UNLOCKED!';
    puzzleUnlockSub.textContent = 'Neon lasers slow & melt foes.';
    puzzleUnlockModal.classList.remove('hidden');
    return;
  }

  PROGRESSION.unlockDoomsdayViaBoss();
  engine.invalidateStatsCache();
  engine.audio.playEggReveal('doomsday');
  renderMainMenu();
  renderGemEggShop();
  refreshFullUi();

  puzzleUnlockImg.src = PIXEL_ATLAS.getChickenSprite('complete_cluck')?.portraitUrl ?? '';
  puzzleUnlockImg.style.borderColor = '#84cc16';
  puzzleUnlockTitle.textContent = 'DOOMSDAY UNLOCKED!';
  puzzleUnlockSub.textContent = '+175% DMG • 1.5x Ally DMG • Poison';
  puzzleUnlockModal.classList.remove('hidden');
};
vaultPuzzle.onPlayerDefeatedInBoss = (bossKind) => {
  engine.audio.playDefeatJingle();
  puzzleRetryDesc.textContent =
    bossKind === 'trex'
      ? 'The T-Rex ate you!'
      : bossKind === 'spider'
      ? 'The Robo-Spider zapped you!'
      : bossKind === 'fairy'
      ? 'The Black Fairy obliterated you!'
      : 'The Seraphim struck you down!';
  puzzleRetryModal.classList.remove('hidden');
};

function openPuzzleMode(): void {
  inPuzzleMode = true;
  clearKeypadTimers();
  keypadSubmitting = false;
  puzzleKeypadModal.classList.add('hidden');
  puzzleUnlockModal.classList.add('hidden');
  puzzleRetryModal.classList.add('hidden');
  vaultPuzzle.reset();
  syncPuzzleHeaderUi();
  puzzleScreen.classList.remove('hidden');
}

function closePuzzleMode(goToShop: boolean): void {
  if (!inPuzzleMode) return;
  clearKeypadTimers();
  vaultPuzzle.clearInputs();
  vaultPuzzle.setKeypadOpen(false);
  inPuzzleMode = false;
  puzzleKeypadModal.classList.add('hidden');
  puzzleUnlockModal.classList.add('hidden');
  puzzleRetryModal.classList.add('hidden');
  puzzleScreen.classList.add('hidden');
  if (goToShop) {
    openGemEggShop();
  } else {
    openMainMenu();
  }
}

let puzzlePointerDown = false;
function forwardPuzzlePointer(e: PointerEvent, isClickStart: boolean): void {
  const rect = puzzleCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const cx = ((e.clientX - rect.left) / rect.width) * PUZZLE_CANVAS_W;
  const cy = ((e.clientY - rect.top) / rect.height) * PUZZLE_CANVAS_H;
  vaultPuzzle.handleCanvasPointer(cx, cy, isClickStart);
}

puzzleCanvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  puzzlePointerDown = true;
  forwardPuzzlePointer(e, true);
});
window.addEventListener('pointermove', (e) => {
  if (inPuzzleMode && puzzlePointerDown && !vaultPuzzle.isKeypadOpen()) {
    forwardPuzzlePointer(e, false);
  }
});
window.addEventListener('pointerup', () => {
  puzzlePointerDown = false;
});

btnPuzzleExit.addEventListener('click', () => {
  engine.audio.playUpgrade();
  closePuzzleMode(false);
});
btnPuzzleRetry.addEventListener('click', () => {
  engine.audio.playUpgrade();
  puzzleRetryModal.classList.add('hidden');
  vaultPuzzle.retryCurrentBoss();
  syncPuzzleHeaderUi();
});
btnPuzzleRetryExit.addEventListener('click', () => {
  engine.audio.playUpgrade();
  closePuzzleMode(false);
});
btnKeypadClose.addEventListener('click', () => {
  engine.audio.playUpgrade();
  closePuzzleKeypadModal();
});
btnKeypadClr.addEventListener('click', () => clearKeypadChars());
btnKeypadDel.addEventListener('click', () => deleteKeypadChar());
btnKeypadOk.addEventListener('click', () => submitPuzzleKeypad());
btnPuzzleClaim.addEventListener('click', () => {
  engine.audio.playUpgrade();
  closePuzzleMode(puzzleVictoryRewarded);
});

function submitSecretCode(): void {
  const res = PROGRESSION.redeemSecretCode(secretCodeInput.value);
  if (res.status === 'launch_puzzle') {
    secretCodeInput.value = '';
    closeSecretCodeModal();
    engine.audio.playEggReveal('epic');
    openPuzzleMode();
  } else if (res.status === 'locked_puzzle') {
    secretCodeFeedback.className = 'secret-code-feedback warn';
    secretCodeFeedback.textContent = `UNLOCK ALL ${res.required} UNITS FIRST (${res.owned}/${res.required})`;
    engine.audio.playBlockedClick();
  } else if (res.status === 'success') {
    secretCodeInput.value = '';
    secretCodeFeedback.className = 'secret-code-feedback success';
    secretCodeFeedback.textContent = `+${res.rewardEggs.toLocaleString()} EGGS! (OWNED: ${res.totalEggs.toLocaleString()})`;
    engine.audio.playEggReveal('legendary');
    renderMainMenu();
    renderGemEggShop();
    refreshFullUi();
  } else if (res.status === 'already_redeemed') {
    secretCodeFeedback.className = 'secret-code-feedback warn';
    secretCodeFeedback.textContent = 'ALREADY USED';
    engine.audio.playBlockedClick();
  } else {
    secretCodeFeedback.className = 'secret-code-feedback error';
    secretCodeFeedback.textContent = 'INVALID CODE';
    engine.audio.playBlockedClick();
  }
}

menuHeroChicken.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!inMainMenu || inGemShop || inCutscene || inIdleMode || inPuzzleMode) return;

  const now = performance.now();
  if (now - lastOmniTapMs > 3500) {
    omniTapCount = 0;
  }
  lastOmniTapMs = now;
  omniTapCount++;

  menuHeroChicken.classList.add('omni-tap-pop');
  if (omniTapBounceTimer !== null) {
    window.clearTimeout(omniTapBounceTimer);
  }
  omniTapBounceTimer = window.setTimeout(() => {
    menuHeroChicken.classList.remove('omni-tap-pop');
    omniTapBounceTimer = null;
  }, 110);

  if (omniTapCount >= 4) {
    omniTapCount = 0;
    engine.audio.playEggReveal('legendary');
    openSecretCodeModal();
  } else {
    engine.audio.playEggWobble();
  }
});

btnRedeemCode.addEventListener('click', () => submitSecretCode());
btnCloseCodeModal.addEventListener('click', () => {
  engine.audio.playUpgrade();
  closeSecretCodeModal();
});
secretCodeModal.addEventListener('click', (e) => {
  if (e.target === secretCodeModal) {
    closeSecretCodeModal();
  }
});
secretCodeInput.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'Enter') {
    e.preventDefault();
    submitSecretCode();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    closeSecretCodeModal();
  }
});

// ==================== PWA STANDALONE APP INSTALL & PORTABLE OFFLINE DOWNLOAD ====================
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;

function isRunningStandaloneApp(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as unknown as { standalone?: boolean }).standalone) ||
    window.location.protocol === 'file:'
  );
}

function syncAppInstallUi(): void {
  if (isRunningStandaloneApp()) {
    setText(lblMenuApp, 'APP');
    appPwaDesc.textContent = 'Running standalone. You can also download an offline HTML copy.';
    btnPwaInstallNow.classList.add('hidden');
    appPwaManualSteps.classList.add('hidden');
  } else if (deferredInstallPrompt) {
    setText(lblMenuApp, 'INSTALL');
    appPwaDesc.textContent = 'Ready to install.';
    btnPwaInstallNow.classList.remove('hidden');
    appPwaManualSteps.classList.add('hidden');
  } else {
    setText(lblMenuApp, 'APP');
    btnPwaInstallNow.classList.add('hidden');
    appPwaManualSteps.classList.remove('hidden');
  }
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e as BeforeInstallPromptEvent;
  syncAppInstallUi();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  syncAppInstallUi();
});

if (
  'serviceWorker' in navigator &&
  (window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1')
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

btnMenuApp.addEventListener('click', () => {
  btnMenuApp.blur();
  engine.audio.playUpgrade();
  syncAppInstallUi();
  appInstallModal.classList.remove('hidden');
});

btnCloseAppModal.addEventListener('click', () => {
  engine.audio.playUpgrade();
  appInstallModal.classList.add('hidden');
});

appInstallModal.addEventListener('click', (e) => {
  if (e.target === appInstallModal) {
    appInstallModal.classList.add('hidden');
  }
});

btnPwaInstallNow.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  engine.audio.playUpgrade();
  await deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice.catch(() => null);
  deferredInstallPrompt = null;
  syncAppInstallUi();
});

btnDownloadPortable.addEventListener('click', async () => {
  engine.audio.playUpgrade();
  setText(lblDownloadPortable, 'DOWNLOADING...');
  btnDownloadPortable.disabled = true;
  try {
    let htmlPayload = '';
    if (window.location.protocol !== 'file:') {
      const res = await fetch('./ChickenTD-Standalone.html', { cache: 'no-cache' }).catch(
        () => null
      );
      if (res && res.ok) {
        const txt = await res.text();
        if (txt.includes('id="td-canvas"') && txt.includes('<style>')) {
          htmlPayload = txt;
        }
      }
    }
    if (!htmlPayload) {
      htmlPayload = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    }
    const blob = new Blob([htmlPayload], { type: 'text/html;charset=utf-8' });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = 'ChickenTD.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(dlUrl), 3000);
    setText(lblDownloadPortable, 'DOWNLOADED!');
  } catch {
    setText(lblDownloadPortable, 'DOWNLOAD HTML');
  } finally {
    btnDownloadPortable.disabled = false;
    window.setTimeout(() => {
      setText(lblDownloadPortable, 'DOWNLOAD HTML');
    }, 2600);
  }
});

syncAppInstallUi();
syncStageAspectRatio();

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;

  if (isSecretCodeModalOpen()) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSecretCodeModal();
    }
    return;
  }

  if (!appInstallModal.classList.contains('hidden')) {
    if (e.key === 'Escape') {
      e.preventDefault();
      appInstallModal.classList.add('hidden');
    }
    return;
  }

  if (inCutscene) {
    if (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter') {
      e.preventDefault();
      if (!cutsceneFinished) {
        skipCutsceneToRevealAll();
      } else {
        closeCutsceneModal();
      }
    }
    return;
  }

  if (inPuzzleMode) {
    if (!puzzleUnlockModal.classList.contains('hidden')) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        closePuzzleMode(true);
      }
      return;
    }
    if (!puzzleRetryModal.classList.contains('hidden')) {
      if (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'r') {
        e.preventDefault();
        puzzleRetryModal.classList.add('hidden');
        vaultPuzzle.retryCurrentBoss();
        syncPuzzleHeaderUi();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closePuzzleMode(false);
      }
      return;
    }
    if (vaultPuzzle.isKeypadOpen()) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePuzzleKeypadModal();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        deleteKeypadChar();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitPuzzleKeypad();
      } else if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        appendKeypadChar(e.key.toUpperCase());
      }
      return;
    }

    const lk = e.key.toLowerCase();
    if (
      lk === 'w' ||
      lk === 'a' ||
      lk === 's' ||
      lk === 'd' ||
      lk === 'arrowup' ||
      lk === 'arrowdown' ||
      lk === 'arrowleft' ||
      lk === 'arrowright'
    ) {
      e.preventDefault();
      vaultPuzzle.setKeyDown(lk, true);
      return;
    }
    if (lk === 'z' || lk === 'e' || lk === 'f' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      vaultPuzzle.setKeyDown(lk, true);
      if (!vaultPuzzle.tryInteract()) {
        engine.audio.playBlockedClick();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      closePuzzleMode(false);
      return;
    }
    return;
  }

  if (inIdleMode) {
    if (e.key === 'Escape') {
      e.preventDefault();
      engine.audio.playUpgrade();
      closeIdleMode(false);
    }
    return;
  }

  if (e.key === 'Escape') {
    if (!rulesModal.classList.contains('hidden')) {
      rulesModal.classList.add('hidden');
    } else if (inGemShop) {
      closeGemEggShop();
    } else if (inMainMenu) {
      resumeActiveRun();
    } else if (ghost.typeId) {
      setPlacementType(null);
    } else if (selectedTowerId !== null) {
      selectedTowerId = null;
      renderInspector();
    }
    return;
  }

  if (inMainMenu || inGemShop) return;

  if (e.key === 'Tab') {
    e.preventDefault();
    if (!engine.fireCluckCannon()) {
      engine.audio.playBlockedClick();
    }
    updateLiveClickerMeters();
    return;
  }

  if (e.key === ' ' && !engine.waveActive && engine.status === 'playing') {
    e.preventDefault();
    engine.startNextWave();
  }
});

window.addEventListener('keyup', (e) => {
  if (inPuzzleMode) {
    vaultPuzzle.setKeyDown(e.key, false);
  }
});

window.addEventListener('blur', () => {
  vaultPuzzle.clearInputs();
});

window.addEventListener('beforeunload', () => {
  flushAllSavesBeforeExit();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    flushAllSavesBeforeExit();
  } else if (document.visibilityState === 'visible' && inIdleMode) {
    idleSim.syncWallClock(Date.now());
  }
});

// Restore saved Preferences & Active Game Run on startup!
function restoreSavedSessionOnBoot(): void {
  const prefs = PROGRESSION.loadPrefs();
  if (prefs) {
    pendingMapId = prefs.pendingMapId;
    pendingDifficultyId = prefs.pendingDifficultyId;
    engine.audio.setMuted(prefs.isMuted);
    iconBtnSound.src = PIXEL_ATLAS.getIconUrl(prefs.isMuted ? 'sound_off' : 'sound_on');
  }

  const savedRun = PROGRESSION.loadActiveRun();
  if (savedRun && engine.restoreFromSavedRun(savedRun)) {
    hasStartedRun = true;
    renderer.setMap(engine.mapId);
    lblSpeed.textContent = `${engine.speedMultiplier}X`;
    btnSpeed.classList.toggle('active-speed', engine.speedMultiplier === 2);

    if (!savedRun.inMainMenu) {
      pendingMapId = engine.mapId;
      pendingDifficultyId = engine.difficultyId;
      inMainMenu = false;
      mainMenuScreen.classList.add('hidden');
    } else {
      if (!prefs) {
        pendingMapId = engine.mapId;
        pendingDifficultyId = engine.difficultyId;
      }
      inMainMenu = true;
      mainMenuScreen.classList.remove('hidden');
    }
  }

  if (prefs?.inIdleMode) {
    openIdleMode(prefs.lastIdleSyncMs);
  }
}

restoreSavedSessionOnBoot();
renderMainMenu();
refreshFullUi();

let lastPerfMs = performance.now();
let autoSaveAccumulatorSec = 0;

function loop(nowMs: number): void {
  requestAnimationFrame(loop);
  try {
    const dt = Math.max(0.001, Math.min(0.08, (nowMs - lastPerfMs) / 1000));
    lastPerfMs = nowMs;

    if (inPuzzleMode) {
      vaultPuzzle.tick(dt);
      vaultPuzzle.render(puzzleCanvas, nowMs / 1000);
      return;
    }

    if (inIdleMode) {
      idleSim.syncWallClock(Date.now());
      idleSim.render(idleCanvas, dt, nowMs / 1000);
      return;
    }

    // Skip all battlefield simulation & canvas rendering when covered by fullscreen menus/cutscenes!
    if (!inMainMenu && !inGemShop && !inCutscene) {
      engine.tick(dt);
      updateLiveClickerMeters();
      renderer.render(canvas, engine, selectedTowerId, ghost, nowMs / 1000);

      autoSaveAccumulatorSec += dt;
      if (autoSaveAccumulatorSec >= 20.0) {
        autoSaveAccumulatorSec = 0;
        persistFullGameState();
      }
    }
  } catch (err) {
    console.error('ChickenTD tick error:', err);
  }
}
requestAnimationFrame(loop);
