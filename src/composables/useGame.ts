import * as pc from "playcanvas";
import { ref, onBeforeUnmount, onMounted, type Ref } from "vue";
import type {
  RoomManifest,
  RoomConfig,
  UnrealLayout,
  MinigameConfig,
  NormalizedCollider,
  NormalizedDoor,
  CrouchTransition,
  PigTarget,
  ChaseEnemy,
  ChasePickup,
  ChaseStartTrigger,
  ChaseWeapon,
  MinigameState,
  GameState,
  RawCollider,
  RawDoor,
  RawSpawn,
  UnrealRoom,
} from "../types/game";

const CONFIG_URL = "/content/rooms.json";
const EXHIBITS_URL = "/content/exhibits.json";
const PLAYER_RADIUS = 0.32;
const PLAYER_EYE_HEIGHT = 1.66;
const CROUCH_EYE_HEIGHT = 0.96;
const PLAYER_FOOT_CLEARANCE = 0.05;
const PLAYER_COLLISION_ABOVE_CAMERA = 0.15;
const CROUCH_TRANSITION_DURATION = 0.32;
const WALK_SPEED = 2.2;
const RUN_SPEED = 3.6;
const DEFAULT_LOOK_SENSITIVITY = 0.12;
const TOUCH_LOOK_INERTIA_DECAY = 8.5;
const TOUCH_LOOK_INERTIA_MIN_SPEED = 35;
const TOUCH_LOOK_INERTIA_MAX_SPEED = 1800;
const TOUCH_LOOK_VELOCITY_SMOOTHING = 0.35;
const DEFAULT_PROMPT_RADIUS = 8;
const DEFAULT_LOOK_ANGLE = 45;
const DOOR_PROMPT_SCREEN_PIXELS = 48;
const DOOR_PROMPT_SHOW_TIME = 0.18;
const DOOR_PROMPT_HIDE_TIME = 0.12;
const XR_FRAMEBUFFER_SCALE = 1;
const XR_MAX_PIXEL_RATIO = 1.25;
const XR_STICK_DEADZONE = 0.18;
const XR_TELEPORT_MAX_DISTANCE = 9;
const XR_TELEPORT_MIN_DISTANCE = 0.35;
const XR_ADAPTIVE_FRAME_TIME = 1 / 48;
const XR_ADAPTIVE_SECONDS = 4;
const SPLAT_RUNTIME_EULER = new pc.Vec3(180, 0, 0);
const PIG_SHOOTER_MAX_TARGETS = 3;
const PIG_SHOOTER_FIRE_COOLDOWN = 0.18;
const PIG_SHOOTER_TARGET_SIZE = 86;
const PIG_SHOOTER_COLLISION_RADIUS = 0.24;
const PIG_SHOOTER_MIN_SPEED = 0.85;
const PIG_SHOOTER_MAX_SPEED = 1.45;
const PIG_SHOOTER_SPAWN_OFFSETS = [
  [0, 0, 0],
  [-0.36, 0.04, -0.14],
  [0.36, 0.02, -0.1],
  [-0.18, 0.16, 0.2],
  [0.18, 0.14, 0.18],
  [-0.52, -0.02, 0.1],
  [0.52, -0.02, 0.08],
  [0, 0.24, -0.22],
  [-0.32, 0.2, 0.28],
  [0.32, 0.2, 0.26],
];
const BOSS_HP = 50;
const BOSS_SIZE = 220;
const BOSS_SPAWN_INTERVAL = 2;
const MAX_TOTAL_PIGS = 50;
const BOSS_NAME = "猪王";
const PIG_KING_HP = 1000;
const PLAYER_MAX_HP = 20;
const PLAYER_DAMAGE_PER_HIT = 5;
const MEDKIT_HEAL = 5;
const CHASE_TRIGGER_DISTANCE = 10;
const CHASE_TRIGGER_RADIUS = 1.1;
const CHASE_START_MARKER_VISIBLE_DISTANCE = 10;
const CHASE_ENEMY_SIZE = 330;
const CHASE_ENEMY_MOBILE_SIZE_RATIO = 0.52;
const CHASE_ENEMY_MOBILE_MIN_SIZE = 176;
const CHASE_ENEMY_MOBILE_MAX_SIZE = 242;
const CHASE_ENEMY_DESKTOP_MIN_SCREEN_SCALE = 0.58;
const CHASE_ENEMY_DESKTOP_MAX_SCREEN_SCALE = 1.2;
const CHASE_ENEMY_MOBILE_MIN_SCREEN_SCALE = 0.46;
const CHASE_ENEMY_MOBILE_MAX_SCREEN_SCALE = 0.98;
const CHASE_ENEMY_SPEED = 1.65;
const CHASE_ENEMY_COLLISION_RADIUS = 0.34;
const CHASE_ATTACK_TRIGGER_RANGE = 1.42;
const CHASE_ATTACK_HIT_RANGE = 1.1;
const CHASE_MOBILE_ATTACK_TRIGGER_RANGE = 1.18;
const CHASE_MOBILE_ATTACK_HIT_RANGE = 0.94;
const CHASE_ENEMY_STOP_RANGE = 0.92;
const CHASE_ENEMY_MOBILE_STOP_RANGE = 0.68;
const CHASE_ENEMY_MIN_SEPARATION = 0.68;
const CHASE_ENEMY_MOBILE_MIN_SEPARATION = 0.5;
const CHASE_ENEMY_PUSH_SPEED = 2.8;
const CHASE_ATTACK_WINDUP = 0.48;
const CHASE_ATTACK_DURATION = 0.34;
const CHASE_ATTACK_COOLDOWN = 0.85;
const CHASE_HURT_RECOVERY = 0.14;
const CHASE_ACTION_WATCHDOG_BUFFER = 0.32;
const CHASE_WALK_FRAME_DURATION = 0.13;
const CHASE_WINDUP_FRAME_DURATION = 0.18;
const CHASE_ATTACK_FRAME_DURATION = 0.11;
const CHASE_PICKUP_RADIUS = 0.78;
const CHASE_NAV_CELL_SIZE = 1.0;
const CHASE_NAV_REPATH_INTERVAL = 0.45;
const CHASE_NAV_GOAL_MOVE_THRESHOLD = 0.9;
const CHASE_NAV_MAX_VISITED = 2200;
const CHASE_PICKUP_SPAWN_RADIUS = 8;
const CHASE_PICKUP_RESPAWN_BUFFER = 0.9;
const CHASE_SPRITE_ROOT = "/images/sprite/zw/optimized";
const CHASE_WALK_FRAMES = [
  `${CHASE_SPRITE_ROOT}/walk_1.png`,
  `${CHASE_SPRITE_ROOT}/walk_2.png`,
  `${CHASE_SPRITE_ROOT}/walk_3.png`,
  `${CHASE_SPRITE_ROOT}/walk_alt_1.png`,
  `${CHASE_SPRITE_ROOT}/walk_alt_2.png`,
];
const CHASE_PRE_ATTACK_FRAMES = [
  `${CHASE_SPRITE_ROOT}/pre_attack_1.png`,
  `${CHASE_SPRITE_ROOT}/pre_attack_2.png`,
];
const CHASE_ATTACK_FRAMES = [
  `${CHASE_SPRITE_ROOT}/attack_1.png`,
  `${CHASE_SPRITE_ROOT}/attack_2.png`,
];
const CHASE_ALL_FRAMES = [
  ...CHASE_WALK_FRAMES,
  ...CHASE_PRE_ATTACK_FRAMES,
  ...CHASE_ATTACK_FRAMES,
];
const CHASE_WEAPON_STATS: Record<ChaseWeapon, {
  label: string;
  damage: number;
  cooldown: number;
  shots: number;
  ammoPerShot: number;
  spread: number;
  pickupAmmo: number;
}> = {
  pistol: { label: "手枪", damage: 5, cooldown: 0.36, shots: 1, ammoPerShot: 0, spread: 8, pickupAmmo: 0 },
  rifle: { label: "连发步枪", damage: 3, cooldown: 0.12, shots: 3, ammoPerShot: 3, spread: 24, pickupAmmo: 60 },
  shotgun: { label: "霰弹枪", damage: 7, cooldown: 1, shots: 6, ammoPerShot: 1, spread: 64, pickupAmmo: 6 },
};
const DEBUG_PARAMS = new URLSearchParams(window.location.search);
const DEBUG_DOORS = DEBUG_PARAMS.has("debugDoors");
const DEBUG_COLLISION = DEBUG_PARAMS.has("debugCollision");
const DEBUG_BOUNDS = DEBUG_PARAMS.has("debugBounds");
const DEBUG_EXHIBITS = DEBUG_PARAMS.has("debugExhibits");
const DEBUG_COORDINATE = DEBUG_PARAMS.has("debugCoordinate");
const DEBUG_ROOM_ID = DEBUG_DOORS ? DEBUG_PARAMS.get("debugRoom") : null;
const DEBUG_SPLAT_SORT_MODE = DEBUG_PARAMS.get("splatSort");
const DESKTOP_CONTROLS = matchMedia("(pointer: fine)").matches;

class BodycamPostEffect extends pc.PostEffect {
  shader: pc.Shader;
  amount = 0;
  time = 0;
  private resolution = new Float32Array(2);

  constructor(graphicsDevice: pc.GraphicsDevice) {
    super(graphicsDevice);

    const fragmentGLSL = /* glsl */`
      uniform sampler2D uColorBuffer;
      uniform vec2 uResolution;
      uniform float uAmount;
      uniform float uTime;

      varying vec2 vUv0;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float pulse(float a, float b, float c) {
        return step(c, sin(uTime + a * cos(uTime * b)));
      }

      float ramp(float y, float start, float end) {
        float inside = step(start, y) - step(end, y);
        float fact = clamp((y - start) / max(end - start, 0.0001), 0.0, 1.0) * inside;
        return (1.0 - fact) * inside;
      }

      void main(void) {
        vec2 uv = vUv0;
        vec2 centered = uv - vec2(0.5);
        vec2 warped = centered * (1.0 + dot(centered, centered) * 0.16 * uAmount) + vec2(0.5);
        warped = clamp(warped, vec2(0.001), vec2(0.999));

        vec2 px = vec2(1.0) / max(uResolution, vec2(1.0));
        float chroma = 1.1 * uAmount;

        vec3 color;
        color.r = texture2D(uColorBuffer, warped + vec2(chroma, 0.0) * px).r;
        color.g = texture2D(uColorBuffer, warped).g;
        color.b = texture2D(uColorBuffer, warped - vec2(chroma, 0.0) * px).b;

        float luma = dot(color, vec3(0.299, 0.587, 0.114));
        vec3 greenGrade = vec3(luma * 0.62, luma * 1.12 + color.g * 0.18, luma * 0.72);
        color = mix(color, greenGrade, 0.58 * uAmount);
        color = (color - vec3(0.5)) * (1.0 + 0.16 * uAmount) + vec3(0.5);

        float stripeNoise = hash(warped * vec2(0.5, 1.0) + vec2(1.0, 3.0 + uTime * 8.0));
        float stripes = ramp(fract(warped.y * 4.0 + uTime * 0.5 + sin(uTime + sin(uTime * 0.63))), 0.5, 0.6) * stripeNoise;
        float scan = fract(warped.y * 36.0 + uTime * 1.6);
        color += vec3(0.06, 0.12, 0.06) * stripes * uAmount;
        color *= 1.0 + (scan - 0.5) * 0.055 * uAmount;

        float fineNoise = hash(floor(warped * uResolution * 0.72) + vec2(uTime * 83.0, uTime * 31.0));
        float snow = step(0.965 - 0.025 * uAmount, fineNoise) * hash(warped * uResolution + uTime * 19.0);
        color += vec3(snow) * 0.36 * uAmount;
        color += (fineNoise - 0.5) * 0.055 * uAmount;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    this.shader = pc.ShaderUtils.createShader(graphicsDevice, {
      uniqueName: "BodycamPostEffect",
      attributes: { aPosition: pc.SEMANTIC_POSITION },
      vertexGLSL: pc.PostEffect.quadVertexShader,
      fragmentGLSL,
    });
  }

  render(inputTarget: pc.RenderTarget, outputTarget: pc.RenderTarget | null, rect?: pc.Vec4): void {
    this.resolution[0] = this.device.width;
    this.resolution[1] = this.device.height;
    const scope = this.device.scope;
    scope.resolve("uColorBuffer").setValue(inputTarget.colorBuffer);
    scope.resolve("uResolution").setValue(this.resolution);
    scope.resolve("uAmount").setValue(this.amount);
    scope.resolve("uTime").setValue(this.time);
    this.drawQuad(outputTarget, this.shader, rect);
  }
}

const SETTINGS_KEY = "gkw-roomtour-settings";
const SPLAT_CACHE_NAME = "gkw-roomtour-splats-v2";
const SPLAT_ZIP_MAGIC = 0x504b0304;
const CHASE_START_INTERACT_ID = "__chase_start__";
const SPLAT_RESOURCE_BYTES: Record<string, number> = {
  "/content/splats/biba-anechoic-chamber.high.sog": 47067265,
  "/content/splats/biba-anechoic-chamber.low.sog": 14751506,
  "/content/splats/biba-anechoic-chamber.medium.sog": 30004164,
  "/content/splats/biba-office.high.sog": 89943978,
  "/content/splats/biba-office.low.sog": 14910531,
  "/content/splats/biba-office.medium.sog": 29886050,
  "/content/splats/biba-studio.high.sog": 107217123,
  "/content/splats/biba-studio.low.sog": 14761012,
  "/content/splats/biba-studio.medium.sog": 29771813,
  "/content/splats/gkw-lab.high.sog": 93215703,
  "/content/splats/gkw-lab.low.sog": 14909643,
  "/content/splats/gkw-lab.medium.sog": 30023057,
  "/content/splats/gkw-studio.high.sog": 107278023,
  "/content/splats/gkw-studio.low.sog": 14748151,
  "/content/splats/gkw-studio.medium.sog": 29599533,
  "/content/splats/piao-office.high.sog": 78519122,
  "/content/splats/piao-office.low.sog": 14886736,
  "/content/splats/piao-office.medium.sog": 30055059,
  "/content/splats/public-area.high.sog": 106992673,
  "/content/splats/public-area.low.sog": 14675970,
  "/content/splats/public-area.medium.sog": 29634344,
  "/content/splats/server-room.high.sog": 43642858,
  "/content/splats/server-room.low.sog": 15022410,
  "/content/splats/server-room.medium.sog": 30008729,
  "/content/splats/yunfei-office.high.sog": 70923403,
  "/content/splats/yunfei-office.low.sog": 14308807,
  "/content/splats/yunfei-office.medium.sog": 28324912,
  "/content/splats/zhuwang-office.high.sog": 72436708,
  "/content/splats/zhuwang-office.low.sog": 14865402,
  "/content/splats/zhuwang-office.medium.sog": 29826949,
};
type RenderQuality = "low" | "medium" | "high";
type Sensitivity = number;
type MinimapState = { roomId: string; x: number; z: number; yaw: number };
const SENSITIVITY_MIN = 0.06;
const SENSITIVITY_DEFAULT = DEFAULT_LOOK_SENSITIVITY;
const SENSITIVITY_MAX = 0.24;
const LEGACY_SENSITIVITY_VALUES: Record<"low" | "normal" | "high", number> = { low: SENSITIVITY_MIN, normal: SENSITIVITY_DEFAULT, high: SENSITIVITY_MAX };
const MOUSE_LOOK_MAX_DELTA = 36;
const MOUSE_LOOK_SPIKE_DELTA = 220;

const tempForward = new pc.Vec3();
const tempRight = new pc.Vec3();
const tempDelta = new pc.Vec3();
const tempCandidate = new pc.Vec3();
const tempDoorDirection = new pc.Vec3();
const tempScreen = new pc.Vec3();
const tempTargetPosition = new pc.Vec3();
const tempOcclusionStart = new pc.Vec3();
const tempOcclusionEnd = new pc.Vec3();
const tempXrOrigin = new pc.Vec3();
const tempXrDirection = new pc.Vec3();
const tempXrTeleport = new pc.Vec3();
const tempXrHitPoint = new pc.Vec3();
const tempXrRay = new pc.Ray();
const tempXrDoorBox = new pc.BoundingBox();
const tmpPlayerAabb = { min: new pc.Vec3(), max: new pc.Vec3() };

type LoadingProgress = {
  active: boolean;
  name: string;
  sizeText: string;
  percent: number;
  percentText: string;
  speedText: string;
};

function vec(value: readonly number[] | number[]): pc.Vec3 {
  return new pc.Vec3(value[0], value[1], value[2]);
}

function normalizeVec(value: pc.Vec3): pc.Vec3 {
  if (value.lengthSq() < 0.0001) return new pc.Vec3(0, 0, 1);
  return value.normalize();
}

function colorFromHex(hex: string): pc.Color {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean, 16);
  return new pc.Color(((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatCoordinate(value: number): string {
  return value.toFixed(2);
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "未知大小";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 10 || unit === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url: string): Promise<any> {
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${url} ${response.status}`);
  return response.json();
}

async function assetExists(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-cache",
      headers: { Range: "bytes=0-15" },
    });
    if (!response.ok) return false;
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("text/html")) return false;
    const buffer = await response.arrayBuffer();
    return buffer.byteLength > 0;
  } catch {
    return false;
  }
}

function getSplatCacheKey(url: string): string {
  return new URL(url, window.location.origin).toString();
}

export function useGame(canvasRef: Ref<HTMLCanvasElement | null>) {
  const roomTitle = ref("Loading");
  const roomState = ref("Loading");
  const resourceTier = ref("...");
  const toastMessage = ref("");
  const toastVisible = ref(false);
  const toastError = ref(false);
  const assetNotice = ref("");
  const assetNoticeVisible = ref(false);
  const debugCoordText = ref("");
  const debugCoordVisible = ref(false);
  const loadingProgress = ref<LoadingProgress>({
    active: false,
    name: "",
    sizeText: "",
    percent: 0,
    percentText: "0%",
    speedText: "",
  });
  const fadeVisible = ref(false);
  const startVisible = ref(false);
  const interactVisible = ref(false);
  const interactLabel = ref("进入房间");
  const isKeyboardPrompt = ref(DESKTOP_CONTROLS);
  const minigameActive = ref(false);
  const minigameMode = ref("");
  const minigameKills = ref("KILLS 0/10");
  const minigameAmmo = ref("SHELL 10");
  const bossHealthPercent = ref(100);
  const bossName = ref("");
  const minigamePhase = ref<1 | 2>(1);
  const minigameTimer = ref("00:00");
  const minigameLost = ref(false);
  const minigameWon = ref(false);
  const minigameTotalTime = ref("");
  const isCrouching = ref(false);
  const hasStarted = ref(false);
  const menuOpen = ref(false);
  const renderQuality = ref<RenderQuality>(loadQualitySetting());
  const lookSensitivity = ref<Sensitivity>(loadSensitivitySetting());
  const muzzleFlashEnabled = ref(loadMuzzleFlashSetting());
  const centerDotEnabled = ref(loadCenterDotSetting());
  const minimapEnabled = ref(loadMinimapSetting());
  const minimapState = ref<MinimapState | null>(null);
  const debugModeEnabled = ref(loadDebugModeSetting());
  const debugMinigameEnabled = ref(loadDebugMinigameSetting());
  const debugStatsText = ref("");
  const exhibitPromptVisible = ref(false);
  const exhibitPromptLabel = ref("");
  const exhibitDescVisible = ref(false);
  const exhibitDescTitle = ref("");
  const exhibitDescTime = ref("");
  const exhibitDescText = ref("");
  const exhibitDescImage = ref<string | string[]>("");
  const exhibitDescUrl = ref("");
  const xrSupported = ref(false);
  const xrAvailable = ref(false);
  const xrActive = ref(false);
  const xrStatus = ref("");

  let app: pc.Application;
  let playerRoot: pc.Entity;
  let camera: pc.Entity;
  let doorPromptsEl: HTMLDivElement | null = null;
  let minigameTargetsEl: HTMLElement | null = null;
  let minigameWeaponEl: HTMLCanvasElement | null = null;
  let minigameOverlayEl: HTMLElement | null = null;
  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let playerHitTimer: ReturnType<typeof setTimeout> | null = null;
  let minigameTimerInterval: ReturnType<typeof setInterval> | null = null;
  let bossMusic: HTMLAudioElement | null = null;
  let bodycamEffect: BodycamPostEffect | null = null;
  let debugFpsFrames = 0;
  let debugFpsElapsed = 0;
  let chaseBoundsCache: { roomId: string | null; minX: number; maxX: number; minZ: number; maxZ: number } | null = null;
  let chaseSpritesPreloaded = false;
  let chaseSpriteCache: HTMLImageElement[] = [];
  let ignoreNextMouseLook = true;
  let xrLowFrameTime = 0;
  let xrQualityFallbackPending = false;

  const state: GameState = {
    config: null,
    roomsById: new Map(),
    unrealRoomsById: new Map(),
    tier: "high",
    currentRoom: null,
    currentRoomEntity: null,
    currentSplatAsset: null,
    colliders: [],
    usesBoundsCollisionFallback: false,
    doorTriggers: [],
    activeDoor: null,
    presentedDoorId: null,
    nearbyDoorIds: new Set(),
    isTransitioning: false,
    hasStarted: false,
    floorTop: 0,
    isCrouching: false,
    keyboardCrouching: false,
    touchCrouching: false,
    crouchTransition: null,
    position: new pc.Vec3(0, PLAYER_EYE_HEIGHT, 0),
    yaw: 0,
    pitch: 0,
    keyboardMove: { x: 0, z: 0 },
    touchMove: { x: 0, z: 0 },
    inputMove: { x: 0, z: 0 },
    touchLook: { dx: 0, dy: 0 },
    touchLookInertia: { vx: 0, vy: 0 },
      minigame: {
        active: false,
        mode: null,
        completedRooms: new Set(),
        config: null,
        roomId: null,
        phase: 1,
        kills: 0,
        spawned: 0,
        total: 0,
        nextTargetId: 0,
        fireCooldown: 0,
        weaponKick: 0,
        flightBounds: null,
        targets: [],
        bossHealth: 0,
        bossMaxHealth: BOSS_HP,
        bossTarget: null,
        bossSpawnTimer: 0,
        totalPigsKilled: 0,
        startTime: 0,
        lost: false,
        won: false,
        totalTime: 0,
        chase: {
          playerHealth: PLAYER_MAX_HP,
          playerMaxHealth: PLAYER_MAX_HP,
          currentWeapon: "pistol",
          ammo: {
            pistol: Number.POSITIVE_INFINITY,
            rifle: 0,
            shotgun: 0,
          },
          pickups: [],
          startTrigger: null,
          enemy: null,
          pickupSeq: 0,
          pickupCenterX: Number.NaN,
          pickupCenterZ: Number.NaN,
          hurtCooldown: 0,
        },
      },
  };

  function detectTier(config: RoomManifest): string {
    const coarsePointer = matchMedia("(pointer: coarse)").matches;
    const narrow = window.innerWidth < 820;
    const lowMemory = (navigator as any).deviceMemory && (navigator as any).deviceMemory <= 4;
    if (coarsePointer || narrow || lowMemory) return "medium";
    return config.tiers?.high ? "high" : Object.keys(config.tiers)[0];
  }

  function resolveRadialSorting(tier: any): boolean {
    if (DEBUG_SPLAT_SORT_MODE === "radial") return true;
    if (DEBUG_SPLAT_SORT_MODE === "directional") return false;
    return tier.radialSorting ?? false;
  }

  function configureTier(tier: any): void {
    if (!tier) return;
    app.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, tier.maxPixelRatio ?? 1.5);
    if ((app.scene as any).gsplat) {
      (app.scene as any).gsplat.radialSorting = resolveRadialSorting(tier);
      if (Number.isFinite(tier.splatBudget)) {
        (app.scene as any).gsplat.splatBudget = tier.splatBudget;
        (app.scene as any).gsplat.cooldownTicks = 0;
        (app.scene as any).gsplat.lodUnderfillLimit = state.tier === "high" ? 1 : 2;
        (app.scene as any).gsplat.lodBehindPenalty = state.tier === "high" ? 2 : 3;
      }
    }
  }

  function currentEyeHeight(): number {
    return state.isCrouching ? CROUCH_EYE_HEIGHT : PLAYER_EYE_HEIGHT;
  }

  function isMinigameActive(): boolean {
    return state.minigame.active;
  }

  function isShooterMinigameActive(): boolean {
    return state.minigame.active && state.minigame.config?.type === "pig-shooter";
  }

  function isChaseMinigameActive(): boolean {
    return state.minigame.active && state.minigame.config?.type === "pig-king-chase";
  }

  function isChaseTriggerArmed(): boolean {
    return !state.minigame.active && state.minigame.config?.type === "pig-king-chase" && !!state.minigame.chase.startTrigger;
  }

  function preloadChaseSprites(): void {
    if (chaseSpritesPreloaded) return;
    chaseSpritesPreloaded = true;
    chaseSpriteCache = [];
    for (const src of CHASE_ALL_FRAMES) {
      const image = new Image();
      image.decoding = "async";
      image.src = src;
      chaseSpriteCache.push(image);
      void image.decode?.().catch(() => undefined);
    }
  }

  function getCameraForward(target: pc.Vec3): pc.Vec3 {
    if (xrActive.value && camera) {
      return target.copy(camera.forward).normalize();
    }
    const yawRad = state.yaw * pc.math.DEG_TO_RAD;
    const pitchRad = state.pitch * pc.math.DEG_TO_RAD;
    target.set(
      -Math.sin(yawRad) * Math.cos(pitchRad),
      Math.sin(pitchRad),
      -Math.cos(yawRad) * Math.cos(pitchRad),
    );
    return target.normalize();
  }

  function horizontalDistance(a: pc.Vec3, b: pc.Vec3): number {
    return Math.hypot(a.x - b.x, a.z - b.z);
  }

  function containsHorizontalPoint(collider: NormalizedCollider, x: number, z: number): boolean {
    const dx = x - collider.center.x;
    const dz = z - collider.center.z;
    const cosine = collider.cosine ?? Math.cos((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const sine = collider.sine ?? Math.sin((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const halfX = collider.halfX ?? collider.size!.x / 2;
    const halfZ = collider.halfZ ?? collider.size!.z / 2;
    const localX = cosine * dx - sine * dz;
    const localZ = sine * dx + cosine * dz;
    return Math.abs(localX) <= halfX && Math.abs(localZ) <= halfZ;
  }

  function resolveFloorTop(position: readonly number[]): number {
    const referenceY: number = position[1] ?? Number.POSITIVE_INFINITY;
    let supportingFloor: NormalizedCollider | null = null;
    let supportingArea = -1;

    for (const collider of state.colliders) {
      if (collider.type !== "box" || !containsHorizontalPoint(collider, position[0], position[2])) continue;
      const top = collider.center.y + collider.size!.y / 2;
      if (top > referenceY + PLAYER_FOOT_CLEARANCE) continue;
      const area = collider.size!.x * collider.size!.z;
      if (area > supportingArea) {
        supportingFloor = collider;
        supportingArea = area;
      }
    }

    if (supportingFloor) return supportingFloor.center.y + supportingFloor.size!.y / 2;
    return state.currentRoom?.bounds?.min?.[1] ?? 0;
  }

  function intersectsPlayerCollider(position: pc.Vec3, collider: NormalizedCollider): boolean {
    const playerMinY = state.floorTop + PLAYER_FOOT_CLEARANCE;
    const playerMaxY = position.y + PLAYER_COLLISION_ABOVE_CAMERA;
    const colliderMinY = collider.minY ?? (collider.type === "cylinder" ? collider.center.y - collider.height! / 2 : collider.center.y - collider.size!.y / 2);
    const colliderMaxY = collider.maxY ?? (collider.type === "cylinder" ? collider.center.y + collider.height! / 2 : collider.center.y + collider.size!.y / 2);
    if (playerMinY > colliderMaxY || playerMaxY < colliderMinY) return false;

    const dx = position.x - collider.center.x;
    const dz = position.z - collider.center.z;
    if (collider.type === "cylinder") {
      return Math.hypot(dx, dz) <= PLAYER_RADIUS + collider.radius!;
    }

    const cosine = collider.cosine ?? Math.cos((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const sine = collider.sine ?? Math.sin((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const halfX = collider.halfX ?? collider.size!.x / 2;
    const halfZ = collider.halfZ ?? collider.size!.z / 2;
    const localX = cosine * dx - sine * dz;
    const localZ = sine * dx + cosine * dz;
    const nearestX = clamp(localX, -halfX, halfX);
    const nearestZ = clamp(localZ, -halfZ, halfZ);
    return Math.hypot(localX - nearestX, localZ - nearestZ) <= PLAYER_RADIUS;
  }

  function intersectsPigCollider(position: pc.Vec3, collider: NormalizedCollider): boolean {
    if (collider.type === "cylinder") {
      const nearestY = clamp(position.y, collider.center.y - collider.height! / 2, collider.center.y + collider.height! / 2);
      const horizontalDist = Math.hypot(position.x - collider.center.x, position.z - collider.center.z);
      const outsideHorizontal = Math.max(0, horizontalDist - collider.radius!);
      const outsideY = position.y - nearestY;
      return Math.hypot(outsideHorizontal, outsideY) <= PIG_SHOOTER_COLLISION_RADIUS;
    }

    const dx = position.x - collider.center.x;
    const dy = position.y - collider.center.y;
    const dz = position.z - collider.center.z;
    const cosine = collider.cosine ?? Math.cos((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const sine = collider.sine ?? Math.sin((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const halfX = collider.halfX ?? collider.size!.x / 2;
    const halfY = collider.halfY ?? collider.size!.y / 2;
    const halfZ = collider.halfZ ?? collider.size!.z / 2;
    const localX = cosine * dx - sine * dz;
    const localZ = sine * dx + cosine * dz;
    const nearestX = clamp(localX, -halfX, halfX);
    const nearestY = clamp(dy, -halfY, halfY);
    const nearestZ = clamp(localZ, -halfZ, halfZ);
    return Math.hypot(localX - nearestX, dy - nearestY, localZ - nearestZ) <= PIG_SHOOTER_COLLISION_RADIUS;
  }

  function collidesAt(position: pc.Vec3): boolean {
    return state.colliders.some((collider) => intersectsPlayerCollider(position, collider));
  }

  function pigCollidesAt(position: pc.Vec3): boolean {
    return state.colliders.some((collider) => intersectsPigCollider(position, collider));
  }

  function playerAabb(pos: pc.Vec3): { min: pc.Vec3; max: pc.Vec3 } {
    tmpPlayerAabb.min.set(pos.x - PLAYER_RADIUS, state.floorTop + PLAYER_FOOT_CLEARANCE, pos.z - PLAYER_RADIUS);
    tmpPlayerAabb.max.set(pos.x + PLAYER_RADIUS, pos.y + PLAYER_COLLISION_ABOVE_CAMERA, pos.z + PLAYER_RADIUS);
    return tmpPlayerAabb;
  }

  function toAabb(box: RawDoor): { min: pc.Vec3; max: pc.Vec3 } {
    const center = vec(box.center ?? [0, 1, 0]);
    const size = vec(box.size ?? [1, 1, 1]);
    return {
      min: new pc.Vec3(center.x - size.x / 2, center.y - size.y / 2, center.z - size.z / 2),
      max: new pc.Vec3(center.x + size.x / 2, center.y + size.y / 2, center.z + size.z / 2),
    };
  }

  function intersectsAabb(a: { min: pc.Vec3; max: pc.Vec3 }, b: { min: pc.Vec3; max: pc.Vec3 }): boolean {
    return (
      a.min.x <= b.max.x &&
      a.max.x >= b.min.x &&
      a.min.y <= b.max.y &&
      a.max.y >= b.min.y &&
      a.min.z <= b.max.z &&
      a.max.z >= b.min.z
    );
  }

  function updateCameraTransform(): void {
    if (!playerRoot || !camera) return;
    playerRoot.setPosition(state.position.x, state.floorTop, state.position.z);
    playerRoot.setEulerAngles(0, state.yaw, 0);
    if (xrActive.value) {
      camera.setLocalPosition(0, 0, 0);
      camera.setLocalEulerAngles(0, 0, 0);
      return;
    }
    camera.setLocalPosition(0, state.position.y - state.floorTop, 0);
    camera.setLocalEulerAngles(state.pitch, 0, 0);
  }

  function updateDebugCoordinate(): void {
    if (!DEBUG_COORDINATE) return;
    debugCoordText.value = `X ${formatCoordinate(state.position.x)}  Y ${formatCoordinate(state.position.y)}  Z ${formatCoordinate(state.position.z)}`;
  }

  function updateDebugStats(dt: number): void {
    if (!debugModeEnabled.value) {
      if (debugStatsText.value) debugStatsText.value = "";
      debugFpsFrames = 0;
      debugFpsElapsed = 0;
      return;
    }

    debugFpsFrames += 1;
    debugFpsElapsed += dt;
    if (debugFpsElapsed < 0.25) return;

    const canvas = canvasRef.value;
    const width = Math.round((app.graphicsDevice as any)?.width ?? canvas?.width ?? 0);
    const height = Math.round((app.graphicsDevice as any)?.height ?? canvas?.height ?? 0);
    const fps = Math.round(debugFpsFrames / Math.max(debugFpsElapsed, 0.001));
    debugStatsText.value = `${width}x${height} · ${fps} FPS`;
    debugFpsFrames = 0;
    debugFpsElapsed = 0;
  }

  function updateMinimapState(): void {
    if (!state.currentRoom) {
      if (minimapState.value) minimapState.value = null;
      return;
    }

    const previous = minimapState.value;
    const next = {
      roomId: state.currentRoom.id,
      x: state.position.x,
      z: state.position.z,
      yaw: state.yaw,
    };
    if (
      previous &&
      previous.roomId === next.roomId &&
      Math.abs(previous.x - next.x) < 0.01 &&
      Math.abs(previous.z - next.z) < 0.01 &&
      Math.abs(previous.yaw - next.yaw) < 0.25
    ) {
      return;
    }
    minimapState.value = next;
  }

  function updateBodycamShader(dt: number): void {
    if (!bodycamEffect) return;
    const target = isChaseMinigameActive() ? 1 : 0;
    const blend = Math.min(1, dt * 7);
    bodycamEffect.amount += (target - bodycamEffect.amount) * blend;
    if (Math.abs(bodycamEffect.amount - target) < 0.002) bodycamEffect.amount = target;
    bodycamEffect.time += dt;
  }

  function setStatus(text: string): void {
    roomState.value = text || "";
  }

  function setResourceTier(tier: string): void {
    resourceTier.value = tier;
  }

  function setFade(visible: boolean): void {
    fadeVisible.value = visible;
    if (!visible) resetLoadingProgress();
  }

  function showToast(message: string, isError: boolean = false): void {
    toastMessage.value = message;
    toastError.value = isError;
    toastVisible.value = true;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastVisible.value = false;
    }, isError ? 6000 : 3600);
  }

  function setAssetNotice(message: string): void {
    assetNotice.value = message;
    assetNoticeVisible.value = !!message;
  }

  function resetLoadingProgress(): void {
    loadingProgress.value = {
      active: false,
      name: "",
      sizeText: "",
      percent: 0,
      percentText: "0%",
      speedText: "",
    };
  }

  function updateLoadingProgress(url: string, loaded: number, total: number, startedAt: number): void {
    const fallbackTotal = SPLAT_RESOURCE_BYTES[url] ?? SPLAT_RESOURCE_BYTES[decodeURI(url)];
    const totalBytes = total > 0 ? total : fallbackTotal ?? 0;
    const hasTotal = totalBytes > 0;
    const loadedBytes = hasTotal ? Math.min(loaded, totalBytes) : loaded;
    const percent = hasTotal ? clamp((loadedBytes / totalBytes) * 100, 0, 100) : 0;
    const elapsedSeconds = Math.max((performance.now() - startedAt) / 1000, 0.001);
    const speed = loadedBytes / elapsedSeconds;
    loadingProgress.value = {
      active: true,
      name: decodeURIComponent(url.split("/").pop() || url),
      sizeText: hasTotal ? `${formatBytes(loadedBytes)} / ${formatBytes(totalBytes)}` : `${formatBytes(loadedBytes)} / Unknown`,
      percent,
      percentText: hasTotal ? `${Math.floor(percent)}%` : "Downloading",
      speedText: `${formatBytes(speed)}/s`,
    };
  }

  function requestPointerLock(): void {
    if (xrActive.value) return;
    if (!state.hasStarted || startVisible.value || menuOpen.value) return;
    if (!isPointerLocked() && DESKTOP_CONTROLS && app.mouse) {
      app.mouse.enablePointerLock();
    }
  }

  function isPointerLocked(): boolean {
    return pc.Mouse.isPointerLocked() || document.pointerLockElement === canvasRef.value;
  }

  function exitPointerLock(): void {
    ignoreNextMouseLook = true;
    if (document.pointerLockElement) document.exitPointerLock();
  }

  function applyTouchLookDelta(dx: number, dy: number): void {
    const sensitivity = lookSensitivity.value * 3;
    state.yaw -= Math.max(-50, Math.min(50, dx)) * sensitivity;
    state.pitch = clamp(state.pitch - dy * sensitivity, -82, 82);
  }

  function consumeTouchLook(dt: number): void {
    if (xrActive.value) {
      state.touchLook.dx = 0;
      state.touchLook.dy = 0;
      clearTouchLookInertia();
      return;
    }
    if (state.touchLook.dx || state.touchLook.dy) {
      applyTouchLookDelta(state.touchLook.dx, state.touchLook.dy);
      state.touchLook.dx = 0;
      state.touchLook.dy = 0;
    }

    const inertiaSpeed = Math.hypot(state.touchLookInertia.vx, state.touchLookInertia.vy);
    if (inertiaSpeed <= TOUCH_LOOK_INERTIA_MIN_SPEED) {
      state.touchLookInertia.vx = 0;
      state.touchLookInertia.vy = 0;
      return;
    }

    const frameTime = Math.min(dt, 1 / 30);
    applyTouchLookDelta(state.touchLookInertia.vx * frameTime, state.touchLookInertia.vy * frameTime);
    const decay = Math.exp(-TOUCH_LOOK_INERTIA_DECAY * frameTime);
    state.touchLookInertia.vx *= decay;
    state.touchLookInertia.vy *= decay;
  }

  function combineMoveInput(): void {
    state.inputMove.x = clamp(state.keyboardMove.x + state.touchMove.x, -1, 1);
    state.inputMove.z = clamp(state.keyboardMove.z + state.touchMove.z, -1, 1);
  }

  function clearMoveInput(): void {
    state.keyboardMove.x = 0;
    state.keyboardMove.z = 0;
    state.touchMove.x = 0;
    state.touchMove.z = 0;
    state.inputMove.x = 0;
    state.inputMove.z = 0;
  }

  function moveWithCollision(dx: number, dz: number): void {
    if (dx !== 0) {
      tempCandidate.copy(state.position);
      tempCandidate.x += dx;
      if (!collidesAt(tempCandidate)) state.position.x = tempCandidate.x;
    }
    if (dz !== 0) {
      tempCandidate.copy(state.position);
      tempCandidate.z += dz;
      if (!collidesAt(tempCandidate)) state.position.z = tempCandidate.z;
    }
    if (state.usesBoundsCollisionFallback && state.currentRoom?.bounds) {
      const min = state.currentRoom.bounds.min;
      const max = state.currentRoom.bounds.max;
      state.position.x = clamp(state.position.x, min[0] + PLAYER_RADIUS, max[0] - PLAYER_RADIUS);
      state.position.z = clamp(state.position.z, min[2] + PLAYER_RADIUS, max[2] - PLAYER_RADIUS);
    }
  }

  function integrateMovement(dt: number): void {
    const length = Math.hypot(state.inputMove.x, state.inputMove.z);
    if (length < 0.01) return;

    const speed = WALK_SPEED;
    const moveX = state.inputMove.x / Math.max(1, length);
    const moveZ = state.inputMove.z / Math.max(1, length);
    const yawRad = state.yaw * pc.math.DEG_TO_RAD;

    tempForward.set(-Math.sin(yawRad), 0, -Math.cos(yawRad));
    tempRight.set(Math.cos(yawRad), 0, -Math.sin(yawRad));
    tempDelta
      .copy(tempForward)
      .mulScalar(moveZ)
      .add(tempRight.mulScalar(moveX))
      .mulScalar(speed * dt);

    moveWithCollision(tempDelta.x, tempDelta.z);
  }

  function updateKeyboardMove(): void {
    const keyboard = app.keyboard;
    if (!keyboard) return;
    let x = 0;
    let z = 0;
    if (keyboard.isPressed(pc.KEY_A) || keyboard.isPressed(pc.KEY_LEFT)) x -= 1;
    if (keyboard.isPressed(pc.KEY_D) || keyboard.isPressed(pc.KEY_RIGHT)) x += 1;
    if (keyboard.isPressed(pc.KEY_W) || keyboard.isPressed(pc.KEY_UP)) z += 1;
    if (keyboard.isPressed(pc.KEY_S) || keyboard.isPressed(pc.KEY_DOWN)) z -= 1;
    state.keyboardMove.x = x;
    state.keyboardMove.z = z;
    combineMoveInput();
  }

  function setCrouching(shouldCrouch: boolean): void {
    if (state.isCrouching === shouldCrouch) return;
    tempCandidate.copy(state.position);
    tempCandidate.y = state.floorTop + (shouldCrouch ? CROUCH_EYE_HEIGHT : PLAYER_EYE_HEIGHT);
    if (!shouldCrouch && collidesAt(tempCandidate)) return;
    state.isCrouching = shouldCrouch;
    state.crouchTransition = {
      elapsed: 0,
      from: state.position.y,
      to: tempCandidate.y,
    };
    isCrouching.value = shouldCrouch;
  }

  function updateCrouch(): void {
    if (app.keyboard && app.keyboard.wasPressed(pc.KEY_SHIFT)) {
      state.keyboardCrouching = !state.keyboardCrouching;
    }
    setCrouching(state.keyboardCrouching || state.touchCrouching);
  }

  function updateCrouchTransition(dt: number): void {
    if (!state.crouchTransition) return;
    state.crouchTransition.elapsed = Math.min(state.crouchTransition.elapsed + dt, CROUCH_TRANSITION_DURATION);
    const t = state.crouchTransition.elapsed / CROUCH_TRANSITION_DURATION;
    const eased = t * t * (3 - 2 * t);
    state.position.y = pc.math.lerp(state.crouchTransition.from, state.crouchTransition.to, eased);
    if (t >= 1) {
      state.position.y = state.crouchTransition.to;
      state.crouchTransition = null;
    }
  }

  function isLookingAtDoor(door: NormalizedDoor): boolean {
    getCameraForward(tempForward);
    tempDoorDirection.copy(door.promptCenter).sub(state.position);
    tempDoorDirection.y = 0;
    if (tempDoorDirection.lengthSq() < 0.0001) return true;
    tempDoorDirection.normalize();
    tempForward.y = 0;
    tempForward.normalize();
    const dotToCenter = tempForward.dot(tempDoorDirection);
    const threshold = Math.cos((door.lookAngle ?? DEFAULT_LOOK_ANGLE) * pc.math.DEG_TO_RAD);
    return dotToCenter >= threshold;
  }

  function updateInteractButton(): void {
    const door = !state.isTransitioning && !isMinigameActive() ? state.activeDoor : null;
    const doorId = door?.id ?? null;
    if (state.presentedDoorId === doorId) return;
    state.presentedDoorId = doorId;
    if (!door) {
      interactVisible.value = false;
      return;
    }
    const target = state.roomsById.get(door.targetRoom);
    const destination = target?.title ?? door.label ?? door.targetRoom;
    interactLabel.value = DESKTOP_CONTROLS ? `按 E 键进入 ${destination}` : `进入 ${destination}`;
    isKeyboardPrompt.value = DESKTOP_CONTROLS;
    interactVisible.value = true;
  }

  function activateDoor(): void {
    if (state.activeDoor && !state.isTransitioning && !isMinigameActive()) {
      loadRoom(state.activeDoor.targetRoom, state.activeDoor.spawn);
    }
  }

  function updateDoorState(): void {
    const player = playerAabb(state.position);
    state.nearbyDoorIds.clear();
    let active: NormalizedDoor | null = null;

    for (const door of state.doorTriggers) {
      const distance = horizontalDistance(state.position, door.promptCenter);
      if (distance <= door.promptRadius) {
        state.nearbyDoorIds.add(door.id);
      }
      if (!active && intersectsAabb(player, door.aabb) && isLookingAtDoor(door)) {
        active = door;
      }
    }

    state.activeDoor = active;
    updateInteractButton();
  }

  function updateDoorPrompts(dt: number): void {
    const canvas = canvasRef.value;
    if (!canvas) return;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    getCameraForward(tempForward);

    for (const d of state.doorTriggers) {
      const el = d.promptElement;
      if (!el) continue;
      const show = state.nearbyDoorIds.has(d.id);
      const tt = show ? DOOR_PROMPT_SHOW_TIME : DOOR_PROMPT_HIDE_TIME;
      d.promptVisibility = pc.math.lerp(d.promptVisibility, show ? 1 : 0, 1 - Math.exp(-dt / tt));
      if (show && d.promptVisibility > 0.99) d.promptVisibility = 1;
      if (!show && d.promptVisibility < 0.01) {
        d.promptVisibility = 0;
        if (!d.promptHidden) { el.classList.add("hidden"); d.promptHidden = true; }
        continue;
      }
      const reveal = d.promptVisibility * d.promptVisibility * (3 - 2 * d.promptVisibility);
      tempDoorDirection.copy(d.promptCenter).sub(state.position);
      const viewDepth = tempDoorDirection.dot(tempForward);
      camera.camera!.worldToScreen(d.promptCenter, tempScreen);
      const onScreen = viewDepth > 0.05 && tempScreen.x > -DOOR_PROMPT_SCREEN_PIXELS && tempScreen.x < width + DOOR_PROMPT_SCREEN_PIXELS && tempScreen.y > -DOOR_PROMPT_SCREEN_PIXELS && tempScreen.y < height + DOOR_PROMPT_SCREEN_PIXELS;
      if (d.promptHidden === onScreen) { el.classList.toggle("hidden", !onScreen); d.promptHidden = !onScreen; }
      if (!onScreen) continue;
      const x = Math.round(tempScreen.x * dpr) / dpr;
      const y = Math.round(tempScreen.y * dpr) / dpr;
      const es = 0.84 + reveal * 0.16;
      if (d.promptX !== x) { el.style.left = x + "px"; d.promptX = x; }
      if (d.promptY !== y) { el.style.top = y + "px"; d.promptY = y; }
      if (d.promptOpacity !== reveal) { el.style.opacity = String(reveal); d.promptOpacity = reveal; }
      if (d.promptScale !== es) { el.style.transform = "translate(-50%, -50%) scale(" + es + ")"; d.promptScale = es; }
    }
  }

  function clearTouchLookInertia(): void {
    state.touchLookInertia.vx = 0;
    state.touchLookInertia.vy = 0;
  }

  function startTouchLookInertia(vx: number, vy: number): void {
    const speed = Math.hypot(vx, vy);
    if (speed <= TOUCH_LOOK_INERTIA_MIN_SPEED) {
      clearTouchLookInertia();
      return;
    }
    const scale = Math.min(speed, TOUCH_LOOK_INERTIA_MAX_SPEED) / speed;
    state.touchLookInertia.vx = vx * scale;
    state.touchLookInertia.vy = vy * scale;
  }

  function preventTouchGestureDefault(event: PointerEvent): void {
    if (event.pointerType === "touch") event.preventDefault();
  }

  function preventUiSelection(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest?.("input, textarea, [contenteditable='true']")) return;
    event.preventDefault();
  }

  function setupTouchControls(
    moveStickEl: HTMLElement | null,
    moveKnobEl: HTMLElement | null,
    crouchBtnEl: HTMLElement | null,
    startPromptEl: HTMLElement | null,
  ): void {
    if (!moveStickEl || !moveKnobEl || !crouchBtnEl) return;
    const canvas = canvasRef.value;
    if (!canvas) return;

    let movePointer: number | null = null;
    let lookPointer: number | null = null;
    let crouchPointer: number | null = null;
    let suppressNextCrouchClick = false;
    let lastLook: { x: number; y: number; time: number } | null = null;
    let lookVelocity = { x: 0, y: 0 };

    function updateMoveStick(event: PointerEvent): void {
      if (isShooterMinigameActive()) return;
      state.hasStarted = true;
      hasStarted.value = true;
      startVisible.value = false;
      const rect = moveStickEl!.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const radius = rect.width * 0.38;
      const dx = clamp(event.clientX - cx, -radius, radius);
      const dy = clamp(event.clientY - cy, -radius, radius);
      const distance = Math.min(radius, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);
      const knobX = Math.cos(angle) * distance;
      const knobY = Math.sin(angle) * distance;
      moveKnobEl!.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;
      state.touchMove.x = knobX / radius;
      state.touchMove.z = -knobY / radius;
      combineMoveInput();
    }

    function resetMoveStick(event: PointerEvent): void {
      if (event.pointerId !== movePointer) return;
      preventTouchGestureDefault(event);
      movePointer = null;
      state.touchMove.x = 0;
      state.touchMove.z = 0;
      combineMoveInput();
      moveKnobEl!.style.transform = "translate(-50%, -50%)";
    }

    moveStickEl.addEventListener("pointerdown", (event: Event) => {
      const pe = event as PointerEvent;
      if (isShooterMinigameActive()) return;
      preventTouchGestureDefault(pe);
      movePointer = pe.pointerId;
      moveStickEl!.setPointerCapture(movePointer);
      updateMoveStick(pe);
    });
    moveStickEl.addEventListener("pointermove", (event: Event) => {
      const pe = event as PointerEvent;
      if (pe.pointerId !== movePointer) return;
      preventTouchGestureDefault(pe);
      updateMoveStick(pe);
    });
    moveStickEl.addEventListener("pointerup", resetMoveStick);
    moveStickEl.addEventListener("pointercancel", resetMoveStick);

    canvas.addEventListener("pointerdown", (event: PointerEvent) => {
      if (event.pointerType !== "touch" || lookPointer !== null) return;
      preventTouchGestureDefault(event);
      clearTouchLookInertia();
      lookVelocity = { x: 0, y: 0 };
      lookPointer = event.pointerId;
      lastLook = { x: event.clientX, y: event.clientY, time: event.timeStamp || performance.now() };
      canvas.setPointerCapture(lookPointer);
      state.hasStarted = true;
      hasStarted.value = true;
      startVisible.value = false;
      if (isShooterMinigameActive()) shootMinigame();
    });
    canvas.addEventListener("pointermove", (event: PointerEvent) => {
      if (event.pointerId !== lookPointer || !lastLook) return;
      preventTouchGestureDefault(event);
      const dx = event.clientX - lastLook.x;
      const dy = event.clientY - lastLook.y;
      const time = event.timeStamp || performance.now();
      const elapsed = Math.max((time - lastLook.time) / 1000, 1 / 120);
      const instantVelocityX = dx / elapsed;
      const instantVelocityY = dy / elapsed;
      lookVelocity.x = lookVelocity.x * TOUCH_LOOK_VELOCITY_SMOOTHING + instantVelocityX * (1 - TOUCH_LOOK_VELOCITY_SMOOTHING);
      lookVelocity.y = lookVelocity.y * TOUCH_LOOK_VELOCITY_SMOOTHING + instantVelocityY * (1 - TOUCH_LOOK_VELOCITY_SMOOTHING);
      state.touchLook.dx += dx;
      state.touchLook.dy += dy;
      lastLook = { x: event.clientX, y: event.clientY, time };
    });
    canvas.addEventListener("pointerup", (event: PointerEvent) => {
      if (event.pointerId !== lookPointer) return;
      preventTouchGestureDefault(event);
      const releaseTime = event.timeStamp || performance.now();
      const releaseAge = lastLook ? Math.max((releaseTime - lastLook.time) / 1000, 0) : 0;
      const releaseDecay = Math.exp(-TOUCH_LOOK_INERTIA_DECAY * releaseAge);
      startTouchLookInertia(lookVelocity.x * releaseDecay, lookVelocity.y * releaseDecay);
      lookPointer = null;
      lastLook = null;
      lookVelocity = { x: 0, y: 0 };
    });
    canvas.addEventListener("pointercancel", (event: PointerEvent) => {
      if (event.pointerId !== lookPointer) return;
      preventTouchGestureDefault(event);
      clearTouchLookInertia();
      lookPointer = null;
      lastLook = null;
      lookVelocity = { x: 0, y: 0 };
    });

    function toggleTouchCrouch(): void {
      if (isShooterMinigameActive()) return;
      state.hasStarted = true;
      hasStarted.value = true;
      startVisible.value = false;
      state.touchCrouching = !state.touchCrouching;
      setCrouching(state.touchCrouching);
    }

    crouchBtnEl.addEventListener("pointerdown", (event: PointerEvent) => {
      preventTouchGestureDefault(event);
      if (crouchPointer !== null) return;
      crouchPointer = event.pointerId;
      suppressNextCrouchClick = true;
      crouchBtnEl.setPointerCapture?.(event.pointerId);
      toggleTouchCrouch();
    });
    const resetCrouchPointer = (event: PointerEvent): void => {
      if (event.pointerId !== crouchPointer) return;
      preventTouchGestureDefault(event);
      crouchPointer = null;
      try {
        crouchBtnEl.releasePointerCapture?.(event.pointerId);
      } catch { /* ignore stale mobile captures */ }
    };
    crouchBtnEl.addEventListener("pointerup", resetCrouchPointer);
    crouchBtnEl.addEventListener("pointercancel", resetCrouchPointer);
    crouchBtnEl.addEventListener("click", (event: Event) => {
      event.preventDefault();
      if (suppressNextCrouchClick) {
        suppressNextCrouchClick = false;
        return;
      }
      toggleTouchCrouch();
    });
  }

  function resetChaseState(): void {
    const chase = state.minigame.chase;
    chase.playerHealth = PLAYER_MAX_HP;
    chase.playerMaxHealth = PLAYER_MAX_HP;
    chase.currentWeapon = "pistol";
    chase.ammo.pistol = Number.POSITIVE_INFINITY;
    chase.ammo.rifle = 0;
    chase.ammo.shotgun = 0;
    chase.pickupSeq = 0;
    chase.pickupCenterX = Number.NaN;
    chase.pickupCenterZ = Number.NaN;
    chase.hurtCooldown = 0;
  }

  function clearChaseStartTrigger(): void {
    const trigger = state.minigame.chase.startTrigger;
    if (trigger) trigger.element.remove();
    state.minigame.chase.startTrigger = null;
  }

  function clearChasePickups(): void {
    for (const pickup of state.minigame.chase.pickups) {
      pickup.element.remove();
    }
    state.minigame.chase.pickups = [];
  }

  function clearChaseEnemy(): void {
    const enemy = state.minigame.chase.enemy;
    if (enemy) enemy.element.remove();
    state.minigame.chase.enemy = null;
  }

  function hasChaseArtifacts(): boolean {
    const chase = state.minigame.chase;
    return !!chase.startTrigger || !!chase.enemy || chase.pickups.length > 0;
  }

  function clearChaseArtifacts(): void {
    clearChaseStartTrigger();
    clearChasePickups();
    clearChaseEnemy();
  }

  function formatChaseAmmo(weapon: ChaseWeapon): string {
    if (weapon === "pistol") return "∞";
    return String(Math.max(0, state.minigame.chase.ammo[weapon]));
  }

  function updateChaseHud(): void {
    const chase = state.minigame.chase;
    const weapon = CHASE_WEAPON_STATS[chase.currentWeapon];
    minigameKills.value = `HP ${Math.max(0, chase.playerHealth)}/${chase.playerMaxHealth}`;
    minigameAmmo.value = `${weapon.label} ${formatChaseAmmo(chase.currentWeapon)}`;
    bossHealthPercent.value = (state.minigame.bossHealth / state.minigame.bossMaxHealth) * 100;
  }

  function configuredXZPosition(value: number[] | undefined, y: number): pc.Vec3 | null {
    if (!value || value.length < 2) return null;
    const z = value.length >= 3 ? value[2] : value[1];
    return new pc.Vec3(value[0], y, z);
  }

  function colliderAabbXZ(collider: NormalizedCollider): { minX: number; maxX: number; minZ: number; maxZ: number } {
    if (collider.type === "cylinder") {
      return {
        minX: collider.center.x - collider.radius!,
        maxX: collider.center.x + collider.radius!,
        minZ: collider.center.z - collider.radius!,
        maxZ: collider.center.z + collider.radius!,
      };
    }

    const halfX = collider.halfX ?? collider.size!.x / 2;
    const halfZ = collider.halfZ ?? collider.size!.z / 2;
    const cosine = Math.abs(collider.cosine ?? Math.cos((collider.yaw ?? 0) * pc.math.DEG_TO_RAD));
    const sine = Math.abs(collider.sine ?? Math.sin((collider.yaw ?? 0) * pc.math.DEG_TO_RAD));
    const extentX = cosine * halfX + sine * halfZ;
    const extentZ = sine * halfX + cosine * halfZ;
    return {
      minX: collider.center.x - extentX,
      maxX: collider.center.x + extentX,
      minZ: collider.center.z - extentZ,
      maxZ: collider.center.z + extentZ,
    };
  }

  function resolveChaseBounds(): { minX: number; maxX: number; minZ: number; maxZ: number } {
    const roomId = state.currentRoom?.id ?? null;
    if (chaseBoundsCache?.roomId === roomId) return chaseBoundsCache;

    const roomBounds = state.currentRoom?.bounds;
    if (
      roomBounds &&
      state.position.x >= roomBounds.min[0] - 0.5 &&
      state.position.x <= roomBounds.max[0] + 0.5 &&
      state.position.z >= roomBounds.min[2] - 0.5 &&
      state.position.z <= roomBounds.max[2] + 0.5
    ) {
      chaseBoundsCache = { roomId, minX: roomBounds.min[0], maxX: roomBounds.max[0], minZ: roomBounds.min[2], maxZ: roomBounds.max[2] };
      return chaseBoundsCache;
    }

    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minZ = Number.POSITIVE_INFINITY;
    let maxZ = Number.NEGATIVE_INFINITY;

    for (const collider of state.colliders) {
      const minY = collider.minY ?? collider.center.y - (collider.type === "box" ? collider.size!.y / 2 : collider.height! / 2);
      const maxY = collider.maxY ?? collider.center.y + (collider.type === "box" ? collider.size!.y / 2 : collider.height! / 2);
      if (maxY < state.floorTop + 0.7) continue;
      if (collider.type === "box" && collider.size!.y < 1.5 && collider.size!.x > 18 && collider.size!.z > 18) continue;
      const aabb = colliderAabbXZ(collider);
      minX = Math.min(minX, aabb.minX);
      maxX = Math.max(maxX, aabb.maxX);
      minZ = Math.min(minZ, aabb.minZ);
      maxZ = Math.max(maxZ, aabb.maxZ);
      void minY;
    }

    if (!Number.isFinite(minX)) {
      chaseBoundsCache = {
        roomId,
        minX: state.position.x - 12,
        maxX: state.position.x + 12,
        minZ: state.position.z - 12,
        maxZ: state.position.z + 12,
      };
      return chaseBoundsCache;
    }

    chaseBoundsCache = { roomId, minX: minX - 0.6, maxX: maxX + 0.6, minZ: minZ - 0.6, maxZ: maxZ + 0.6 };
    return chaseBoundsCache;
  }

  function isWithinRoomBounds(x: number, z: number, margin = PLAYER_RADIUS): boolean {
    const bounds = resolveChaseBounds();
    return (
      x >= bounds.minX + margin &&
      x <= bounds.maxX - margin &&
      z >= bounds.minZ + margin &&
      z <= bounds.maxZ - margin
    );
  }

  function isWalkableXZ(x: number, z: number): boolean {
    if (!isWithinRoomBounds(x, z)) return false;
    tempCandidate.set(x, state.floorTop + PLAYER_EYE_HEIGHT, z);
    return !collidesAt(tempCandidate);
  }

  function isChaseEnemyWalkableXZ(x: number, z: number): boolean {
    if (!isWithinRoomBounds(x, z, CHASE_ENEMY_COLLISION_RADIUS)) return false;
    return !isChaseNavBlockedAt(x, z);
  }

  function isChasePickupWalkableXZ(x: number, z: number): boolean {
    if (!isWithinRoomBounds(x, z, CHASE_PICKUP_RADIUS * 0.45)) return false;
    return !isChaseNavBlockedAt(x, z);
  }

  function isChaseNavCollider(collider: NormalizedCollider): boolean {
    if (collider.type !== "box") return true;
    const height = collider.size?.y ?? 0;
    const aabb = colliderAabbXZ(collider);
    const width = aabb.maxX - aabb.minX;
    const depth = aabb.maxZ - aabb.minZ;
    if (height < 2.4) return false;
    if (width > 25 && depth > 25) return false;
    return width <= 1.8 || depth <= 1.8;
  }

  function isChaseNavBlockedAt(x: number, z: number): boolean {
    tempCandidate.set(x, state.floorTop + 0.72, z);
    return state.colliders.some((collider) => isChaseNavCollider(collider) && intersectsChaseEnemyCollider(tempCandidate, collider));
  }

  function forwardFromYaw(yaw: number): pc.Vec3 {
    const yawRad = yaw * pc.math.DEG_TO_RAD;
    return new pc.Vec3(-Math.sin(yawRad), 0, -Math.cos(yawRad));
  }

  function rotatedHorizontal(source: pc.Vec3, degrees: number): pc.Vec3 {
    const radians = degrees * pc.math.DEG_TO_RAD;
    const cosine = Math.cos(radians);
    const sine = Math.sin(radians);
    return new pc.Vec3(
      source.x * cosine - source.z * sine,
      0,
      source.x * sine + source.z * cosine,
    ).normalize();
  }

  function reachablePointAlong(
    origin: pc.Vec3,
    direction: pc.Vec3,
    distance: number,
    minDistance: number,
    y: number,
    isClear: (x: number, z: number) => boolean,
  ): pc.Vec3 | null {
    let best: pc.Vec3 | null = null;
    const steps = Math.max(1, Math.ceil(distance / 0.25));
    for (let step = 1; step <= steps; step += 1) {
      const d = Math.min(distance, step * 0.25);
      const candidate = origin.clone().add(direction.clone().mulScalar(d));
      candidate.y = y;
      if (!isClear(candidate.x, candidate.z)) break;
      if (d >= minDistance) best = candidate;
    }
    return best;
  }

  function resolveChaseStartPosition(config: MinigameConfig): pc.Vec3 {
    const fixed = configuredXZPosition(config.triggerPosition, state.floorTop + 0.35);
    if (fixed) return fixed;

    const distance = config.triggerDistance ?? CHASE_TRIGGER_DISTANCE;
    const forward = forwardFromYaw(state.yaw);
    const origin = state.position.clone();
    const desired = origin.clone().add(forward.clone().mulScalar(distance));
    desired.y = state.floorTop + 0.35;
    const reachableForward = reachablePointAlong(origin, forward, distance, 1.5, state.floorTop + 0.35, isWalkableXZ);
    if (reachableForward) return reachableForward;

    for (const angle of [35, -35, 70, -70, 110, -110, 180]) {
      const direction = rotatedHorizontal(forward, angle);
      const reachable = reachablePointAlong(origin, direction, Math.min(distance, 3.5), 1.5, state.floorTop + 0.35, isWalkableXZ);
      if (reachable) return reachable;
    }

    return desired;
  }

  function createChaseStartTriggerElement(): HTMLElement {
    const el = document.createElement("div");
    el.className = "chase-start-marker hidden";
    el.innerHTML = "<span>START</span>";
    return el;
  }

  function armPigKingChaseTrigger(room: RoomConfig, config: MinigameConfig): void {
    clearChaseArtifacts();
    resetChaseState();
    preloadChaseSprites();
    const element = createChaseStartTriggerElement();
    if (doorPromptsEl) doorPromptsEl.appendChild(element);
    state.minigame.mode = config.type;
    state.minigame.config = config;
    state.minigame.roomId = room.id;
    state.minigame.phase = 2;
    state.minigame.bossHealth = PIG_KING_HP;
    state.minigame.bossMaxHealth = PIG_KING_HP;
    state.minigame.chase.startTrigger = {
      position: resolveChaseStartPosition(config),
      element,
      radius: config.triggerRadius ?? CHASE_TRIGGER_RADIUS,
      visible: false,
      screenX: 0,
      screenY: 0,
    };
    minigameMode.value = config.type;
    bossName.value = BOSS_NAME;
  }

  function projectChaseElement(
    position: pc.Vec3,
    element: HTMLElement,
    size: number,
    yOffset = 0,
    visualScale = 1,
    scaleRange?: { min: number; max: number; base: number; falloff: number; horizontal?: boolean },
  ): { visible: boolean; screenX: number; screenY: number; scale: number } {
    const canvas = canvasRef.value;
    const width = canvas?.clientWidth || window.innerWidth;
    const height = canvas?.clientHeight || window.innerHeight;
    getCameraForward(tempForward);
    tempTargetPosition.copy(position);
    tempTargetPosition.y += yOffset;
    camera.camera!.worldToScreen(tempTargetPosition, tempScreen);
    const depth = tempDelta.copy(tempTargetPosition).sub(state.position).dot(tempForward);
    const visible = depth > 0.05 && tempScreen.x > -size && tempScreen.x < width + size && tempScreen.y > -size && tempScreen.y < height + size;
    element.classList.toggle("hidden", !visible);
    if (!visible) return { visible, screenX: tempScreen.x, screenY: tempScreen.y, scale: 0 };

    const distance = scaleRange?.horizontal
      ? Math.hypot(position.x - state.position.x, position.z - state.position.z)
      : tempTargetPosition.distance(state.position);
    const scale = clamp(
      (scaleRange?.base ?? 1.28) - distance * (scaleRange?.falloff ?? 0.045),
      scaleRange?.min ?? 0.62,
      scaleRange?.max ?? 1.18,
    ) * visualScale;
    element.style.width = `${size}px`;
    element.style.height = `${size}px`;
    element.style.transform = `translate(${tempScreen.x - size / 2}px, ${tempScreen.y - size / 2}px) scale(${scale})`;
    return { visible, screenX: tempScreen.x, screenY: tempScreen.y, scale };
  }

  function updateChaseStartTrigger(): void {
    const trigger = state.minigame.chase.startTrigger;
    if (!trigger || state.minigame.active) return;

    if (!state.hasStarted || startVisible.value) {
      trigger.element.classList.add("hidden");
      trigger.visible = false;
      return;
    }

    if (horizontalDistance(state.position, trigger.position) > CHASE_START_MARKER_VISIBLE_DISTANCE) {
      trigger.element.classList.add("hidden");
      trigger.visible = false;
      return;
    }

    const projected = projectChaseElement(trigger.position, trigger.element, 92, 0.45);
    trigger.visible = projected.visible;
    trigger.screenX = projected.screenX;
    trigger.screenY = projected.screenY;

    if (isChaseStartReady()) {
      state.activeDoor = null;
      state.presentedDoorId = CHASE_START_INTERACT_ID;
      isKeyboardPrompt.value = DESKTOP_CONTROLS;
      interactLabel.value = DESKTOP_CONTROLS ? "按 E START" : "START";
      interactVisible.value = true;
    }
  }

  function isChaseStartReady(): boolean {
    const trigger = state.minigame.chase.startTrigger;
    return !!trigger && !state.minigame.active && state.hasStarted && !startVisible.value && horizontalDistance(state.position, trigger.position) <= trigger.radius;
  }

  function activateChaseStartTrigger(): boolean {
    if (!isChaseStartReady()) return false;
    startPigKingChase();
    return true;
  }

  function intersectsChaseEnemyCollider(position: pc.Vec3, collider: NormalizedCollider): boolean {
    if (collider.type === "cylinder") {
      const nearestY = clamp(position.y, collider.center.y - collider.height! / 2, collider.center.y + collider.height! / 2);
      const horizontalDist = Math.hypot(position.x - collider.center.x, position.z - collider.center.z);
      const outsideHorizontal = Math.max(0, horizontalDist - collider.radius!);
      const outsideY = position.y - nearestY;
      return Math.hypot(outsideHorizontal, outsideY) <= CHASE_ENEMY_COLLISION_RADIUS;
    }

    const dx = position.x - collider.center.x;
    const dy = position.y - collider.center.y;
    const dz = position.z - collider.center.z;
    const cosine = collider.cosine ?? Math.cos((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const sine = collider.sine ?? Math.sin((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const halfX = collider.halfX ?? collider.size!.x / 2;
    const halfY = collider.halfY ?? collider.size!.y / 2;
    const halfZ = collider.halfZ ?? collider.size!.z / 2;
    const localX = cosine * dx - sine * dz;
    const localZ = sine * dx + cosine * dz;
    const nearestX = clamp(localX, -halfX, halfX);
    const nearestY = clamp(dy, -halfY, halfY);
    const nearestZ = clamp(localZ, -halfZ, halfZ);
    return Math.hypot(localX - nearestX, dy - nearestY, localZ - nearestZ) <= CHASE_ENEMY_COLLISION_RADIUS;
  }

  function chaseEnemyCollidesAt(position: pc.Vec3): boolean {
    return state.colliders.some((collider) => intersectsChaseEnemyCollider(position, collider));
  }

  function segmentIntersectsLocalAabb(
    startX: number,
    startY: number,
    startZ: number,
    endX: number,
    endY: number,
    endZ: number,
    halfX: number,
    halfY: number,
    halfZ: number,
  ): number | null {
    let tMin = 0;
    let tMax = 1;
    const testAxis = (start: number, end: number, min: number, max: number): boolean => {
      const delta = end - start;
      if (Math.abs(delta) < 0.00001) return start >= min && start <= max;
      let near = (min - start) / delta;
      let far = (max - start) / delta;
      if (near > far) {
        const tmp = near;
        near = far;
        far = tmp;
      }
      tMin = Math.max(tMin, near);
      tMax = Math.min(tMax, far);
      return tMin <= tMax;
    };

    if (!testAxis(startX, endX, -halfX, halfX)) return null;
    if (!testAxis(startY, endY, -halfY, halfY)) return null;
    if (!testAxis(startZ, endZ, -halfZ, halfZ)) return null;
    return tMin;
  }

  function isChaseOccluder(collider: NormalizedCollider): boolean {
    const maxY = collider.maxY ?? collider.center.y + (collider.height ?? collider.size?.y ?? 1) / 2;
    return maxY > state.floorTop + 0.35;
  }

  function segmentIntersectsCollider(start: pc.Vec3, end: pc.Vec3, collider: NormalizedCollider): boolean {
    if (!isChaseOccluder(collider)) return false;
    const pad = 0.035;
    let hitT: number | null = null;

    if (collider.type === "cylinder") {
      hitT = segmentIntersectsLocalAabb(
        start.x - collider.center.x,
        start.y - collider.center.y,
        start.z - collider.center.z,
        end.x - collider.center.x,
        end.y - collider.center.y,
        end.z - collider.center.z,
        (collider.radius ?? 0.5) + pad,
        (collider.height ?? 1) / 2 + pad,
        (collider.radius ?? 0.5) + pad,
      );
    } else {
      const startDx = start.x - collider.center.x;
      const startDz = start.z - collider.center.z;
      const endDx = end.x - collider.center.x;
      const endDz = end.z - collider.center.z;
      const cosine = collider.cosine ?? 1;
      const sine = collider.sine ?? 0;
      hitT = segmentIntersectsLocalAabb(
        cosine * startDx - sine * startDz,
        start.y - collider.center.y,
        sine * startDx + cosine * startDz,
        cosine * endDx - sine * endDz,
        end.y - collider.center.y,
        sine * endDx + cosine * endDz,
        (collider.halfX ?? collider.size!.x / 2) + pad,
        (collider.halfY ?? collider.size!.y / 2) + pad,
        (collider.halfZ ?? collider.size!.z / 2) + pad,
      );
    }

    return hitT !== null && hitT > 0.025 && hitT < 0.96;
  }

  function isChaseSightlineBlocked(start: pc.Vec3, end: pc.Vec3): boolean {
    return state.colliders.some((collider) => segmentIntersectsCollider(start, end, collider));
  }

  function isChaseEnemyOccluded(enemy: ChaseEnemy): boolean {
    tempOcclusionStart.copy(state.position);
    for (const height of [0.48, 0.95, 1.34]) {
      tempOcclusionEnd.set(enemy.position.x, enemy.position.y + height, enemy.position.z);
      if (!isChaseSightlineBlocked(tempOcclusionStart, tempOcclusionEnd)) return false;
    }
    return true;
  }

  function createChaseEnemyElement(): HTMLElement {
    const el = document.createElement("img");
    el.className = "pig-target chase-boss hidden";
    el.src = CHASE_WALK_FRAMES[0];
    el.alt = "";
    el.draggable = false;
    return el;
  }

  function resolveChaseEnemySpawnPosition(config: MinigameConfig): pc.Vec3 {
    const fixed = configuredXZPosition(config.enemySpawnPosition, state.floorTop + 0.72);
    if (fixed) return fixed;

    const distance = config.enemySpawnDistance ?? 5.5;
    const backward = forwardFromYaw(state.yaw).mulScalar(-1).normalize();
    const origin = state.position.clone();

    for (const angle of [0, 35, -35, 70, -70, 120, -120, 180]) {
      const direction = rotatedHorizontal(backward, angle);
      const reachable = reachablePointAlong(origin, direction, distance, 1.6, state.floorTop + 0.72, isChaseEnemyWalkableXZ);
      if (reachable) return reachable;
    }

    const fallback = origin.clone().add(backward.mulScalar(1.8));
    fallback.y = state.floorTop + 0.72;
    return fallback;
  }

  function spawnChaseEnemy(config: MinigameConfig): void {
    clearChaseEnemy();
    const element = createChaseEnemyElement();
    if (minigameTargetsEl) minigameTargetsEl.appendChild(element);
    const enemy: ChaseEnemy = {
      position: resolveChaseEnemySpawnPosition(config),
      element,
      action: "walk",
      stateTime: 0,
      attackCooldown: 0.55,
      hasDealtDamage: false,
      spriteTime: 0,
      frameIndex: 0,
      visible: false,
      screenX: 0,
      screenY: 0,
      screenScale: 1,
      size: CHASE_ENEMY_SIZE,
      hurtFlash: 0,
      navPath: [],
      navRepathTimer: 0,
      navGoalX: Number.NaN,
      navGoalZ: Number.NaN,
    };
    state.minigame.chase.enemy = enemy;
  }

  function createChasePickupElement(pickup: Pick<ChasePickup, "kind" | "weapon">): HTMLElement {
    const el = document.createElement("div");
    const weapon = pickup.weapon ? ` ${pickup.weapon}` : "";
    el.className = `chase-pickup ${pickup.kind}${weapon} hidden`;
    if (pickup.kind === "medkit") el.textContent = "+";
    else if (pickup.weapon === "rifle") el.textContent = pickup.kind === "weapon" ? "RIFLE" : "5.56";
    else if (pickup.weapon === "shotgun") el.textContent = pickup.kind === "weapon" ? "SG" : "12G";
    else el.textContent = "AMMO";
    return el;
  }

  function resolveChasePickupSpawnCenter(config: MinigameConfig, preferred?: pc.Vec3): { x: number; z: number } {
    const bounds = resolveChaseBounds();
    const trigger = configuredXZPosition(config.triggerPosition, state.floorTop + 0.22);
    const rawX = preferred?.x ?? trigger?.x ?? state.position.x;
    const rawZ = preferred?.z ?? trigger?.z ?? state.position.z;
    const centerX = clamp(rawX, bounds.minX, bounds.maxX);
    const centerZ = clamp(rawZ, bounds.minZ, bounds.maxZ);

    if (isChasePickupWalkableXZ(centerX, centerZ)) {
      return { x: centerX, z: centerZ };
    }

    const fallback = nearestWalkableGrid(
      Math.round((centerX - bounds.minX) / CHASE_NAV_CELL_SIZE),
      Math.round((centerZ - bounds.minZ) / CHASE_NAV_CELL_SIZE),
      Math.max(2, Math.ceil((bounds.maxX - bounds.minX) / CHASE_NAV_CELL_SIZE) + 1),
      Math.max(2, Math.ceil((bounds.maxZ - bounds.minZ) / CHASE_NAV_CELL_SIZE) + 1),
      { minX: bounds.minX, minZ: bounds.minZ },
    );

    if (fallback) {
      const world = gridWorldPosition(fallback.x, fallback.z, { minX: bounds.minX, minZ: bounds.minZ }, state.floorTop + 0.22);
      return { x: world.x, z: world.z };
    }

    return { x: centerX, z: centerZ };
  }

  function randomWalkablePickupPosition(existing: ChasePickup[], center: { x: number; z: number }): pc.Vec3 {
    const bounds = resolveChaseBounds();
    const centerX = center.x;
    const centerZ = center.z;
    const minX = Math.max(bounds.minX, centerX - CHASE_PICKUP_SPAWN_RADIUS);
    const maxX = Math.min(bounds.maxX, centerX + CHASE_PICKUP_SPAWN_RADIUS);
    const minZ = Math.max(bounds.minZ, centerZ - CHASE_PICKUP_SPAWN_RADIUS);
    const maxZ = Math.min(bounds.maxZ, centerZ + CHASE_PICKUP_SPAWN_RADIUS);
    const width = Math.max(1, maxX - minX);
    const depth = Math.max(1, maxZ - minZ);

    for (let attempt = 0; attempt < 140; attempt += 1) {
      const x = minX + 0.6 + Math.random() * Math.max(0.2, width - 1.2);
      const z = minZ + 0.6 + Math.random() * Math.max(0.2, depth - 1.2);
      if (!isChasePickupWalkableXZ(x, z)) continue;
      if (Math.hypot(x - state.position.x, z - state.position.z) < 1.35) continue;
      if (existing.some((p) => Math.hypot(x - p.position.x, z - p.position.z) < 0.9)) continue;
      return new pc.Vec3(x, state.floorTop + 0.22, z);
    }

    const fallback = nearestWalkableGrid(
      Math.round((centerX - bounds.minX) / CHASE_NAV_CELL_SIZE),
      Math.round((centerZ - bounds.minZ) / CHASE_NAV_CELL_SIZE),
      Math.max(2, Math.ceil((bounds.maxX - bounds.minX) / CHASE_NAV_CELL_SIZE) + 1),
      Math.max(2, Math.ceil((bounds.maxZ - bounds.minZ) / CHASE_NAV_CELL_SIZE) + 1),
      { minX: bounds.minX, minZ: bounds.minZ },
    );
    if (fallback) {
      return gridWorldPosition(fallback.x, fallback.z, { minX: bounds.minX, minZ: bounds.minZ }, state.floorTop + 0.22);
    }

    return new pc.Vec3(centerX, state.floorTop + 0.22, centerZ);
  }

  function spawnChasePickups(config: MinigameConfig, preferredCenter?: pc.Vec3): void {
    clearChasePickups();
    const center = resolveChasePickupSpawnCenter(config, preferredCenter);
    state.minigame.chase.pickupCenterX = center.x;
    state.minigame.chase.pickupCenterZ = center.z;
    const desired = Math.max(5, config.pickupCount ?? 9);
    const specs: Array<{ kind: ChasePickup["kind"]; weapon?: ChaseWeapon; amount: number }> = [
      { kind: "weapon", weapon: "rifle", amount: CHASE_WEAPON_STATS.rifle.pickupAmmo },
      { kind: "weapon", weapon: "shotgun", amount: CHASE_WEAPON_STATS.shotgun.pickupAmmo },
      { kind: "ammo", weapon: "rifle", amount: 30 },
      { kind: "ammo", weapon: "shotgun", amount: 4 },
      { kind: "medkit", amount: MEDKIT_HEAL },
      { kind: "medkit", amount: MEDKIT_HEAL },
    ];

    while (specs.length < desired) {
      const roll = Math.random();
      if (roll < 0.34) specs.push({ kind: "medkit", amount: MEDKIT_HEAL });
      else if (roll < 0.68) specs.push({ kind: "ammo", weapon: "rifle", amount: 18 });
      else specs.push({ kind: "ammo", weapon: "shotgun", amount: 4 });
    }

    for (const spec of specs.slice(0, desired)) {
      const element = createChasePickupElement(spec);
      if (minigameTargetsEl) minigameTargetsEl.appendChild(element);
      const pickup: ChasePickup = {
        id: state.minigame.chase.pickupSeq,
        kind: spec.kind,
        weapon: spec.weapon,
        amount: spec.amount,
        position: randomWalkablePickupPosition(state.minigame.chase.pickups, center),
        element,
        radius: CHASE_PICKUP_RADIUS,
        visible: false,
        screenX: 0,
        screenY: 0,
      };
      state.minigame.chase.pickupSeq += 1;
      state.minigame.chase.pickups.push(pickup);
    }
  }

  function applyChasePickup(pickup: ChasePickup): void {
    const chase = state.minigame.chase;
    if (pickup.kind === "medkit") {
      chase.playerHealth = Math.min(chase.playerMaxHealth, chase.playerHealth + pickup.amount);
      showToast(`血量 +${pickup.amount}`);
    } else if (pickup.kind === "weapon" && pickup.weapon) {
      chase.currentWeapon = pickup.weapon;
      chase.ammo[pickup.weapon] += pickup.amount;
      showToast(`获得 ${CHASE_WEAPON_STATS[pickup.weapon].label}`);
    } else if (pickup.weapon) {
      chase.ammo[pickup.weapon] += pickup.amount;
      showToast(`${CHASE_WEAPON_STATS[pickup.weapon].label} 弹药 +${pickup.amount}`);
    }
    pickup.element.remove();
    state.minigame.chase.pickups = state.minigame.chase.pickups.filter((p) => p !== pickup);
    updateChaseHud();
    drawMinigameWeapon();
  }

  function updateChasePickups(): void {
    for (const pickup of [...state.minigame.chase.pickups]) {
      if (horizontalDistance(state.position, pickup.position) <= pickup.radius) {
        applyChasePickup(pickup);
        continue;
      }
      const projected = projectChaseElement(pickup.position, pickup.element, 62, 0.45);
      pickup.visible = projected.visible;
      pickup.screenX = projected.screenX;
      pickup.screenY = projected.screenY;
    }
  }

  function updateChasePickupRespawn(config: MinigameConfig): void {
    const chase = state.minigame.chase;
    if (!Number.isFinite(chase.pickupCenterX) || !Number.isFinite(chase.pickupCenterZ)) {
      spawnChasePickups(config);
      return;
    }

    const distanceFromSupplyArea = Math.hypot(state.position.x - chase.pickupCenterX, state.position.z - chase.pickupCenterZ);
    if (distanceFromSupplyArea <= CHASE_PICKUP_SPAWN_RADIUS + CHASE_PICKUP_RESPAWN_BUFFER) return;

    spawnChasePickups(config, state.position);
  }

  function gridId(x: number, z: number, width: number): number {
    return z * width + x;
  }

  function gridWorldPosition(
    x: number,
    z: number,
    bounds: { minX: number; minZ: number },
    y: number,
  ): pc.Vec3 {
    return new pc.Vec3(
      bounds.minX + x * CHASE_NAV_CELL_SIZE,
      y,
      bounds.minZ + z * CHASE_NAV_CELL_SIZE,
    );
  }

  function nearestWalkableGrid(
    x: number,
    z: number,
    width: number,
    height: number,
    bounds: { minX: number; minZ: number },
  ): { x: number; z: number } | null {
    const candidates: Array<{ x: number; z: number; d: number }> = [];
    for (let radius = 0; radius <= 5; radius += 1) {
      for (let dz = -radius; dz <= radius; dz += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) continue;
          const gx = x + dx;
          const gz = z + dz;
          if (gx < 0 || gz < 0 || gx >= width || gz >= height) continue;
          const world = gridWorldPosition(gx, gz, bounds, state.floorTop + 0.72);
          if (isChaseEnemyWalkableXZ(world.x, world.z)) {
            candidates.push({ x: gx, z: gz, d: dx * dx + dz * dz });
          }
        }
      }
      if (candidates.length) {
        candidates.sort((a, b) => a.d - b.d);
        return candidates[0];
      }
    }
    return null;
  }

  function computeChasePath(from: pc.Vec3, to: pc.Vec3): pc.Vec3[] {
    const bounds = resolveChaseBounds();
    const width = Math.max(2, Math.ceil((bounds.maxX - bounds.minX) / CHASE_NAV_CELL_SIZE) + 1);
    const height = Math.max(2, Math.ceil((bounds.maxZ - bounds.minZ) / CHASE_NAV_CELL_SIZE) + 1);
    const clampGridX = (x: number) => clamp(Math.round((x - bounds.minX) / CHASE_NAV_CELL_SIZE), 0, width - 1);
    const clampGridZ = (z: number) => clamp(Math.round((z - bounds.minZ) / CHASE_NAV_CELL_SIZE), 0, height - 1);

    const start = nearestWalkableGrid(clampGridX(from.x), clampGridZ(from.z), width, height, bounds);
    const goal = nearestWalkableGrid(clampGridX(to.x), clampGridZ(to.z), width, height, bounds);
    if (!start || !goal) return [];

    const startId = gridId(start.x, start.z, width);
    const goalId = gridId(goal.x, goal.z, width);
    const open: Array<{ id: number; x: number; z: number; f: number }> = [{ id: startId, x: start.x, z: start.z, f: 0 }];
    const cameFrom = new Map<number, number>();
    const gScore = new Map<number, number>([[startId, 0]]);
    const closed = new Set<number>();
    const directions = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, Math.SQRT2],
      [1, -1, Math.SQRT2],
      [-1, 1, Math.SQRT2],
      [-1, -1, Math.SQRT2],
    ] as const;

    let visited = 0;
    while (open.length && visited < CHASE_NAV_MAX_VISITED) {
      open.sort((a, b) => a.f - b.f);
      const current = open.shift()!;
      if (closed.has(current.id)) continue;
      visited += 1;
      if (current.id === goalId) {
        const ids: number[] = [current.id];
        let cursor = current.id;
        while (cameFrom.has(cursor)) {
          cursor = cameFrom.get(cursor)!;
          ids.push(cursor);
        }
        ids.reverse();
        return ids.slice(1).map((id) => {
          const gx = id % width;
          const gz = Math.floor(id / width);
          return gridWorldPosition(gx, gz, bounds, from.y);
        });
      }

      closed.add(current.id);
      for (const [dx, dz, cost] of directions) {
        const nx = current.x + dx;
        const nz = current.z + dz;
        if (nx < 0 || nz < 0 || nx >= width || nz >= height) continue;
        const world = gridWorldPosition(nx, nz, bounds, from.y);
        if (!isChaseEnemyWalkableXZ(world.x, world.z)) continue;
        const nextId = gridId(nx, nz, width);
        if (closed.has(nextId)) continue;
        const tentative = (gScore.get(current.id) ?? Infinity) + cost;
        if (tentative >= (gScore.get(nextId) ?? Infinity)) continue;
        cameFrom.set(nextId, current.id);
        gScore.set(nextId, tentative);
        const heuristic = Math.hypot(goal.x - nx, goal.z - nz);
        open.push({ id: nextId, x: nx, z: nz, f: tentative + heuristic });
      }
    }

    return [];
  }

  function moveChaseEnemyAxis(enemy: ChaseEnemy, axis: "x" | "z", delta: number): void {
    if (delta === 0) return;
    tempCandidate.copy(enemy.position);
    tempCandidate[axis] += delta;
    if (!isWithinRoomBounds(tempCandidate.x, tempCandidate.z, CHASE_ENEMY_COLLISION_RADIUS)) return;
    enemy.position[axis] = tempCandidate[axis];
  }

  function pushChaseEnemyAwayFromPlayer(enemy: ChaseEnemy, distance: number, dt: number): void {
    const minSeparation = chaseEnemyMinSeparation();
    if (distance <= 0.001 || distance >= minSeparation) return;
    const pushDistance = Math.min(minSeparation - distance, CHASE_ENEMY_PUSH_SPEED * dt);
    const dx = enemy.position.x - state.position.x;
    const dz = enemy.position.z - state.position.z;
    moveChaseEnemyAxis(enemy, "x", (dx / distance) * pushDistance);
    moveChaseEnemyAxis(enemy, "z", (dz / distance) * pushDistance);
  }

  function moveChaseEnemyTowardPlayer(enemy: ChaseEnemy, dt: number): void {
    if (horizontalDistance(enemy.position, state.position) <= chaseEnemyStopRange()) return;

    enemy.navRepathTimer = Math.max(0, enemy.navRepathTimer - dt);
    const goalMoved = Math.hypot(state.position.x - enemy.navGoalX, state.position.z - enemy.navGoalZ) > CHASE_NAV_GOAL_MOVE_THRESHOLD;
    if (enemy.navRepathTimer <= 0 || goalMoved || enemy.navPath.length === 0) {
      enemy.navPath = computeChasePath(enemy.position, state.position);
      enemy.navRepathTimer = CHASE_NAV_REPATH_INTERVAL;
      enemy.navGoalX = state.position.x;
      enemy.navGoalZ = state.position.z;
    }

    let target = enemy.navPath[0] ?? state.position;
    while (enemy.navPath.length > 0 && horizontalDistance(enemy.position, target) < 0.38) {
      enemy.navPath.shift();
      target = enemy.navPath[0] ?? state.position;
    }

    const dx = target.x - enemy.position.x;
    const dz = target.z - enemy.position.z;
    const length = Math.hypot(dx, dz);
    if (length < 0.001) return;
    const speed = CHASE_ENEMY_SPEED * (enemy.hurtFlash > 0 ? 0.45 : 1);
    moveChaseEnemyAxis(enemy, "x", (dx / length) * speed * dt);
    moveChaseEnemyAxis(enemy, "z", (dz / length) * speed * dt);
  }

  function setChaseEnemyAction(enemy: ChaseEnemy, action: ChaseEnemy["action"]): void {
    if (enemy.action === action) return;
    enemy.action = action;
    enemy.stateTime = 0;
    enemy.spriteTime = 0;
    enemy.frameIndex = 0;
    enemy.hasDealtDamage = false;
    enemy.element.classList.toggle("windup", action === "windup");
    enemy.element.classList.toggle("attack", action === "attack");
  }

  function chaseEnemyVisualScale(enemy: ChaseEnemy): number {
    if (enemy.action === "attack") return DESKTOP_CONTROLS ? 1.2 : 1.12;
    if (enemy.action === "windup") return DESKTOP_CONTROLS ? 1.08 : 1.04;
    return 1;
  }

  function chaseEnemyStopRange(): number {
    return DESKTOP_CONTROLS ? CHASE_ENEMY_STOP_RANGE : CHASE_ENEMY_MOBILE_STOP_RANGE;
  }

  function chaseEnemyMinSeparation(): number {
    return DESKTOP_CONTROLS ? CHASE_ENEMY_MIN_SEPARATION : CHASE_ENEMY_MOBILE_MIN_SEPARATION;
  }

  function chaseAttackTriggerRange(): number {
    return DESKTOP_CONTROLS ? CHASE_ATTACK_TRIGGER_RANGE : CHASE_MOBILE_ATTACK_TRIGGER_RANGE;
  }

  function chaseAttackHitRange(): number {
    return DESKTOP_CONTROLS ? CHASE_ATTACK_HIT_RANGE : CHASE_MOBILE_ATTACK_HIT_RANGE;
  }

  function chaseEnemyScreenSize(): number {
    const canvas = canvasRef.value;
    const width = canvas?.clientWidth || window.innerWidth;
    const height = canvas?.clientHeight || window.innerHeight;
    if (DESKTOP_CONTROLS) return CHASE_ENEMY_SIZE;
    return clamp(Math.min(width, height) * CHASE_ENEMY_MOBILE_SIZE_RATIO, CHASE_ENEMY_MOBILE_MIN_SIZE, CHASE_ENEMY_MOBILE_MAX_SIZE);
  }

  function chaseEnemyScreenScale(enemy: ChaseEnemy): number {
    const distance = Math.max(horizontalDistance(enemy.position, state.position), 0.55);
    const near = DESKTOP_CONTROLS ? CHASE_ENEMY_DESKTOP_MAX_SCREEN_SCALE : CHASE_ENEMY_MOBILE_MAX_SCREEN_SCALE;
    const far = DESKTOP_CONTROLS ? CHASE_ENEMY_DESKTOP_MIN_SCREEN_SCALE : CHASE_ENEMY_MOBILE_MIN_SCREEN_SCALE;
    const scale = 0.34 + 1.62 / (distance + 1.35);
    return clamp(scale, far, near);
  }

  function projectChaseEnemy(enemy: ChaseEnemy): { visible: boolean; screenX: number; screenY: number; scale: number } {
    const size = chaseEnemyScreenSize();
    const screenScale = chaseEnemyScreenScale(enemy);
    enemy.size = size;
    const projected = projectChaseElement(
      enemy.position,
      enemy.element,
      size,
      0.82,
      chaseEnemyVisualScale(enemy),
      {
        min: screenScale,
        max: screenScale,
        base: screenScale,
        falloff: 0,
        horizontal: true,
      },
    );
    const visible = projected.visible && !isChaseEnemyOccluded(enemy);
    enemy.element.classList.toggle("hidden", !visible);
    return { ...projected, visible };
  }

  function damageChasePlayer(): void {
    const chase = state.minigame.chase;
    if (chase.hurtCooldown > 0 || state.minigame.lost) return;
    chase.playerHealth = Math.max(0, chase.playerHealth - PLAYER_DAMAGE_PER_HIT);
    chase.hurtCooldown = 0.22;
    if (playerHitTimer) clearTimeout(playerHitTimer);
    minigameOverlayEl?.classList.remove("player-hit");
    void minigameOverlayEl?.offsetWidth;
    minigameOverlayEl?.classList.add("player-hit");
    playerHitTimer = setTimeout(() => {
      minigameOverlayEl?.classList.remove("player-hit");
      playerHitTimer = null;
    }, 280);
    updateChaseHud();
    if (chase.playerHealth <= 0) {
      handlePigLoss();
    }
  }

  function updateChaseEnemySprite(enemy: ChaseEnemy, dt: number): void {
    if (!["walk", "windup", "attack", "hurt", "dead"].includes(enemy.action)) {
      setChaseEnemyAction(enemy, "walk");
    }
    enemy.spriteTime = Number.isFinite(enemy.spriteTime) ? enemy.spriteTime + dt : 0;
    let frames = CHASE_WALK_FRAMES;
    let frameDuration = CHASE_WALK_FRAME_DURATION;
    if (enemy.action === "windup") {
      frames = CHASE_PRE_ATTACK_FRAMES;
      frameDuration = CHASE_WINDUP_FRAME_DURATION;
    } else if (enemy.action === "attack") {
      frames = CHASE_ATTACK_FRAMES;
      frameDuration = CHASE_ATTACK_FRAME_DURATION;
    }

    const steps = Math.floor(enemy.spriteTime / frameDuration);
    if (steps > 0) {
      enemy.frameIndex = (enemy.frameIndex + steps) % frames.length;
      enemy.spriteTime -= steps * frameDuration;
    }
    const frame = frames[enemy.frameIndex];
    if (!frame) {
      setChaseEnemyAction(enemy, "walk");
      return;
    }
    const absoluteFrame = new URL(frame, window.location.origin).href;
    const cachedFrame = chaseSpriteCache.find((image) => image.src === absoluteFrame);
    if ((enemy.element as HTMLImageElement).src !== absoluteFrame) {
      (enemy.element as HTMLImageElement).src = cachedFrame?.src ?? frame;
    }
    enemy.element.classList.toggle("hurt", enemy.hurtFlash > 0);
  }

  function recoverStuckChaseEnemyAction(enemy: ChaseEnemy, currentDistance: number): void {
    if (enemy.action === "windup" && enemy.stateTime > CHASE_ATTACK_WINDUP + CHASE_ACTION_WATCHDOG_BUFFER) {
      setChaseEnemyAction(enemy, "attack");
      if (currentDistance <= chaseAttackHitRange()) damageChasePlayer();
      enemy.hasDealtDamage = true;
      return;
    }
    if (enemy.action === "attack" && enemy.stateTime > CHASE_ATTACK_DURATION + CHASE_ACTION_WATCHDOG_BUFFER) {
      enemy.attackCooldown = CHASE_ATTACK_COOLDOWN;
      setChaseEnemyAction(enemy, "walk");
      return;
    }
    if (enemy.action === "hurt" && enemy.stateTime > CHASE_HURT_RECOVERY + CHASE_ACTION_WATCHDOG_BUFFER) {
      setChaseEnemyAction(enemy, "walk");
    }
  }

  function updateChaseEnemy(dt: number): void {
    const enemy = state.minigame.chase.enemy;
    if (!enemy || enemy.action === "dead") return;

    enemy.stateTime = Number.isFinite(enemy.stateTime) ? enemy.stateTime + dt : 0;
    enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);
    enemy.hurtFlash = Math.max(0, enemy.hurtFlash - dt);
    const distance = horizontalDistance(enemy.position, state.position);
    pushChaseEnemyAwayFromPlayer(enemy, distance, dt);
    const currentDistance = horizontalDistance(enemy.position, state.position);

    if (enemy.action === "windup") {
      if (enemy.stateTime >= CHASE_ATTACK_WINDUP) {
        setChaseEnemyAction(enemy, "attack");
        if (currentDistance <= chaseAttackHitRange()) damageChasePlayer();
        enemy.hasDealtDamage = true;
      }
    } else if (enemy.action === "attack") {
      if (enemy.stateTime >= CHASE_ATTACK_DURATION) {
        enemy.attackCooldown = CHASE_ATTACK_COOLDOWN;
        setChaseEnemyAction(enemy, "walk");
      }
    } else {
      if (enemy.action === "hurt" && enemy.stateTime >= CHASE_HURT_RECOVERY) {
        setChaseEnemyAction(enemy, "walk");
      }
      if (currentDistance <= chaseAttackTriggerRange() && enemy.attackCooldown <= 0) {
        setChaseEnemyAction(enemy, "windup");
      } else if (currentDistance > chaseEnemyStopRange()) {
        moveChaseEnemyTowardPlayer(enemy, dt);
      }
    }

    recoverStuckChaseEnemyAction(enemy, currentDistance);
    updateChaseEnemySprite(enemy, dt);
    const projected = projectChaseEnemy(enemy);
    enemy.visible = projected.visible;
    enemy.screenX = projected.screenX;
    enemy.screenY = projected.screenY;
    enemy.screenScale = projected.scale || enemy.screenScale;
  }

  function startPigKingChase(): void {
    const config = state.minigame.config;
    if (!config || config.type !== "pig-king-chase" || !state.currentRoom) return;
    preloadChaseSprites();
    clearChaseStartTrigger();
    clearMoveInput();
    resetChaseState();
    state.hasStarted = true;
    hasStarted.value = true;
    startVisible.value = false;
    state.minigame.active = true;
    state.minigame.mode = config.type;
    state.minigame.phase = 2;
    state.minigame.bossHealth = PIG_KING_HP;
    state.minigame.bossMaxHealth = PIG_KING_HP;
    state.minigame.startTime = performance.now();
    state.minigame.totalTime = 0;
    state.minigame.lost = false;
    state.minigame.won = false;
    state.minigame.fireCooldown = 0;
    state.minigame.weaponKick = 0;
    if (minigameTargetsEl) minigameTargetsEl.replaceChildren();
    minigameActive.value = true;
    minigameMode.value = config.type;
    minigamePhase.value = 2;
    minigameLost.value = false;
    minigameWon.value = false;
    minigameTimer.value = "00:00";
    bossName.value = BOSS_NAME;
    bossHealthPercent.value = 100;
    spawnChaseEnemy(config);
    spawnChasePickups(config);
    updateInteractButton();
    updateChaseHud();
    drawMinigameWeapon();
    startMinigameTimer();
    startBossMusic();
    requestPointerLock();
  }

  function updatePigKingChase(dt: number): void {
    const weaponWasKicking = state.minigame.weaponKick > 0;
    state.minigame.fireCooldown = Math.max(0, state.minigame.fireCooldown - dt);
    state.minigame.weaponKick = Math.max(0, state.minigame.weaponKick - dt * 5);
    state.minigame.chase.hurtCooldown = Math.max(0, state.minigame.chase.hurtCooldown - dt);
    updateChaseEnemy(dt);
    if (!state.minigame.active) return;
    if (state.minigame.config) updateChasePickupRespawn(state.minigame.config);
    updateChasePickups();
    if (weaponWasKicking || state.minigame.weaponKick > 0) {
      drawMinigameWeapon();
    }
  }

  function shootChaseWeapon(): void {
    if (!isChaseMinigameActive() || state.minigame.fireCooldown > 0) return;
    const chase = state.minigame.chase;
    const weapon = chase.currentWeapon;
    const stats = CHASE_WEAPON_STATS[weapon];
    if (stats.ammoPerShot > 0 && chase.ammo[weapon] < stats.ammoPerShot) {
      chase.currentWeapon = "pistol";
      showToast("弹药已耗尽，切换为手枪");
      updateChaseHud();
      drawMinigameWeapon();
      return;
    }

    state.minigame.fireCooldown = stats.cooldown;
    state.minigame.weaponKick = 1;
    if (stats.ammoPerShot > 0) {
      chase.ammo[weapon] = Math.max(0, chase.ammo[weapon] - stats.ammoPerShot);
    }
    if (muzzleFlashEnabled.value && minigameOverlayEl) {
      minigameOverlayEl.classList.remove("minigame-shot");
      void minigameOverlayEl.offsetWidth;
      minigameOverlayEl.classList.add("minigame-shot");
    }

    const enemy = chase.enemy;
    if (enemy) {
      const projected = projectChaseEnemy(enemy);
      enemy.visible = projected.visible;
      enemy.screenX = projected.screenX;
      enemy.screenY = projected.screenY;
      enemy.screenScale = projected.scale || enemy.screenScale;
    }

    const canvas = canvasRef.value;
    const centerX = (canvas ? canvas.clientWidth : window.innerWidth) / 2;
    const centerY = (canvas ? canvas.clientHeight : window.innerHeight) / 2;
    let damage = 0;
    if (enemy && enemy.visible && enemy.action !== "dead") {
      for (let i = 0; i < stats.shots; i += 1) {
        const spreadX = (Math.random() - 0.5) * stats.spread;
        const spreadY = (Math.random() - 0.5) * stats.spread;
        const hitX = centerX + spreadX;
        const hitY = centerY + spreadY;
        const halfWidth = enemy.size * enemy.screenScale * (weapon === "shotgun" ? 0.414 : 0.36);
        const upperHeight = enemy.size * enemy.screenScale * 0.82;
        const lowerHeight = enemy.size * enemy.screenScale * 0.6;
        const dx = (hitX - enemy.screenX) / halfWidth;
        const dyRaw = hitY - enemy.screenY;
        const dy = dyRaw < 0 ? dyRaw / upperHeight : dyRaw / lowerHeight;
        if ((dx * dx + dy * dy) <= 1) {
          damage += stats.damage;
        }
      }
    }

    if (damage > 0 && enemy) {
      state.minigame.bossHealth = Math.max(0, state.minigame.bossHealth - damage);
      bossHealthPercent.value = (state.minigame.bossHealth / state.minigame.bossMaxHealth) * 100;
      enemy.hurtFlash = 0.26;
      updateChaseHud();
      if (state.minigame.bossHealth <= 0) {
        enemy.action = "dead";
        handlePigWin();
      }
    } else {
      updateChaseHud();
    }
    drawMinigameWeapon();
  }

  function fireMinigame(): void {
    if (isChaseMinigameActive()) {
      shootChaseWeapon();
    } else {
      shootMinigame();
    }
  }

  function drawMinigameWeapon(): void {
    const canvas2d = minigameWeaponEl;
    if (!canvas2d) return;
    const ctx = canvas2d.getContext("2d");
    if (!ctx) return;
    const width = canvas2d.width;
    const height = canvas2d.height;
    const kick = state.minigame.weaponKick;
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(0, kick * 22);
    const weapon = isChaseMinigameActive() ? state.minigame.chase.currentWeapon : "shotgun";
    if (weapon === "pistol") {
      ctx.fillStyle = "#101014";
      ctx.fillRect(252, 116, 156, 54);
      ctx.fillStyle = "#30343a";
      ctx.fillRect(272, 88, 124, 36);
      ctx.fillStyle = "#737982";
      ctx.fillRect(292, 78, 82, 8);
      ctx.fillStyle = "#15100e";
      ctx.fillRect(338, 158, 44, 76);
      ctx.fillStyle = "#8b5c3e";
      ctx.fillRect(332, 174, 56, 58);
      ctx.fillStyle = "#0a0a0c";
      ctx.fillRect(380, 106, 108, 16);
    } else if (weapon === "rifle") {
      ctx.fillStyle = "#0b0d0f";
      ctx.fillRect(132, 134, 378, 52);
      ctx.fillStyle = "#252b2f";
      ctx.fillRect(182, 108, 262, 34);
      ctx.fillStyle = "#4b565d";
      ctx.fillRect(228, 90, 144, 20);
      ctx.fillStyle = "#16191c";
      ctx.fillRect(374, 76, 156, 16);
      ctx.fillStyle = "#6d4934";
      ctx.fillRect(78, 152, 126, 38);
      ctx.fillStyle = "#9b6745";
      ctx.fillRect(72, 174, 72, 40);
      ctx.fillStyle = "#111";
      ctx.fillRect(286, 176, 42, 70);
      ctx.fillStyle = "#4d3525";
      ctx.fillRect(294, 186, 32, 58);
    } else {
      ctx.fillStyle = "#050505";
      ctx.fillRect(170, 142, 318, 68);
      ctx.fillStyle = "#191919";
      ctx.fillRect(196, 116, 250, 42);
      ctx.fillStyle = "#393939";
      ctx.fillRect(228, 96, 176, 28);
      ctx.fillStyle = "#6a6a6a";
      ctx.fillRect(304, 44, 42, 104);
      ctx.fillStyle = "#202020";
      ctx.fillRect(316, 32, 18, 96);
      ctx.fillStyle = "#b78a62";
      ctx.fillRect(96, 170, 146, 42);
      ctx.fillStyle = "#e0b18a";
      ctx.fillRect(78, 154, 94, 38);
      ctx.fillStyle = "#f1c39b";
      ctx.fillRect(62, 148, 44, 30);
      ctx.fillStyle = "#111";
      ctx.fillRect(330, 118, 150, 18);
      ctx.fillStyle = "#4d4d4d";
      ctx.fillRect(336, 104, 122, 12);
      ctx.fillStyle = "#858585";
      ctx.fillRect(344, 98, 92, 6);
    }
    ctx.restore();
  }

  function createPigTargetElement(): HTMLElement {
    const el = document.createElement("img");
    el.className = "pig-target";
    el.src = "/images/pig.png";
    el.alt = "";
    el.draggable = false;
    return el;
  }

  function createPigVelocity(index: number): pc.Vec3 {
    const angle = (index * 2.399963 + 0.7) % (Math.PI * 2);
    const speed = pc.math.lerp(PIG_SHOOTER_MIN_SPEED, PIG_SHOOTER_MAX_SPEED, (index % 5) / 4);
    return new pc.Vec3(
      Math.cos(angle) * speed,
      (index % 2 === 0 ? 0.38 : -0.34) * speed,
      Math.sin(angle) * speed,
    );
  }

  function resolvePigFlightBounds(): { min: pc.Vec3; max: pc.Vec3 } {
    const configured = state.minigame.config?.flightBounds;
    let min: pc.Vec3 | null = null;
    let max: pc.Vec3 | null = null;
    if (configured?.min && configured?.max) {
      min = vec(configured.min);
      max = vec(configured.max);
    }

    const roomBounds = state.currentRoom?.bounds;
    if (roomBounds?.min && roomBounds?.max) {
      const roomMin = new pc.Vec3(roomBounds.min[0], roomBounds.min[1], roomBounds.min[2]);
      const roomMax = new pc.Vec3(roomBounds.max[0], roomBounds.max[1], roomBounds.max[2]);
      if (min && max) {
        min.x = Math.max(min.x, roomMin.x);
        min.y = Math.max(min.y, roomMin.y);
        min.z = Math.max(min.z, roomMin.z);
        max.x = Math.min(max.x, roomMax.x);
        max.y = Math.min(max.y, roomMax.y);
        max.z = Math.min(max.z, roomMax.z);
      } else {
        min = new pc.Vec3(roomMin.x + 0.7, state.floorTop + 0.65, roomMin.z + 0.7);
        max = new pc.Vec3(roomMax.x - 0.7, Math.min(roomMax.y - 0.35, state.floorTop + 2.25), roomMax.z - 0.7);
      }
    }

    if (!min || !max) {
      const origin = state.minigame.config?.spawnOrigin ?? [0, 1, 0];
      min = new pc.Vec3(origin[0] - 1.8, origin[1] - 0.2, origin[2] - 1.8);
      max = new pc.Vec3(origin[0] + 1.8, origin[1] + 1.3, origin[2] + 1.8);
    }

    return { min, max };
  }

  function isPigInsideBounds(position: pc.Vec3, bounds: { min: pc.Vec3; max: pc.Vec3 }): boolean {
    return (
      position.x >= bounds.min.x + PIG_SHOOTER_COLLISION_RADIUS &&
      position.x <= bounds.max.x - PIG_SHOOTER_COLLISION_RADIUS &&
      position.y >= bounds.min.y + PIG_SHOOTER_COLLISION_RADIUS &&
      position.y <= bounds.max.y - PIG_SHOOTER_COLLISION_RADIUS &&
      position.z >= bounds.min.z + PIG_SHOOTER_COLLISION_RADIUS &&
      position.z <= bounds.max.z - PIG_SHOOTER_COLLISION_RADIUS
    );
  }

  function movePigTargetAxis(target: PigTarget, axis: "x" | "y" | "z", delta: number, bounds: { min: pc.Vec3; max: pc.Vec3 }): void {
    if (delta === 0) return;
    tempCandidate.copy(target.position);
    tempCandidate[axis] += delta;

    if (!isPigInsideBounds(tempCandidate, bounds)) {
      tempCandidate[axis] = clamp(tempCandidate[axis], bounds.min[axis] + PIG_SHOOTER_COLLISION_RADIUS, bounds.max[axis] - PIG_SHOOTER_COLLISION_RADIUS);
      target.position[axis] = tempCandidate[axis];
      target.velocity[axis] *= -1;
      return;
    }

    if (pigCollidesAt(tempCandidate)) {
      target.velocity[axis] *= -1;
      return;
    }

    target.position[axis] = tempCandidate[axis];
  }

  function updatePigTargetPosition(target: PigTarget, dt: number): void {
    const bounds = state.minigame.flightBounds ?? resolvePigFlightBounds();
    movePigTargetAxis(target, "x", target.velocity.x * dt, bounds);
    movePigTargetAxis(target, "y", target.velocity.y * dt, bounds);
    movePigTargetAxis(target, "z", target.velocity.z * dt, bounds);
  }

  function spawnPigTargets(): void {
    const minigame = state.minigame;
    if (!minigame.active || !minigame.config) return;
    const origin = minigame.config.spawnOrigin ?? [0, 0.3, 0];
    while (minigame.spawned < minigame.total && minigame.targets.length < PIG_SHOOTER_MAX_TARGETS) {
      const offset = PIG_SHOOTER_SPAWN_OFFSETS[minigame.spawned % PIG_SHOOTER_SPAWN_OFFSETS.length];
      const position = new pc.Vec3(origin[0] + offset[0], origin[1] + offset[1], origin[2] + offset[2]);
      const element = createPigTargetElement();
      const target: PigTarget = {
        id: minigame.nextTargetId,
        position,
        element,
        velocity: createPigVelocity(minigame.spawned),
        age: 0,
        bob: minigame.spawned * 0.8,
        hit: false,
        screenX: 0,
        screenY: 0,
        size: PIG_SHOOTER_TARGET_SIZE,
        visible: false,
      };
      minigame.nextTargetId += 1;
      minigame.spawned += 1;
      minigame.targets.push(target);
      if (minigameTargetsEl) minigameTargetsEl.appendChild(element);
    }
  }

  function distanceToScreenCenter(target: PigTarget, centerX: number, centerY: number): number {
    return Math.hypot(target.screenX - centerX, target.screenY - centerY);
  }

  function removePigTarget(target: PigTarget): void {
    const index = state.minigame.targets.indexOf(target);
    if (index >= 0) state.minigame.targets.splice(index, 1);
    target.element.remove();
  }

  function projectPigTargets(): void {
    const canvas = canvasRef.value;
    if (!canvas) return;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    getCameraForward(tempForward);
    for (const target of state.minigame.targets) {
      tempTargetPosition.copy(target.position);
      tempTargetPosition.y += Math.sin(target.bob * 3) * 0.035;
      camera.camera!.worldToScreen(tempTargetPosition, tempScreen);
      const depth = tempDelta.copy(tempTargetPosition).sub(state.position).dot(tempForward);
      target.visible = depth > 0.05 && tempScreen.x > -target.size && tempScreen.x < width + target.size && tempScreen.y > -target.size && tempScreen.y < height + target.size;
      target.screenX = tempScreen.x;
      target.screenY = tempScreen.y;
      target.element.classList.toggle("hidden", !target.visible);
      if (!target.visible) continue;
      const scale = clamp(1.2 - tempTargetPosition.distance(state.position) * 0.08, 0.72, 1.08);
      target.element.style.width = `${target.size}px`;
      target.element.style.height = `${target.size}px`;
      target.element.style.transform = `translate(${target.screenX - target.size / 2}px, ${target.screenY - target.size / 2}px) scale(${scale})`;
    }
  }

  function shootMinigame(): void {
    if (isChaseMinigameActive()) {
      shootChaseWeapon();
      return;
    }
    if (!isShooterMinigameActive() || state.minigame.fireCooldown > 0) return;
    state.minigame.fireCooldown = PIG_SHOOTER_FIRE_COOLDOWN;
    state.minigame.weaponKick = 1;
    if (muzzleFlashEnabled.value && minigameOverlayEl) {
      minigameOverlayEl.classList.remove("minigame-shot");
      void minigameOverlayEl.offsetWidth;
      minigameOverlayEl.classList.add("minigame-shot");
    }

    const canvas = canvasRef.value;
    const centerX = (canvas ? canvas.clientWidth : window.innerWidth) / 2;
    const centerY = (canvas ? canvas.clientHeight : window.innerHeight) / 2;

    const targets = [...state.minigame.targets];
    const boss = state.minigame.bossTarget;
    if (state.minigame.phase === 2 && boss && boss.visible && !boss.hit) {
      targets.push(boss);
    }

    const hit = targets
      .filter((target) => target.visible && !target.hit)
      .sort((a, b) => distanceToScreenCenter(a, centerX, centerY) - distanceToScreenCenter(b, centerX, centerY))
      .find((target) => distanceToScreenCenter(target, centerX, centerY) <= target.size * 0.48);

    if (!hit) {
      updateMinigameHud();
      return;
    }

    if (hit === boss) {
      state.minigame.bossHealth = Math.max(0, state.minigame.bossHealth - 1);
      state.minigame.totalPigsKilled += 1;
      bossHealthPercent.value = (state.minigame.bossHealth / state.minigame.bossMaxHealth) * 100;
      boss.element.classList.remove("hurt");
      void boss.element.offsetWidth;
      boss.element.classList.add("hurt");
      window.setTimeout(() => boss.element.classList.remove("hurt"), 220);
      updateMinigameHud();
      if (state.minigame.bossHealth <= 0) {
        handlePigWin();
      }
      return;
    }

    hit.hit = true;
    hit.element.classList.add("hit");
    window.setTimeout(() => removePigTarget(hit), 120);
    state.minigame.kills += 1;
    state.minigame.totalPigsKilled += 1;
    updateMinigameHud();

    if (state.minigame.phase === 1 && state.minigame.kills >= state.minigame.total) {
      window.setTimeout(() => transitionToPhase2(), 600);
    }
  }

  function updateMinigame(dt: number): void {
    if (!state.minigame.active) return;
    if (isChaseMinigameActive()) {
      updatePigKingChase(dt);
      return;
    }
    const weaponWasKicking = state.minigame.weaponKick > 0;

    if (state.minigame.phase === 1) {
      state.minigame.fireCooldown = Math.max(0, state.minigame.fireCooldown - dt);
      state.minigame.weaponKick = Math.max(0, state.minigame.weaponKick - dt * 5);

      for (const target of [...state.minigame.targets]) {
        target.age += dt;
        target.bob += dt;
        updatePigTargetPosition(target, dt);
      }

      spawnPigTargets();
      projectPigTargets();
      if (weaponWasKicking || state.minigame.weaponKick > 0) {
        drawMinigameWeapon();
      }
    } else {
      state.minigame.fireCooldown = Math.max(0, state.minigame.fireCooldown - dt);
      state.minigame.weaponKick = Math.max(0, state.minigame.weaponKick - dt * 5);

      const boss = state.minigame.bossTarget;
      if (boss && !boss.hit) {
        boss.age += dt;
        boss.bob += dt;
        updateBossPigPosition(boss, dt);
      }

      for (const target of [...state.minigame.targets]) {
        target.age += dt;
        target.bob += dt;
        updatePigTargetPosition(target, dt);
      }

      state.minigame.bossSpawnTimer -= dt;
      if (state.minigame.bossSpawnTimer <= 0) {
        state.minigame.bossSpawnTimer = BOSS_SPAWN_INTERVAL;
        spawnBossMinions();
      }

      const totalPigs = state.minigame.targets.filter((t) => !t.hit).length + (boss && !boss.hit ? 1 : 0);
      if (totalPigs > MAX_TOTAL_PIGS) {
        handlePigLoss();
        return;
      }

      projectPigTargets();
      if (boss && !boss.hit) {
        projectBossTarget(boss);
      }
      if (weaponWasKicking || state.minigame.weaponKick > 0) {
        drawMinigameWeapon();
      }
    }
  }

  function transitionToPhase2(): void {
    for (const t of state.minigame.targets) {
      if (!t.hit) t.element.remove();
    }
    state.minigame.targets = [];
    state.minigame.kills = 0;
    state.minigame.phase = 2;
    state.minigame.bossSpawnTimer = 1;
    minigamePhase.value = 2;
    bossName.value = BOSS_NAME;
    bossHealthPercent.value = 100;
    updateMinigameHud();
    spawnBossPig();
    startBossMusic();
  }

  function spawnBossPig(): void {
    const bounds = state.minigame.flightBounds ?? resolvePigFlightBounds();
    const pos = new pc.Vec3(
      (bounds.min.x + bounds.max.x) / 2,
      (bounds.min.y + bounds.max.y) / 2 + 0.5,
      (bounds.min.z + bounds.max.z) / 2,
    );
    const el = createBossPigEl();
    if (minigameTargetsEl) minigameTargetsEl.appendChild(el);
    const target: PigTarget = {
      id: state.minigame.nextTargetId,
      position: pos,
      element: el,
      velocity: new pc.Vec3(0.3, 0.15, -0.2),
      age: 0,
      bob: 0,
      hit: false,
      screenX: 0,
      screenY: 0,
      size: BOSS_SIZE,
      visible: false,
    };
    state.minigame.nextTargetId += 1;
    state.minigame.bossTarget = target;
  }

  function spawnBossMinions(): void {
    const minigame = state.minigame;
    if (!minigame.active || !minigame.config) return;
    const origin = minigame.config.spawnOrigin ?? [0, 0.3, 0];
    const count = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      if (minigame.targets.length >= MAX_TOTAL_PIGS) break;
      const off = PIG_SHOOTER_SPAWN_OFFSETS[minigame.spawned % PIG_SHOOTER_SPAWN_OFFSETS.length];
      const pos = new pc.Vec3(origin[0] + off[0], origin[1] + off[1], origin[2] + off[2]);
      const el = createPigTargetElement();
      if (minigameTargetsEl) minigameTargetsEl.appendChild(el);
      const target: PigTarget = {
        id: minigame.nextTargetId,
        position: pos,
        element: el,
        velocity: createPigVelocity(minigame.spawned),
        age: 0,
        bob: minigame.spawned * 0.8,
        hit: false,
        screenX: 0,
        screenY: 0,
        size: PIG_SHOOTER_TARGET_SIZE,
        visible: false,
      };
      minigame.nextTargetId += 1;
      minigame.spawned += 1;
      minigame.targets.push(target);
    }
  }

  function updateBossPigPosition(target: PigTarget, dt: number): void {
    const bounds = state.minigame.flightBounds ?? resolvePigFlightBounds();
    for (const axis of ["x", "y", "z"] as const) {
      const d = (target.velocity as any)[axis] * dt;
      if (d === 0) continue;
      tempCandidate.copy(target.position);
      (tempCandidate as any)[axis] += d;
      const bMin = (bounds.min as any)[axis];
      const bMax = (bounds.max as any)[axis];
      if ((tempCandidate as any)[axis] < bMin + PIG_SHOOTER_COLLISION_RADIUS || (tempCandidate as any)[axis] > bMax - PIG_SHOOTER_COLLISION_RADIUS) {
        (tempCandidate as any)[axis] = clamp((tempCandidate as any)[axis], bMin + PIG_SHOOTER_COLLISION_RADIUS, bMax - PIG_SHOOTER_COLLISION_RADIUS);
        (target.position as any)[axis] = (tempCandidate as any)[axis];
        (target.velocity as any)[axis] *= -1;
        continue;
      }
      if (state.colliders.some((c) => intersectsPigCollider(tempCandidate, c))) {
        (target.velocity as any)[axis] *= -1;
        continue;
      }
      (target.position as any)[axis] = (tempCandidate as any)[axis];
    }
  }

  function projectBossTarget(target: PigTarget): void {
    const canvas = canvasRef.value;
    if (!canvas) return;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    getCameraForward(tempForward);
    tempTargetPosition.copy(target.position);
    tempTargetPosition.y += Math.sin(target.bob * 2) * 0.05;
    camera.camera!.worldToScreen(tempTargetPosition, tempScreen);
    const depth = tempDelta.copy(tempTargetPosition).sub(state.position).dot(tempForward);
    target.visible = depth > 0.05 && tempScreen.x > -target.size && tempScreen.x < width + target.size && tempScreen.y > -target.size && tempScreen.y < height + target.size;
    target.screenX = tempScreen.x;
    target.screenY = tempScreen.y;
    target.element.classList.toggle("hidden", !target.visible);
    if (!target.visible) return;
    const s = clamp(1.2 - tempTargetPosition.distance(state.position) * 0.04, 0.68, 1.05);
    target.element.style.width = `${target.size}px`;
    target.element.style.height = `${target.size}px`;
    target.element.style.transform = `translate(${target.screenX - target.size / 2}px, ${target.screenY - target.size / 2}px) scale(${s})`;
  }

  function handlePigLoss(): void {
    const returnSpawn = state.minigame.roomId && state.minigame.roomId !== "public-area" ? `from-${state.minigame.roomId}` : undefined;
    stopBossMusic();
    stopMinigameTimer();
    state.minigame.lost = true;
    state.minigame.active = false;
    minigameActive.value = false;
    minigameLost.value = true;
    clearMoveInput();
    updateInteractButton();
    exitPointerLock();
    window.setTimeout(() => {
      minigameLost.value = false;
      for (const t of state.minigame.targets) t.element.remove();
      if (state.minigame.bossTarget) state.minigame.bossTarget.element.remove();
      clearChaseArtifacts();
      state.minigame.targets = [];
      state.minigame.bossTarget = null;
      state.minigame.active = false;
      state.minigame.mode = null;
      minigameMode.value = "";
      loadRoom("public-area", returnSpawn);
    }, 3000);
  }

  function exitMinigame(): void {
    const returnSpawn = state.minigame.roomId && state.minigame.roomId !== "public-area" ? `from-${state.minigame.roomId}` : undefined;
    stopBossMusic();
    stopMinigameTimer();
    for (const t of state.minigame.targets) t.element.remove();
    if (state.minigame.bossTarget) state.minigame.bossTarget.element.remove();
    clearChaseArtifacts();
    state.minigame.targets = [];
    state.minigame.bossTarget = null;
    state.minigame.active = false;
    state.minigame.mode = null;
    state.minigame.config = null;
    state.minigame.roomId = null;
    state.minigame.lost = false;
    state.minigame.won = false;
    minigameActive.value = false;
    minigameMode.value = "";
    minigameLost.value = false;
    minigameWon.value = false;
    minigamePhase.value = 1;
    bossHealthPercent.value = 100;
    bossName.value = "";
    clearMoveInput();
    updateInteractButton();
    exitPointerLock();
    loadRoom("public-area", returnSpawn);
  }

  function handlePigWin(): void {
    const wonRoomId = state.minigame.roomId;
    const wonConfig = state.minigame.config;
    const shouldRearmChase = wonConfig?.type === "pig-king-chase" && wonRoomId === state.currentRoom?.id;
    stopBossMusic();
    stopMinigameTimer();
    state.minigame.won = true;
    state.minigame.active = false;
    state.minigame.totalTime = (performance.now() - state.minigame.startTime) / 1000;
    minigameActive.value = false;
    minigameWon.value = true;
    const mins = Math.floor(state.minigame.totalTime / 60);
    const secs = Math.floor(state.minigame.totalTime % 60);
    minigameTotalTime.value = `${mins}:${secs.toString().padStart(2, "0")}`;
    clearMoveInput();
    updateInteractButton();
    exitPointerLock();
    window.setTimeout(() => {
      minigameWon.value = false;
      if (state.minigame.bossTarget) state.minigame.bossTarget.element.remove();
      clearChaseArtifacts();
      state.minigame.bossTarget = null;
      state.minigame.targets = [];
      if (state.minigame.roomId && state.minigame.config?.type !== "pig-king-chase") state.minigame.completedRooms.add(state.minigame.roomId);
      state.minigame.active = false;
      state.minigame.mode = null;
      minigameMode.value = "";
      if (shouldRearmChase && state.currentRoom && wonConfig) {
        armPigKingChaseTrigger(state.currentRoom, wonConfig);
      }
    }, 5000);
  }

  function createBossPigEl(): HTMLElement {
    const el = document.createElement("img");
    el.className = "pig-target boss hidden";
    el.src = "/images/boss_pig.png";
    el.alt = "";
    el.draggable = false;
    return el;
  }

  function startBossMusic(): void {
    try {
      if (!bossMusic) {
        bossMusic = new Audio("/music/Vordt of the Boreal Valley.mp3");
        bossMusic.loop = true;
        bossMusic.volume = 0.5;
      }
      bossMusic.currentTime = 0;
      bossMusic.play().catch(() => {});
    } catch { /* ignore */ }
  }

  function stopBossMusic(): void {
    try {
      if (bossMusic) {
        bossMusic.pause();
        bossMusic.currentTime = 0;
      }
    } catch { /* ignore */ }
  }

  function startMinigameTimer(): void {
    stopMinigameTimer();
    minigameTimerInterval = setInterval(() => {
      if (!state.minigame.active) {
        stopMinigameTimer();
        return;
      }
      const elapsed = (performance.now() - state.minigame.startTime) / 1000;
      const mins = Math.floor(elapsed / 60);
      const secs = Math.floor(elapsed % 60);
      minigameTimer.value = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }, 200);
  }

  function stopMinigameTimer(): void {
    if (minigameTimerInterval) {
      clearInterval(minigameTimerInterval);
      minigameTimerInterval = null;
    }
  }

  function updateMinigameHud(): void {
    if (isChaseMinigameActive()) {
      updateChaseHud();
      return;
    }
    if (state.minigame.phase === 1) {
      const remaining = Math.max(0, state.minigame.total - state.minigame.kills);
      minigameKills.value = `KILLS ${state.minigame.kills}/${state.minigame.total}`;
      minigameAmmo.value = `SHELL ${remaining}`;
    } else {
      minigameKills.value = `BOSS ${state.minigame.totalPigsKilled}`;
      minigameAmmo.value = `HP ${state.minigame.bossHealth}/${state.minigame.bossMaxHealth}`;
    }
  }

  function startPigShooter(room: RoomConfig, config: MinigameConfig): void {
    clearChaseArtifacts();
    clearMoveInput();
    state.hasStarted = true;
    hasStarted.value = true;
    state.minigame.active = true;
    state.minigame.mode = config.type;
    state.minigame.config = config;
    state.minigame.roomId = room.id;
    state.minigame.phase = 1;
    state.minigame.kills = 0;
    state.minigame.spawned = 0;
    state.minigame.total = Math.max(1, config.spawnCount ?? 10);
    state.minigame.nextTargetId = 0;
    state.minigame.fireCooldown = 0;
    state.minigame.weaponKick = 0;
    state.minigame.flightBounds = resolvePigFlightBounds();
    state.minigame.targets = [];
    state.minigame.bossHealth = BOSS_HP;
    state.minigame.bossMaxHealth = BOSS_HP;
    state.minigame.bossTarget = null;
    state.minigame.bossSpawnTimer = 0;
    state.minigame.totalPigsKilled = 0;
    state.minigame.startTime = performance.now();
    state.minigame.lost = false;
    state.minigame.won = false;
    state.minigame.totalTime = 0;
    if (minigameTargetsEl) minigameTargetsEl.replaceChildren();
    minigameActive.value = true;
    minigameMode.value = config.type;
    minigamePhase.value = 1;
    minigameLost.value = false;
    minigameWon.value = false;
    minigameTimer.value = "00:00";
    bossHealthPercent.value = 100;
    bossName.value = "";
    startVisible.value = false;
    updateInteractButton();
    updateMinigameHud();
    drawMinigameWeapon();
    spawnPigTargets();
    startMinigameTimer();
    requestPointerLock();
    exitPointerLock();
    requestPointerLock();
  }

  function stopMinigame(markComplete: boolean): void {
    if (!state.minigame.active && !state.minigame.targets.length && !hasChaseArtifacts()) return;
    if (markComplete && state.minigame.roomId) {
      state.minigame.completedRooms.add(state.minigame.roomId);
    }
    stopBossMusic();
    stopMinigameTimer();
    clearChaseArtifacts();
    for (const target of state.minigame.targets) {
      target.element.remove();
    }
    if (state.minigame.bossTarget) {
      state.minigame.bossTarget.element.remove();
      state.minigame.bossTarget = null;
    }
    state.minigame.active = false;
    state.minigame.mode = null;
    state.minigame.config = null;
    state.minigame.roomId = null;
    state.minigame.targets = [];
    state.minigame.fireCooldown = 0;
    state.minigame.weaponKick = 0;
    state.minigame.flightBounds = null;
    state.minigame.bossTarget = null;
    state.minigame.lost = false;
    state.minigame.won = false;
    minigameActive.value = false;
    minigameMode.value = "";
    minigameLost.value = false;
    minigameWon.value = false;
    minigamePhase.value = 1;
    bossHealthPercent.value = 100;
    bossName.value = "";
    clearMoveInput();
    updateInteractButton();
  }

  function maybeStartMinigame(room: RoomConfig): void {
    const config = room.minigame;
    if (!config) return;
    if (config.type === "pig-shooter") {
      if (!debugMinigameEnabled.value) return;
      if (state.minigame.completedRooms.has(room.id)) return;
      if (config.trigger !== "on-enter-once-per-session") return;
      startPigShooter(room, config);
      return;
    }
    if (config.type === "pig-king-chase" && (config.trigger === "front-distance-once-per-session" || config.trigger === "fixed-point-once-per-session" || config.trigger === "fixed-point-repeat")) {
      armPigKingChaseTrigger(room, config);
    }
  }

  function handleMinigamePointerDown(event: PointerEvent): void {
    if (!isMinigameActive() || event.button > 0) return;
    const target = event.target as HTMLElement | null;
    if (isChaseMinigameActive() && event.pointerType === "touch" && !target?.closest(".mobile-fire-button")) {
      return;
    }
    event.preventDefault();
    state.hasStarted = true;
    hasStarted.value = true;
    startVisible.value = false;
    requestPointerLock();
    fireMinigame();
  }

  function applySplatTransform(splat: pc.Entity): void {
    splat.setLocalEulerAngles(SPLAT_RUNTIME_EULER);
  }

  function makePlaceholderMaterial(color: pc.Color, diffuseBoost: number, emissiveBoost: number): pc.StandardMaterial {
    const material = new pc.StandardMaterial();
    material.diffuse = new pc.Color(
      clamp(color.r * diffuseBoost, 0, 1),
      clamp(color.g * diffuseBoost, 0, 1),
      clamp(color.b * diffuseBoost, 0, 1),
    );
    material.emissive = new pc.Color(
      clamp(color.r * emissiveBoost, 0, 1),
      clamp(color.g * emissiveBoost, 0, 1),
      clamp(color.b * emissiveBoost, 0, 1),
    );
    material.metalness = 0;
    material.gloss = 0.18;
    material.update();
    return material;
  }

  function addBoxVisual(name: string, center: [number, number, number], size: [number, number, number], material: pc.StandardMaterial, opacity: number): pc.Entity {
    const entity = new pc.Entity(name);
    entity.addComponent("render", { type: "box" });
    entity.setLocalPosition(...center);
    entity.setLocalScale(...size);
    const visualMaterial = material.clone();
    visualMaterial.opacity = opacity;
    visualMaterial.blendType = pc.BLEND_NORMAL;
    visualMaterial.update();
    entity.render!.material = visualMaterial;
    state.currentRoomEntity!.addChild(entity);
    return entity;
  }

  function createPlaceholderRoom(room: RoomConfig): void {
    const color = colorFromHex(room.placeholder?.color ?? "#78d6c6");
    const floorMaterial = makePlaceholderMaterial(color, 0.9, 0.24);
    const wallMaterial = makePlaceholderMaterial(color, 0.72, 0.18);
    const accentMaterial = makePlaceholderMaterial(new pc.Color(0.95, 0.82, 0.5), 0.92, 0.32);

    const min = vec(room.bounds?.min ?? [-6, 0, -6]);
    const max = vec(room.bounds?.max ?? [6, 3, 6]);
    const width = max.x - min.x;
    const depth = max.z - min.z;

    addBoxVisual("Floor", [0, -0.04, 0], [width, 0.08, depth], floorMaterial, 1);
    addBoxVisual("BackWall", [0, 1.5, min.z], [width, 3, 0.08], wallMaterial, 0.9);
    addBoxVisual("FrontWall", [0, 1.5, max.z], [width, 3, 0.08], wallMaterial, 0.72);
    addBoxVisual("LeftWall", [min.x, 1.5, 0], [0.08, 3, depth], wallMaterial, 0.78);
    addBoxVisual("RightWall", [max.x, 1.5, 0], [0.08, 3, depth], wallMaterial, 0.78);
    addBoxVisual("CenterGuide", [0, 0.04, 0], [Math.min(width * 0.62, 8), 0.035, 0.08], accentMaterial, 0.9);

    for (const collider of room.colliders ?? []) {
      addBoxVisual(`Collider:${collider.id ?? "box"}`, (collider.center ?? [0, 1, 0]) as [number, number, number], (collider.size ?? [1, 1, 1]) as [number, number, number], wallMaterial, DEBUG_COLLISION ? 0.16 : 0);
    }
  }

  function normalizeCollider(collider: RawCollider): NormalizedCollider {
    const center = vec(collider.center ?? [0, 1, 0]);
    if (collider.type === "cylinder") {
      const hh = (collider.height ?? 1) / 2;
      const normalized: NormalizedCollider = {
        id: collider.id,
        type: "cylinder",
        center,
        radius: collider.radius ?? 0.5,
        height: collider.height ?? 1,
        minY: center.y - hh,
        maxY: center.y + hh,
      };
      return normalized;
    }
    const size = vec(collider.size ?? [1, 1, 1]);
    const yaw = collider.yaw ?? 0;
    const radians = yaw * Math.PI / 180;
    const normalized: NormalizedCollider = {
      id: collider.id,
      type: "box",
      center,
      size,
      yaw,
      halfX: size.x / 2,
      halfY: size.y / 2,
      halfZ: size.z / 2,
      minY: center.y - size.y / 2,
      maxY: center.y + size.y / 2,
      cosine: Math.cos(radians),
      sine: Math.sin(radians),
    };
    return normalized;
  }

  function normalizeDoor(door: RawDoor): NormalizedDoor {
    const center = vec(door.center ?? [0, 1.2, 0]);
    const promptCenter = vec(door.promptCenter ?? door.center ?? [0, 1.45, 0]);
    const forward = normalizeVec(door.forward ? vec(door.forward) : new pc.Vec3(0, 0, 1));
    return {
      ...door,
      promptRadius: door.promptRadius ?? DEFAULT_PROMPT_RADIUS,
      lookAngle: door.lookAngle ?? DEFAULT_LOOK_ANGLE,
      center,
      promptCenter,
      forward,
      aabb: toAabb(door),
      promptElement: undefined as any,
      promptVisibility: 0,
      promptHidden: true,
      promptX: null,
      promptY: null,
      promptOpacity: null,
      promptScale: null,
    };
  }

  function buildRoomCollision(room: RoomConfig): void {
    const colliders = [...(room.colliders ?? [])];
    state.usesBoundsCollisionFallback = !colliders.length;
    if (!colliders.length && room.bounds) {
      const min = room.bounds.min;
      const max = room.bounds.max;
      colliders.push(
        { id: "bounds-back", type: "box", center: [(min[0] + max[0]) / 2, 1.5, min[2] - 0.25], size: [max[0] - min[0], 3, 0.5] },
        { id: "bounds-front", type: "box", center: [(min[0] + max[0]) / 2, 1.5, max[2] + 0.25], size: [max[0] - min[0], 3, 0.5] },
        { id: "bounds-left", type: "box", center: [min[0] - 0.25, 1.5, (min[2] + max[2]) / 2], size: [0.5, 3, max[2] - min[2]] },
        { id: "bounds-right", type: "box", center: [max[0] + 0.25, 1.5, (min[2] + max[2]) / 2], size: [0.5, 3, max[2] - min[2]] },
      );
    }
    state.colliders = colliders.map(normalizeCollider);
    state.doorTriggers = (room.doors ?? []).map((door) => normalizeDoor(door));
  }

  function buildDoorPrompts(room: RoomConfig): void {
    if (!doorPromptsEl) return;
    doorPromptsEl.replaceChildren();
    for (const d of state.doorTriggers) {
      const el = document.createElement("span");
      el.className = "door-prompt-ring hidden";
      el.style.width = DOOR_PROMPT_SCREEN_PIXELS + "px";
      el.style.height = DOOR_PROMPT_SCREEN_PIXELS + "px";
      doorPromptsEl.appendChild(el);
      d.promptElement = el;
      d.promptVisibility = 0;
      d.promptHidden = true;
      d.promptX = null;
      d.promptY = null;
      d.promptOpacity = null;
      d.promptScale = null;
    }
  }

  function resolveSpawn(room: RoomConfig, spawnName?: string): RawSpawn {
    return (spawnName && room.spawns?.[spawnName]) || room.spawn || { position: [0, PLAYER_EYE_HEIGHT, 0], yaw: 0 };
  }

  function applySpawn(spawn: RawSpawn): void {
    const position = spawn.position ?? [0, PLAYER_EYE_HEIGHT, 0];
    state.floorTop = resolveFloorTop(position);
    state.crouchTransition = null;
    state.position.set(position[0], state.floorTop + currentEyeHeight(), position[2]);
    state.yaw = spawn.yaw ?? 0;
    state.pitch = spawn.pitch ?? 0;
    updateCameraTransform();
    updateDebugCoordinate();
  }

  function mergeUnrealRoom(room: RoomConfig): RoomConfig {
    const unreal = state.unrealRoomsById.get(room.id) ?? (room.unrealMap ? state.unrealRoomsById.get(room.unrealMap) : undefined);
    if (!unreal) return room;
    const unw: UnrealRoom = unreal;
    return {
      ...room,
      spawn: (unw as any).spawn ?? room.spawn,
      spawns: { ...(room.spawns ?? {}), ...((unw as any).spawns ?? {}) },
      bounds: (unw as any).bounds ?? room.bounds,
      colliders: ((unw as any).colliders?.length ? (unw as any).colliders : undefined) ?? room.colliders,
      doors: ((unw as any).doors?.length ? (unw as any).doors : undefined) ?? (room.doors ?? []),
    };
  }

  function unloadCurrentRoom(): void {
    if (state.currentRoomEntity) {
      state.currentRoomEntity.destroy();
      state.currentRoomEntity = null;
    }
    if (state.currentSplatAsset) {
      state.currentSplatAsset.unload();
      app.assets.remove(state.currentSplatAsset);
      state.currentSplatAsset = null;
    }
    state.colliders = [];
    state.usesBoundsCollisionFallback = false;
    state.doorTriggers = [];
    chaseBoundsCache = null;
    if (doorPromptsEl) doorPromptsEl.replaceChildren();
  }

  function unloadCurrentRoomVisuals(): void {
    if (state.currentRoomEntity) {
      state.currentRoomEntity.destroy();
      state.currentRoomEntity = null;
    }
    if (state.currentSplatAsset) {
      state.currentSplatAsset.unload();
      app.assets.remove(state.currentSplatAsset);
      state.currentSplatAsset = null;
    }
  }

  async function loadAsset(url: string, type: string, filename?: string, onProgress?: (loaded: number, total: number) => void): Promise<pc.Asset> {
    return new Promise((resolve, reject) => {
      let progressAsset: pc.Asset | null = null;
      const removeProgressListener = () => {
        if (progressAsset && onProgress) progressAsset.off("progress", onProgress as any);
      };
      const callback = (error: string | null, asset?: pc.Asset) => {
        removeProgressListener();
        if (error) reject(new Error(error));
        else resolve(asset!);
      };
      if (filename && (app.assets as any).loadFromUrlAndFilename) {
        (app.assets as any).loadFromUrlAndFilename(url, filename, type, callback);
      } else {
        app.assets.loadFromUrl(url, type, callback);
      }
      if (onProgress) {
        progressAsset = app.assets.getByUrl(url) ?? null;
        progressAsset?.on("progress", onProgress as any);
      }
    });
  }


  async function loadAssetWithProgress(url: string, type: string): Promise<pc.Asset> {
    if (type !== "gsplat") return loadAsset(url, type);
    const startedAt = performance.now();
    const filename = decodeURIComponent(url.split("/").pop() || "asset.sog");
    updateLoadingProgress(url, 0, 0, startedAt);
    const asset = await loadCachedSplatAsset(url, filename, startedAt);
    asset.name = filename;
    return asset;
  }

  async function isValidSplatBlob(url: string, blob: Blob): Promise<boolean> {
    const expectedBytes = SPLAT_RESOURCE_BYTES[url] ?? SPLAT_RESOURCE_BYTES[decodeURI(url)];
    if (expectedBytes && blob.size !== expectedBytes) return false;
    if (blob.size < 1024) return false;
    const header = await blob.slice(0, 4).arrayBuffer();
    if (header.byteLength < 4) return false;
    return new DataView(header).getUint32(0, false) === SPLAT_ZIP_MAGIC;
  }

  async function loadCachedSplatAsset(url: string, filename: string, startedAt: number): Promise<pc.Asset> {
    if (!("caches" in window)) {
      const asset = await loadAsset(url, "gsplat", filename, (loaded, total) => {
        updateLoadingProgress(url, loaded, total, startedAt);
      });
      updateLoadingProgress(url, SPLAT_RESOURCE_BYTES[url] ?? 0, SPLAT_RESOURCE_BYTES[url] ?? 0, startedAt);
      return asset;
    }

    try {
      const cache = await caches.open(SPLAT_CACHE_NAME);
      const cacheKey = getSplatCacheKey(url);
      const cached = await cache.match(cacheKey);
      if (cached) {
        const cachedBlob = await cached.blob();
        if (!await isValidSplatBlob(url, cachedBlob)) {
          await cache.delete(cacheKey);
        } else {
          updateLoadingProgress(url, cachedBlob.size, cachedBlob.size || SPLAT_RESOURCE_BYTES[url] || 0, startedAt);
          return loadSplatBlobAsset(cachedBlob, filename);
        }
      }

      const blob = await fetchSplatBlob(url, startedAt);
      if (!await isValidSplatBlob(url, blob)) {
        throw new Error(`${url} is not a valid .sog asset`);
      }
      await cache.put(cacheKey, new Response(blob, {
        headers: {
          "Content-Type": "model/vnd.gsplat",
        },
      }));
      return loadSplatBlobAsset(blob, filename);
    } catch (error) {
      console.warn("Splat cache was not used.", error);
      const asset = await loadAsset(url, "gsplat", filename, (loaded, total) => {
        updateLoadingProgress(url, loaded, total, startedAt);
      });
      updateLoadingProgress(url, SPLAT_RESOURCE_BYTES[url] ?? 0, SPLAT_RESOURCE_BYTES[url] ?? 0, startedAt);
      return asset;
    }
  }

  async function fetchSplatBlob(url: string, startedAt: number): Promise<Blob> {
    const response = await fetch(url, { cache: "reload" });
    if (!response.ok) throw new Error(`${url} ${response.status}`);

    const fallbackTotal = SPLAT_RESOURCE_BYTES[url] ?? 0;
    const headerTotal = Number(response.headers.get("content-length") ?? 0);
    const total = Number.isFinite(headerTotal) && headerTotal > 0 ? headerTotal : fallbackTotal;

    if (!response.body) {
      const blob = await response.blob();
      updateLoadingProgress(url, blob.size, total || blob.size, startedAt);
      return blob;
    }

    const reader = response.body.getReader();
    const chunks: BlobPart[] = [];
    let loaded = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      chunks.push(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength) as ArrayBuffer);
      loaded += value.byteLength;
      updateLoadingProgress(url, loaded, total, startedAt);
    }

    const blob = new Blob(chunks, {
      type: response.headers.get("content-type") || "application/octet-stream",
    });
    updateLoadingProgress(url, blob.size, total || blob.size, startedAt);
    return blob;
  }

  async function loadSplatBlobAsset(blob: Blob, filename: string): Promise<pc.Asset> {
    const objectUrl = URL.createObjectURL(blob);
    try {
      return await loadAsset(objectUrl, "gsplat", filename);
    } finally {
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
  }

  async function loadRoomSplatOrPlaceholder(room: RoomConfig): Promise<void> {
    const tier: any = state.config?.tiers[state.tier];
    const resourceTierVal = room.splat?.[tier.lod] ? tier.lod : room.splat?.high ? "high" : room.splat?.medium ? "medium" : room.splat?.low ? "low" : null;
    const url = resourceTierVal ? room.splat![resourceTierVal as string] : null;
    setResourceTier(resourceTierVal ?? "placeholder");
    if (!url) {
      createPlaceholderRoom(room);
      setAssetNotice("This room has no splat resource configured, showing placeholder scene.");
      return;
    }

    setStatus("Loading splat");
    try {
      const asset = await loadAssetWithProgress(url, "gsplat");
      state.currentSplatAsset = asset;
      const splat = new pc.Entity(`Splat:${room.id}`);
      splat.addComponent("gsplat", { asset });
      (splat as any).gsplat.unified = true;
      (splat as any).gsplat.highQualitySH = state.tier === "high";
      applySplatTransform(splat);
      state.currentRoomEntity!.addChild(splat);
    } catch (e: any) {
      setResourceTier("placeholder");
      createPlaceholderRoom(room);
      if (url && await assetExists(url)) {
        setAssetNotice(`Splat failed to load, showing placeholder scene. ${e.message}`);
      } else {
        setAssetNotice(`Missing ${url}. Please convert it and place it under public/content/splats.`);
      }
    }
  }

  async function loadUnrealLayout(url: string | undefined): Promise<void> {
    if (!url) return;
    try {
      const layout: UnrealLayout = await fetchJson(url);
      if (layout?.rooms) {
        state.unrealRoomsById = new Map(Object.entries(layout.rooms));
      }
    } catch (error: any) {
      console.warn("Unreal layout was not loaded.", error);
      showToast("Layout was not loaded, using manifest colliders and spawn points.");
    }
  }

  async function loadExhibits(): Promise<void> {
    try {
      const data = await fetchJson(EXHIBITS_URL);
      if (data?.exhibits) {
        EXHIBITS.length = 0;
        for (const ex of data.exhibits) {
          EXHIBITS.push(ex);
        }
        console.log(`Loaded ${EXHIBITS.length} exhibits`);
      }
    } catch (error: any) {
      console.warn("Exhibits data was not loaded.", error);
    }
  }

  async function loadRoom(roomId: string, spawnName?: string): Promise<void> {
    const room = state.roomsById.get(roomId);
    if (!room) {
      showToast(`Room not found: ${roomId}`, true);
      return;
    }

    stopMinigame(false);
    let loadedRoom: RoomConfig | null = null;
    state.isTransitioning = true;
    state.activeDoor = null;
    state.nearbyDoorIds.clear();
    setAssetNotice("");
    updateInteractButton();
    setFade(true);
    setStatus("Loading");
    await wait(220);

    try {
      unloadCurrentRoom();

      const mergedRoom = mergeUnrealRoom(room);
      state.currentRoom = mergedRoom;
      roomTitle.value = mergedRoom.title;
      state.currentRoomEntity = new pc.Entity(`Room:${mergedRoom.id}`);
      app.root.addChild(state.currentRoomEntity);
      buildRoomCollision(mergedRoom);
      buildDoorPrompts(mergedRoom);
      await loadRoomSplatOrPlaceholder(mergedRoom);
      applySpawn(resolveSpawn(mergedRoom, spawnName));
      updateMinimapState();
      loadedRoom = mergedRoom;

      setStatus("");
    } catch (error: any) {
      console.error(error);
      setStatus("加载失败");
      showToast(`房间加载失败: ${error.message}`, true);
    } finally {
      setFade(false);
      await wait(180);
      state.isTransitioning = false;
      if (loadedRoom) maybeStartMinigame(loadedRoom);
      if (loadedRoom && !state.hasStarted) startVisible.value = true;
    }
  }

  async function reloadCurrentRoomVisuals(): Promise<void> {
    if (!state.currentRoom) return;

    const room = state.currentRoom;
    const savedPosition = state.position.clone();
    const savedYaw = state.yaw;
    const savedPitch = state.pitch;
    const savedFloorTop = state.floorTop;

    state.isTransitioning = true;
    setAssetNotice("");
    setFade(true);
    setStatus("Loading");
    await wait(120);

    try {
      unloadCurrentRoomVisuals();
      state.currentRoomEntity = new pc.Entity(`Room:${room.id}`);
      app.root.addChild(state.currentRoomEntity);
      await loadRoomSplatOrPlaceholder(room);
      state.position.copy(savedPosition);
      state.yaw = savedYaw;
      state.pitch = savedPitch;
      state.floorTop = savedFloorTop;
      updateCameraTransform();
      updateDebugCoordinate();
      setStatus("");
    } catch (error: any) {
      console.error(error);
      setStatus("Load failed");
      showToast(`Room reload failed: ${error.message}`, true);
    } finally {
      setFade(false);
      await wait(120);
      state.isTransitioning = false;
    }
  }

  function drawDebugCollider(collider: NormalizedCollider, color: pc.Color): void {
    if (collider.type === "cylinder") {
      const bottom = collider.minY ?? collider.center.y - collider.height! / 2;
      const top = collider.maxY ?? collider.center.y + collider.height! / 2;
      const steps = 16;
      for (let index = 0; index < steps; index += 1) {
        const angleA = (index / steps) * Math.PI * 2;
        const angleB = ((index + 1) / steps) * Math.PI * 2;
        const bottomA = new pc.Vec3(collider.center.x + Math.cos(angleA) * collider.radius!, bottom, collider.center.z + Math.sin(angleA) * collider.radius!);
        const bottomB = new pc.Vec3(collider.center.x + Math.cos(angleB) * collider.radius!, bottom, collider.center.z + Math.sin(angleB) * collider.radius!);
        const topA = new pc.Vec3(bottomA.x, top, bottomA.z);
        const topB = new pc.Vec3(bottomB.x, top, bottomB.z);
        app.drawLine(bottomA, bottomB, color, false);
        app.drawLine(topA, topB, color, false);
        if (index % 4 === 0) app.drawLine(bottomA, topA, color, false);
      }
      return;
    }

    const halfX = collider.halfX ?? collider.size!.x / 2;
    const halfY = collider.halfY ?? collider.size!.y / 2;
    const halfZ = collider.halfZ ?? collider.size!.z / 2;
    const cosine = collider.cosine ?? Math.cos((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const sine = collider.sine ?? Math.sin((collider.yaw ?? 0) * pc.math.DEG_TO_RAD);
    const lower: pc.Vec3[] = [];
    const upper: pc.Vec3[] = [];
    for (const [x, z] of [[-halfX, -halfZ], [halfX, -halfZ], [halfX, halfZ], [-halfX, halfZ]]) {
      const worldX = collider.center.x + cosine * x + sine * z;
      const worldZ = collider.center.z - sine * x + cosine * z;
      lower.push(new pc.Vec3(worldX, collider.center.y - halfY, worldZ));
      upper.push(new pc.Vec3(worldX, collider.center.y + halfY, worldZ));
    }
    for (let index = 0; index < 4; index += 1) {
      const next = (index + 1) % 4;
      app.drawLine(lower[index], lower[next], color, false);
      app.drawLine(upper[index], upper[next], color, false);
      app.drawLine(lower[index], upper[index], color, false);
    }
  }

  function drawDebugTriggers(): void {
    const nearColor = new pc.Color(0.48, 0.84, 0.78, 0.85);
    const idleColor = new pc.Color(0.48, 0.84, 0.78, 0.35);
    const colliderColor = new pc.Color(0.98, 0.42, 0.24, 0.6);
    const boundsColor = new pc.Color(0.58, 0.68, 0.88, 0.5);

    if (DEBUG_COLLISION) {
      for (const collider of state.colliders) {
        drawDebugCollider(collider, colliderColor);
      }
    }

    if (DEBUG_DOORS) {
      for (const door of state.doorTriggers) {
        app.drawWireAlignedBox(door.aabb.min, door.aabb.max, state.nearbyDoorIds.has(door.id) ? nearColor : idleColor, false);
      }
    }

    if (DEBUG_BOUNDS && state.currentRoom?.bounds) {
      const b = state.currentRoom.bounds;
      const bMin = new pc.Vec3(b.min[0], b.min[1], b.min[2]);
      const bMax = new pc.Vec3(b.max[0], b.max[1], b.max[2]);
      app.drawWireAlignedBox(bMin, bMax, boundsColor, false);
    }
  }

  function drawDebugExhibits(): void {
    const color = new pc.Color(0.88, 0.58, 0.88, 0.55);
    const activeColor = new pc.Color(0.88, 0.58, 0.88, 0.85);
    const roomExhibits = EXHIBITS.filter((e) => e.roomId === state.currentRoom?.id);
    if (roomExhibits.length) {
      console.log(`Drawing ${roomExhibits.length} exhibit debug boxes`);
    }
    for (const ex of roomExhibits) {
      const c = ex === activeExhibit ? activeColor : color;
      const pos = vec(ex.position);
      const half = ex.promptRadius;
      const min = new pc.Vec3(pos.x - half, pos.y - half, pos.z - half);
      const max = new pc.Vec3(pos.x + half, pos.y + half, pos.z + half);
      app.drawWireAlignedBox(min, max, c, false);
    }
  }

  function setupResponsiveViewport(): void {
    let frame = 0;
    let settleTimer: ReturnType<typeof setTimeout> = 0 as any;
    const resize = () => {
      app.updateCanvasSize();
      camera.camera!.aspectRatio = (canvasRef.value?.clientWidth ?? 1) / Math.max(canvasRef.value?.clientHeight ?? 1, 1);
    };
    const scheduleResize = () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
      frame = window.requestAnimationFrame(resize);
      settleTimer = window.setTimeout(resize, 250);
    };
    window.addEventListener("resize", scheduleResize, { passive: true });
    window.addEventListener("orientationchange", scheduleResize, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", scheduleResize, { passive: true });
    }
    resize();
  }

  function updateXrAvailability(): void {
    const xr = app?.xr;
    xrSupported.value = Boolean(xr?.supported);
    xrAvailable.value = Boolean(xr?.supported && xr.isAvailable(pc.XRTYPE_VR));
    if (!xrSupported.value) xrStatus.value = "此浏览器不支持 WebXR";
    else if (!xrAvailable.value) xrStatus.value = "未检测到可用 VR 设备";
    else if (!xrActive.value) xrStatus.value = "VR 已就绪";
  }

  function setStartedFromXr(): void {
    state.hasStarted = true;
    hasStarted.value = true;
    startVisible.value = false;
    exitPointerLock();
  }

  async function prepareXrQuality(): Promise<void> {
    if (state.config?.tiers.high && state.tier !== "high") {
      await setRenderQuality("high");
    }
    app.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, XR_MAX_PIXEL_RATIO);
  }

  async function enterVr(): Promise<void> {
    if (!app?.xr || !camera.camera) return;
    updateXrAvailability();
    if (!xrSupported.value) {
      showToast("当前浏览器不支持 WebXR。请在头显浏览器中通过 HTTPS 打开。", true);
      return;
    }
    if (!xrAvailable.value) {
      showToast("未检测到可用 VR 会话。请确认使用 HTTPS 并已启用头显浏览器的 WebXR。", true);
      return;
    }

    try {
      xrStatus.value = "正在进入 VR";
      setStartedFromXr();
      app.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, XR_MAX_PIXEL_RATIO);
      updateCameraTransform();
      await new Promise<void>((resolve, reject) => {
        app.xr!.start(camera.camera!, pc.XRTYPE_VR, pc.XRSPACE_LOCALFLOOR, {
          framebufferScaleFactor: XR_FRAMEBUFFER_SCALE,
          optionalFeatures: ["bounded-floor"],
          callback: (error: Error | null) => {
            if (error) reject(error);
            else resolve();
          },
        });
      });
      await prepareXrQuality();
    } catch (error: any) {
      xrStatus.value = "VR 启动失败";
      configureTier(state.config?.tiers?.[state.tier]);
      showToast(`VR 启动失败: ${error?.message ?? error}`, true);
    }
  }

  function exitVr(): void {
    if (app?.xr?.active) app.xr.end();
  }

  function chooseXrMoveAxes(gamepad: Gamepad): { x: number; y: number } {
    const axes = gamepad.axes ?? [];
    const candidates = [
      { x: axes[2] ?? 0, y: axes[3] ?? 0 },
      { x: axes[0] ?? 0, y: axes[1] ?? 0 },
    ];
    return candidates.reduce((best, next) => {
      return Math.hypot(next.x, next.y) > Math.hypot(best.x, best.y) ? next : best;
    }, candidates[0]);
  }

  function moveXrPlayer(dt: number): void {
    if (!app?.xr?.active) return;
    let moveX = 0;
    let moveZ = 0;
    for (const inputSource of app.xr.input.inputSources) {
      const gamepad = inputSource.gamepad;
      if (!gamepad) continue;
      const axes = chooseXrMoveAxes(gamepad);
      if (Math.hypot(axes.x, axes.y) < XR_STICK_DEADZONE) continue;
      moveX += axes.x;
      moveZ += -axes.y;
    }
    const length = Math.hypot(moveX, moveZ);
    if (length < XR_STICK_DEADZONE) return;

    getCameraForward(tempForward);
    tempForward.y = 0;
    if (tempForward.lengthSq() < 0.0001) tempForward.set(0, 0, -1);
    tempForward.normalize();
    tempRight.set(tempForward.z * -1, 0, tempForward.x);
    tempDelta
      .copy(tempForward)
      .mulScalar(moveZ / Math.max(1, length))
      .add(tempRight.mulScalar(moveX / Math.max(1, length)))
      .mulScalar(WALK_SPEED * dt);
    moveWithCollision(tempDelta.x, tempDelta.z);
  }

  function isValidTeleportTarget(target: pc.Vec3): boolean {
    if (!state.currentRoom?.bounds) return false;
    const b = state.currentRoom.bounds;
    if (
      target.x < b.min[0] + PLAYER_RADIUS ||
      target.x > b.max[0] - PLAYER_RADIUS ||
      target.z < b.min[2] + PLAYER_RADIUS ||
      target.z > b.max[2] - PLAYER_RADIUS
    ) {
      return false;
    }
    tempCandidate.set(target.x, state.floorTop + currentEyeHeight(), target.z);
    return !collidesAt(tempCandidate);
  }

  function getXrTeleportTarget(inputSource: pc.XrInputSource, target: pc.Vec3): boolean {
    tempXrOrigin.copy(inputSource.getOrigin());
    tempXrDirection.copy(inputSource.getDirection()).normalize();
    if (Math.abs(tempXrDirection.y) < 0.001) return false;
    const t = (state.floorTop - tempXrOrigin.y) / tempXrDirection.y;
    if (t < XR_TELEPORT_MIN_DISTANCE || t > XR_TELEPORT_MAX_DISTANCE) return false;
    target.copy(tempXrOrigin).add(tempXrDirection.mulScalar(t));
    target.y = state.floorTop;
    return isValidTeleportTarget(target);
  }

  function setXrRay(inputSource: pc.XrInputSource): pc.Ray {
    tempXrOrigin.copy(inputSource.getOrigin());
    tempXrDirection.copy(inputSource.getDirection()).normalize();
    return tempXrRay.set(tempXrOrigin, tempXrDirection);
  }

  function pickXrDoor(inputSource: pc.XrInputSource): NormalizedDoor | null {
    if (!state.currentRoom) return null;
    const ray = setXrRay(inputSource);
    let bestDoor: NormalizedDoor | null = null;
    let bestDistance = Infinity;
    for (const door of state.doorTriggers) {
      tempXrDoorBox.setMinMax(door.aabb.min, door.aabb.max);
      if (!tempXrDoorBox.intersectsRay(ray, tempXrHitPoint)) continue;
      const distance = tempXrHitPoint.distance(ray.origin);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestDoor = door;
      }
    }
    return bestDoor;
  }

  function pickXrExhibit(inputSource: pc.XrInputSource): typeof EXHIBITS[number] | null {
    if (!state.currentRoom) return null;
    const ray = setXrRay(inputSource);
    let bestExhibit: typeof EXHIBITS[number] | null = null;
    let bestDistance = Infinity;
    for (const ex of EXHIBITS) {
      if (ex.roomId !== state.currentRoom.id) continue;
      const pos = vec(ex.position);
      tempDelta.copy(pos).sub(ray.origin);
      const alongRay = tempDelta.dot(ray.direction);
      if (alongRay < 0 || alongRay > XR_TELEPORT_MAX_DISTANCE) continue;
      tempXrHitPoint.copy(ray.origin).add(tempXrDirection.copy(ray.direction).mulScalar(alongRay));
      const missDistance = tempXrHitPoint.distance(pos);
      if (missDistance > ex.promptRadius) continue;
      if (alongRay < bestDistance) {
        bestDistance = alongRay;
        bestExhibit = ex;
      }
    }
    return bestExhibit;
  }

  function handleXrSelect(inputSource: pc.XrInputSource): void {
    if (!xrActive.value || state.isTransitioning) return;
    setStartedFromXr();
    updateDoorState();
    updateExhibitState();
    if (activateChaseStartTrigger()) return;
    const pickedDoor = pickXrDoor(inputSource);
    if (pickedDoor) {
      loadRoom(pickedDoor.targetRoom, pickedDoor.spawn);
      return;
    }
    const pickedExhibit = pickXrExhibit(inputSource);
    if (pickedExhibit) {
      activeExhibit = pickedExhibit;
      activateExhibit();
      return;
    }
    if (activeExhibit) {
      activateExhibit();
      return;
    }
    if (state.activeDoor) {
      activateDoor();
      return;
    }
    if (getXrTeleportTarget(inputSource, tempXrTeleport)) {
      state.position.x = tempXrTeleport.x;
      state.position.z = tempXrTeleport.z;
      updateCameraTransform();
    }
  }

  function updateXrAdaptiveQuality(dt: number): void {
    if (!xrActive.value || state.tier !== "high" || xrQualityFallbackPending) return;
    if (dt > XR_ADAPTIVE_FRAME_TIME) xrLowFrameTime += dt;
    else xrLowFrameTime = Math.max(0, xrLowFrameTime - dt * 0.5);
    if (xrLowFrameTime < XR_ADAPTIVE_SECONDS) return;
    xrQualityFallbackPending = true;
    void setRenderQuality("medium").then(() => {
      xrStatus.value = "VR 已自动切换为中画质以稳定帧率";
      showToast("VR 帧率偏低，已切换为中画质。");
    }).finally(() => {
      xrLowFrameTime = 0;
      xrQualityFallbackPending = false;
    });
  }

  function update(dt: number): void {
    updateDebugStats(dt);
    updateBodycamShader(dt);
    if (xrActive.value) {
      moveXrPlayer(dt);
      updateXrAdaptiveQuality(dt);
    }
    if (!state.currentRoom || state.isTransitioning) return;
    if (exhibitDescVisible.value) {
      clearMoveInput();
      updateCameraTransform();
      updateExhibitState();
      return;
    }
    const mgActive = isMinigameActive();
    const canMove = state.hasStarted && (!mgActive || isChaseMinigameActive());
    if (canMove) {
      updateCrouch();
      updateCrouchTransition(dt);
      updateKeyboardMove();
      integrateMovement(dt);
    } else if (mgActive) {
      clearMoveInput();
    }
    consumeTouchLook(dt);
    updateCameraTransform();
    if (mgActive) {
      state.activeDoor = null;
      state.nearbyDoorIds.clear();
      updateInteractButton();
    } else {
      updateDoorState();
    }
    if (!xrActive.value) updateDoorPrompts(dt);
    updateExhibitState();
    if (!mgActive && isChaseTriggerArmed()) {
      updateChaseStartTrigger();
    }
    updateMinigame(dt);
    updateDebugCoordinate();
    updateMinimapState();
    if (DEBUG_DOORS || DEBUG_COLLISION || DEBUG_BOUNDS) {
      drawDebugTriggers();
    }
    if (DEBUG_EXHIBITS) {
      drawDebugExhibits();
    }
    state.yaw = ((state.yaw % 360) + 540) % 360 - 180;
  }

  function setupInput(): void {
    document.addEventListener("selectstart", preventUiSelection, { capture: true });
    document.addEventListener("dragstart", preventUiSelection, { capture: true });
    if (app.keyboard) {
      app.keyboard.on(pc.Keyboard.EVENT_KEYDOWN, (event: any) => {
        if (isMinigameActive()) {
          if (event.key === pc.KEY_P) {
            exitMinigame();
            return;
          }
          if (event.key === pc.KEY_SPACE || event.key === pc.KEY_ENTER) {
            fireMinigame();
          }
          return;
        }
        if (DESKTOP_CONTROLS && state.hasStarted && event.key === pc.KEY_E) {
          if (activateChaseStartTrigger()) {
            return;
          }
          if (exhibitDescVisible.value) {
            closeExhibitDesc();
          } else if (activeExhibit) {
            activateExhibit();
          } else {
            activateDoor();
          }
        }
        if (event.key === pc.KEY_ESCAPE) {
          if (exhibitDescVisible.value) {
            closeExhibitDesc();
          } else {
            toggleMenu();
          }
        }
        const domEvent = (event as any).event as KeyboardEvent | undefined;
        if (domEvent?.repeat) return;
        if (domEvent?.code === "Backquote" || domEvent?.key === "`") {
          domEvent.preventDefault();
          toggleMenu();
        }
      });
    }
    app.mouse?.disableContextMenu();
    document.addEventListener("pointerlockchange", () => {
      ignoreNextMouseLook = true;
    });
    window.addEventListener("blur", () => {
      ignoreNextMouseLook = true;
    });
    document.addEventListener("mousemove", (event: MouseEvent) => {
      if (!state.hasStarted) return;
      if (isPointerLocked() && !menuOpen.value) {
        if (ignoreNextMouseLook) {
          ignoreNextMouseLook = false;
          return;
        }

        const rawDx = event.movementX;
        const rawDy = event.movementY;
        if (Math.abs(rawDx) > MOUSE_LOOK_SPIKE_DELTA || Math.abs(rawDy) > MOUSE_LOOK_SPIKE_DELTA) return;

        const dx = Math.max(-MOUSE_LOOK_MAX_DELTA, Math.min(MOUSE_LOOK_MAX_DELTA, rawDx));
        const dy = Math.max(-MOUSE_LOOK_MAX_DELTA, Math.min(MOUSE_LOOK_MAX_DELTA, rawDy));
        const sensitivity = lookSensitivity.value;
        state.yaw -= dx * sensitivity;
        state.pitch = clamp(state.pitch - dy * sensitivity, -82, 82);
      } else {
        ignoreNextMouseLook = true;
      }
    });
    window.addEventListener("pointerdown", handleMinigamePointerDown, { capture: true });
    const canvas = canvasRef.value;
    if (canvas) {
      canvas.addEventListener("click", () => {
        if (state.hasStarted && !startVisible.value) requestPointerLock();
      });
    }
  }

  function setupXr(): void {
    if (!app.xr) {
      xrSupported.value = false;
      xrAvailable.value = false;
      xrStatus.value = "此浏览器不支持 WebXR";
      return;
    }
    updateXrAvailability();
    app.xr.on("available:" + pc.XRTYPE_VR, (available: boolean) => {
      xrAvailable.value = available;
      updateXrAvailability();
    });
    app.xr.on("start", () => {
      xrActive.value = true;
      xrStatus.value = "VR 模式";
      xrLowFrameTime = 0;
      setStartedFromXr();
      updateCameraTransform();
    });
    app.xr.on("end", () => {
      xrActive.value = false;
      xrStatus.value = xrAvailable.value ? "VR 已就绪" : "VR 已退出";
      configureTier(state.config?.tiers?.[state.tier]);
      updateCameraTransform();
    });
    app.xr.on("error", (error: Error) => {
      xrStatus.value = "VR 错误";
      showToast(`VR 错误: ${error.message}`, true);
    });
    app.xr.input.on("select", (inputSource: pc.XrInputSource) => {
      handleXrSelect(inputSource);
    });
  }

  function startGame(): void {
    state.hasStarted = true;
    hasStarted.value = true;
    startVisible.value = false;
    requestPointerLock();
  }

  function interact(): void {
    if (DESKTOP_CONTROLS) return;
    if (activateChaseStartTrigger()) return;
    activateDoor();
  }

  async function bootstrap(): Promise<void> {
    const config: RoomManifest = await fetchJson(CONFIG_URL);
    state.config = config;
    state.roomsById = new Map(config.rooms.map((room) => [room.id, room]));
    state.tier = detectTier(config);
    const savedQuality = loadQualitySetting();
    if (savedQuality === "low") state.tier = "low";
    else if (savedQuality === "medium") state.tier = "medium";
    else if (savedQuality === "high") state.tier = "high";
    configureTier(config.tiers[state.tier]);
    debugCoordVisible.value = DEBUG_COORDINATE;
    await loadUnrealLayout(config.unrealLayout);
    await loadExhibits();
    setupInput();
    setupXr();
    app.on("update", update);
    app.start();
    const initialRoom = DEBUG_ROOM_ID && state.roomsById.has(DEBUG_ROOM_ID) ? DEBUG_ROOM_ID : config.initialRoom;
    await loadRoom(initialRoom);
  }

  onMounted(() => {
    const canvas = canvasRef.value;
    if (!canvas) return;

    document.body.classList.toggle("debug-coordinate-enabled", DEBUG_COORDINATE);

    app = new pc.Application(canvas, {
      keyboard: new pc.Keyboard(window, { preventDefault: true }),
      mouse: new pc.Mouse(canvas),
      touch: new pc.TouchDevice(canvas),
      graphicsDeviceOptions: {
        alpha: false,
        antialias: false,
        powerPreference: "high-performance",
      },
    });

    app.setCanvasFillMode(pc.FILLMODE_NONE);
    app.setCanvasResolution(pc.RESOLUTION_AUTO);
    app.scene.ambientLight = new pc.Color(0.08, 0.08, 0.08);
    app.scene.exposure = 1;

    playerRoot = new pc.Entity("PlayerRoot");
    app.root.addChild(playerRoot);

    camera = new pc.Entity("PlayerCamera");
    camera.addComponent("camera", {
      clearColor: new pc.Color(0.02, 0.022, 0.022),
      nearClip: 0.05,
      farClip: 150,
      fov: 68,
      gammaCorrection: pc.GAMMA_SRGB,
    });
    playerRoot.addChild(camera);
    bodycamEffect = new BodycamPostEffect(app.graphicsDevice);
    camera.camera!.postEffects.addEffect(bodycamEffect);

    const sun = new pc.Entity("KeyLight");
    sun.addComponent("light", {
      type: "directional",
      color: new pc.Color(1, 0.94, 0.84),
      intensity: 0.8,
      castShadows: false,
    });
    sun.setEulerAngles(48, 32, 0);
    app.root.addChild(sun);

    setupResponsiveViewport();

    doorPromptsEl = document.querySelector(".door-prompts");
    minigameTargetsEl = document.querySelector("#minigame-targets");
    minigameWeaponEl = document.querySelector("#minigame-weapon") as HTMLCanvasElement | null;
    minigameOverlayEl = document.querySelector("#minigame-overlay");

    bootstrap().catch((error: any) => {
      console.error(error);
      setStatus("启动失败");
      setFade(false);
      showToast(`启动失败: ${error.message}`, true);
    });
  });

  onBeforeUnmount(() => {
    if (app?.xr?.active) app.xr.end();
    app?.destroy();
  });

  function loadQualitySetting(): RenderQuality {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.renderQuality === "low" || parsed.renderQuality === "medium" || parsed.renderQuality === "high") {
          return parsed.renderQuality as RenderQuality;
        }
      }
    } catch { /* ignore */ }
    return "low";
  }

  function saveQualitySetting(q: RenderQuality): void {
    try {
      const data = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
      data.renderQuality = q;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  async function setRenderQuality(q: RenderQuality): Promise<void> {
    renderQuality.value = q;
    saveQualitySetting(q);
    const newTier = q;
    if (state.tier === newTier) return;
    state.tier = newTier;
    configureTier(state.config?.tiers?.[state.tier]);
    if (state.currentRoom) {
      await reloadCurrentRoomVisuals();
    }
  }

  function loadSensitivitySetting(): Sensitivity {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed.lookSensitivity === "number" && Number.isFinite(parsed.lookSensitivity)) {
          return clamp(parsed.lookSensitivity, SENSITIVITY_MIN, SENSITIVITY_MAX);
        }
        if (parsed.lookSensitivity && LEGACY_SENSITIVITY_VALUES[parsed.lookSensitivity as "low" | "normal" | "high"]) {
          return LEGACY_SENSITIVITY_VALUES[parsed.lookSensitivity as "low" | "normal" | "high"];
        }
      }
    } catch { /* ignore */ }
    return SENSITIVITY_DEFAULT;
  }

  function saveSensitivitySetting(s: Sensitivity): void {
    try {
      const data = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
      data.lookSensitivity = s;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  function setLookSensitivity(s: Sensitivity): void {
    const value = clamp(s, SENSITIVITY_MIN, SENSITIVITY_MAX);
    lookSensitivity.value = value;
    saveSensitivitySetting(value);
  }

  function loadMuzzleFlashSetting(): boolean {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed.muzzleFlashEnabled === "boolean") return parsed.muzzleFlashEnabled;
      }
    } catch { /* ignore */ }
    return true;
  }

  function saveMuzzleFlashSetting(enabled: boolean): void {
    try {
      const data = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
      data.muzzleFlashEnabled = enabled;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  function setMuzzleFlashEnabled(enabled: boolean): void {
    muzzleFlashEnabled.value = enabled;
    saveMuzzleFlashSetting(enabled);
    if (!enabled) minigameOverlayEl?.classList.remove("minigame-shot");
  }

  function loadCenterDotSetting(): boolean {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed.centerDotEnabled === "boolean") return parsed.centerDotEnabled;
      }
    } catch { /* ignore */ }
    return true;
  }

  function saveCenterDotSetting(enabled: boolean): void {
    try {
      const data = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
      data.centerDotEnabled = enabled;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  function setCenterDotEnabled(enabled: boolean): void {
    centerDotEnabled.value = enabled;
    saveCenterDotSetting(enabled);
  }

  function loadMinimapSetting(): boolean {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed.minimapEnabled === "boolean") return parsed.minimapEnabled;
      }
    } catch { /* ignore */ }
    return true;
  }

  function saveMinimapSetting(enabled: boolean): void {
    try {
      const data = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
      data.minimapEnabled = enabled;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  function setMinimapEnabled(enabled: boolean): void {
    minimapEnabled.value = enabled;
    saveMinimapSetting(enabled);
    if (enabled) updateMinimapState();
  }

  function loadDebugModeSetting(): boolean {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed.debugModeEnabled === "boolean") return parsed.debugModeEnabled;
      }
    } catch { /* ignore */ }
    return false;
  }

  function saveDebugModeSetting(enabled: boolean): void {
    try {
      const data = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
      data.debugModeEnabled = enabled;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  function setDebugModeEnabled(enabled: boolean): void {
    debugModeEnabled.value = enabled;
    saveDebugModeSetting(enabled);
    if (!enabled) debugStatsText.value = "";
  }

  function loadDebugMinigameSetting(): boolean {
    if (DEBUG_PARAMS.has("debugMinigame")) return true;
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed.debugMinigameEnabled === "boolean") return parsed.debugMinigameEnabled;
      }
    } catch { /* ignore */ }
    return false;
  }

  function saveDebugMinigameSetting(enabled: boolean): void {
    try {
      const data = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
      data.debugMinigameEnabled = enabled;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  function setDebugMinigameEnabled(enabled: boolean): void {
    debugMinigameEnabled.value = enabled;
    saveDebugMinigameSetting(enabled);
  }

  function toggleMenu(): void {
    menuOpen.value = !menuOpen.value;
    if (menuOpen.value) {
      exitPointerLock();
    } else {
      requestPointerLock();
    }
  }

  function closeMenu(): void {
    menuOpen.value = false;
    requestPointerLock();
  }

  const EXHIBITS: Array<{
    id: string;
    roomId: string;
    title: string;
    time: string;
    position: [number, number, number];
    promptRadius: number;
    image?: string | string[];
    url?: string;
    description: string;
  }> = [];

  let activeExhibit: typeof EXHIBITS[number] | null = null;

  function updateExhibitState(): void {
    activeExhibit = null;
    const roomExhibits = EXHIBITS.filter((e) => e.roomId === state.currentRoom?.id);
    if (!roomExhibits.length) { exhibitPromptVisible.value = false; return; }

    getCameraForward(tempForward);
    tempForward.y = 0;
    tempForward.normalize();
    let bestDist = Infinity;

    for (const ex of roomExhibits) {
      const pos = vec(ex.position);
      const dx = state.position.x - pos.x;
      const dz = state.position.z - pos.z;
      const hDist = Math.hypot(dx, dz);
      if (hDist > ex.promptRadius) continue;

      const toExhibit = new pc.Vec3(pos.x - state.position.x, 0, pos.z - state.position.z).normalize();
      const dot = tempForward.dot(toExhibit);
      if (dot < Math.cos(30 * pc.math.DEG_TO_RAD)) continue;

      if (hDist < bestDist) {
        bestDist = hDist;
        activeExhibit = ex;
      }
    }

    if (activeExhibit) {
      exhibitPromptVisible.value = true;
      exhibitPromptLabel.value = activeExhibit.title;
    } else {
      exhibitPromptVisible.value = false;
    }
  }

  function activateExhibit(): void {
    if (!activeExhibit) return;
    if (xrActive.value && app?.xr?.active) {
      const selectedExhibit = activeExhibit;
      app.xr.end();
      window.setTimeout(() => {
        activeExhibit = selectedExhibit;
        activateExhibit();
      }, 0);
      return;
    }
    exhibitDescTitle.value = activeExhibit.title;
    exhibitDescTime.value = activeExhibit.time;
    exhibitDescText.value = activeExhibit.description;
    exhibitDescImage.value = activeExhibit.image ?? "";
    exhibitDescUrl.value = activeExhibit.url ?? "";
    exhibitDescVisible.value = true;
    exitPointerLock();
  }

  function closeExhibitDesc(): void {
    exhibitDescVisible.value = false;
    exhibitDescTime.value = "";
    exhibitDescImage.value = "";
    exhibitDescUrl.value = "";
    requestPointerLock();
  }

  return {
    roomTitle,
    roomState,
    resourceTier,
    toastMessage,
    toastVisible,
    toastError,
    assetNotice,
    assetNoticeVisible,
    debugCoordText,
    debugCoordVisible,
    loadingProgress,
    debugModeEnabled,
    debugMinigameEnabled,
    debugStatsText,
    fadeVisible,
    startVisible,
    interactVisible,
    interactLabel,
    isKeyboardPrompt,
    minigameActive,
    minigameMode,
    minigameKills,
    minigameAmmo,
    bossHealthPercent,
    bossName,
    minigamePhase,
    minigameTimer,
    minigameLost,
    minigameWon,
    minigameTotalTime,
    isCrouching,
    hasStarted,
    menuOpen,
    renderQuality,
    lookSensitivity,
    muzzleFlashEnabled,
    centerDotEnabled,
    minimapEnabled,
    minimapState,
    exhibitPromptVisible,
    exhibitPromptLabel,
    exhibitDescVisible,
    exhibitDescTitle,
    exhibitDescTime,
    exhibitDescText,
    exhibitDescImage,
    exhibitDescUrl,
    xrSupported,
    xrAvailable,
    xrActive,
    xrStatus,
    state,
    startGame,
    enterVr,
    exitVr,
    interact,
    toggleMenu,
    closeMenu,
    setRenderQuality,
    setLookSensitivity,
    setMuzzleFlashEnabled,
    setCenterDotEnabled,
    setMinimapEnabled,
    setDebugModeEnabled,
    setDebugMinigameEnabled,
    activateExhibit,
    fireMinigame,
    exitMinigame,
    closeExhibitDesc,
    setupTouchControls,
  };
}
