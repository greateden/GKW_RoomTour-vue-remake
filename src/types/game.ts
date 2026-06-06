export interface RoomConfig {
  id: string;
  title: string;
  splat?: Record<string, string>;
  placeholder?: { color?: string };
  bounds?: { min: number[]; max: number[] };
  colliders?: RawCollider[];
  doors?: RawDoor[];
  spawn?: RawSpawn;
  spawns?: Record<string, RawSpawn>;
  unrealMap?: string;
  minigame?: MinigameConfig;
}

export interface RawCollider {
  id?: string;
  type?: "box" | "cylinder";
  center?: number[];
  size?: number[];
  radius?: number;
  height?: number;
  yaw?: number;
}

export interface RawDoor {
  id: string;
  targetRoom: string;
  label?: string;
  spawn?: string;
  center?: number[];
  promptCenter?: number[];
  forward?: number[];
  promptRadius?: number;
  lookAngle?: number;
  size?: number[];
}

export interface RawSpawn {
  position?: number[];
  yaw?: number;
  pitch?: number;
}

export interface TierConfig {
  maxPixelRatio?: number;
  radialSorting?: boolean;
  splatBudget?: number;
  lod?: string;
}

export interface RoomManifest {
  initialRoom: string;
  unrealLayout?: string;
  rooms: RoomConfig[];
  tiers: Record<string, TierConfig>;
}

export interface UnrealLayout {
  rooms: Record<string, UnrealRoom>;
}

export interface UnrealRoom {
  spawn?: RawSpawn;
  spawns?: Record<string, RawSpawn>;
  bounds?: { min: number[]; max: number[] };
  colliders?: RawCollider[];
  doors?: RawDoor[];
}

export interface MinigameConfig {
  type: string;
  trigger?: string;
  spawnCount?: number;
  spawnOrigin?: number[];
  flightBounds?: { min: number[]; max: number[] };
  triggerPosition?: number[];
  triggerDistance?: number;
  triggerRadius?: number;
  pickupCount?: number;
  enemySpawnPosition?: number[];
  enemySpawnDistance?: number;
}

export interface NormalizedCollider {
  id?: string;
  type: "box" | "cylinder";
  center: import("playcanvas").Vec3;
  size?: import("playcanvas").Vec3;
  radius?: number;
  height?: number;
  yaw?: number;
  halfX?: number;
  halfY?: number;
  halfZ?: number;
  minY?: number;
  maxY?: number;
  cosine?: number;
  sine?: number;
}

export interface NormalizedDoor {
  id: string;
  targetRoom: string;
  label?: string;
  spawn?: string;
  promptRadius: number;
  lookAngle: number;
  center: import("playcanvas").Vec3;
  promptCenter: import("playcanvas").Vec3;
  forward: import("playcanvas").Vec3;
  aabb: { min: import("playcanvas").Vec3; max: import("playcanvas").Vec3 };
  promptElement?: HTMLSpanElement;
  promptVisibility: number;
  promptHidden: boolean;
  promptX: number | null;
  promptY: number | null;
  promptOpacity: number | null;
  promptScale: number | null;
}

export interface CrouchTransition {
  elapsed: number;
  from: number;
  to: number;
}

export interface PigTarget {
  id: number;
  position: import("playcanvas").Vec3;
  element: HTMLElement;
  velocity: import("playcanvas").Vec3;
  age: number;
  bob: number;
  hit: boolean;
  screenX: number;
  screenY: number;
  size: number;
  visible: boolean;
}

export type ChaseWeapon = "pistol" | "rifle" | "shotgun";
export type ChasePickupKind = "weapon" | "ammo" | "medkit";
export type ChaseEnemyAction = "walk" | "windup" | "attack" | "hurt" | "dead";

export interface ChaseStartTrigger {
  position: import("playcanvas").Vec3;
  element: HTMLElement;
  radius: number;
  visible: boolean;
  screenX: number;
  screenY: number;
}

export interface ChasePickup {
  id: number;
  kind: ChasePickupKind;
  weapon?: ChaseWeapon;
  amount: number;
  position: import("playcanvas").Vec3;
  element: HTMLElement;
  radius: number;
  visible: boolean;
  screenX: number;
  screenY: number;
}

export interface ChaseEnemy {
  position: import("playcanvas").Vec3;
  element: HTMLElement;
  action: ChaseEnemyAction;
  stateTime: number;
  attackCooldown: number;
  hasDealtDamage: boolean;
  spriteTime: number;
  frameIndex: number;
  visible: boolean;
  screenX: number;
  screenY: number;
  screenScale: number;
  size: number;
  hurtFlash: number;
  navPath: import("playcanvas").Vec3[];
  navRepathTimer: number;
  navGoalX: number;
  navGoalZ: number;
}

export interface ChaseState {
  playerHealth: number;
  playerMaxHealth: number;
  currentWeapon: ChaseWeapon;
  ammo: Record<ChaseWeapon, number>;
  pickups: ChasePickup[];
  startTrigger: ChaseStartTrigger | null;
  enemy: ChaseEnemy | null;
  pickupSeq: number;
  pickupCenterX: number;
  pickupCenterZ: number;
  hurtCooldown: number;
}

export interface MinigameState {
  active: boolean;
  mode: string | null;
  completedRooms: Set<string>;
  config: MinigameConfig | null;
  roomId: string | null;
  phase: 1 | 2;
  kills: number;
  spawned: number;
  total: number;
  nextTargetId: number;
  fireCooldown: number;
  weaponKick: number;
  flightBounds: { min: import("playcanvas").Vec3; max: import("playcanvas").Vec3 } | null;
  targets: PigTarget[];
  bossHealth: number;
  bossMaxHealth: number;
  bossTarget: PigTarget | null;
  bossSpawnTimer: number;
  totalPigsKilled: number;
  startTime: number;
  lost: boolean;
  won: boolean;
  totalTime: number;
  chase: ChaseState;
}

export interface GameState {
  config: RoomManifest | null;
  roomsById: Map<string, RoomConfig>;
  unrealRoomsById: Map<string, UnrealRoom>;
  tier: string;
  currentRoom: RoomConfig | null;
  currentRoomEntity: import("playcanvas").Entity | null;
  currentSplatAsset: import("playcanvas").Asset | null;
  colliders: NormalizedCollider[];
  usesBoundsCollisionFallback: boolean;
  doorTriggers: NormalizedDoor[];
  activeDoor: NormalizedDoor | null;
  presentedDoorId: string | null;
  nearbyDoorIds: Set<string>;
  isTransitioning: boolean;
  hasStarted: boolean;
  floorTop: number;
  isCrouching: boolean;
  keyboardCrouching: boolean;
  touchCrouching: boolean;
  crouchTransition: CrouchTransition | null;
  position: import("playcanvas").Vec3;
  yaw: number;
  pitch: number;
  keyboardMove: { x: number; z: number };
  touchMove: { x: number; z: number };
  inputMove: { x: number; z: number };
  touchLook: { dx: number; dy: number };
  touchLookInertia: { vx: number; vy: number };
  minigame: MinigameState;
}
