<template>
  <canvas ref="canvasRef" id="game"></canvas>
  <div id="app-ui" :class="['ui', { 'xr-active': xrActive }]" aria-live="polite">
    <div ref="doorPromptsRef" class="door-prompts" aria-hidden="true"></div>

    <HudBar
      v-if="!minigameActive && !xrActive"
      :room-title="roomTitle"
      :room-state="roomState"
      :resource-tier="resourceTier"
    />

    <DebugStats
      :visible="debugModeEnabled"
      :text="debugStatsText"
    />

    <MiniMap
      :visible="minimapEnabled && hasStarted && !minigameActive && !xrActive"
      :state="minimapState"
    />

    <StartPrompt :visible="startVisible && !xrActive" @click="startGame" />

    <InteractPrompt
      :visible="interactVisible && !xrActive"
      :label="interactLabel"
      :keyboard-prompt="isKeyboardPrompt"
      @click="interact"
    />

    <InteractPrompt
      :visible="exhibitPromptVisible && !interactVisible && !xrActive"
      :label="exhibitPromptLabel"
      :keyboard-prompt="isKeyboardPrompt"
      @click="activateExhibit"
    />

    <DesktopHelp v-if="!xrActive" />

    <div v-if="centerDotEnabled && !xrActive" class="center-dot" aria-hidden="true"></div>

    <TouchControls
      v-if="!xrActive"
      ref="touchControlsRef"
      :is-crouching="isCrouching"
      :minigame-active="minigameActive"
      :minigame-mode="minigameMode"
    />

    <MinigameOverlay
      :active="minigameActive && !xrActive"
      :mode="minigameMode"
      :kills="minigameKills"
      :ammo="minigameAmmo"
      :phase="minigamePhase"
      :boss-health-percent="bossHealthPercent"
      :boss-name="bossName"
      :timer="minigameTimer"
      :lost="minigameLost"
      :won="minigameWon"
      :total-time="minigameTotalTime"
      @fire="fireMinigame"
      @exit="exitMinigame"
    />

    <ToastMessage
      :message="toastMessage"
      :visible="toastVisible"
      :is-error="toastError"
    />

    <AssetNotice
      :message="assetNotice"
      :visible="assetNoticeVisible"
    />

    <DebugCoordinate
      :text="debugCoordText"
      :visible="debugCoordVisible"
    />

    <FadeOverlay
      :visible="fadeVisible"
      :progress="loadingProgress"
    />

    <ExhibitDesc
      :visible="exhibitDescVisible"
      :title="exhibitDescTitle"
      :time="exhibitDescTime"
      :description="exhibitDescText"
      :image="exhibitDescImage"
      :url="exhibitDescUrl"
      @close="closeExhibitDesc"
    />

    <button v-if="fullscreenButtonVisible && !xrActive" class="fullscreen-button" type="button" aria-label="横屏全屏" @click="enterLandscapeFullscreen">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M7 3H3v4" />
        <path d="M13 3h4v4" />
        <path d="M7 17H3v-4" />
        <path d="M13 17h4v-4" />
      </svg>
    </button>

    <button
      v-if="xrSupported"
      :class="['vr-button', { active: xrActive, disabled: !xrAvailable && !xrActive }]"
      type="button"
      :aria-label="xrActive ? '退出 VR' : '进入 VR'"
      :title="xrStatus"
      @click="xrActive ? exitVr() : enterVr()"
    >
      <span>{{ xrActive ? "退出 VR" : "进入 VR" }}</span>
    </button>

    <button v-if="!xrActive" class="menu-button" type="button" aria-label="菜单" @click="toggleMenu">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <line x1="3" y1="5" x2="17" y2="5" />
        <line x1="3" y1="10" x2="17" y2="10" />
        <line x1="3" y1="15" x2="17" y2="15" />
      </svg>
    </button>

    <div v-if="iosInstallPromptVisible" class="ios-install-backdrop" @click.self="dismissIosInstallPrompt">
      <div class="ios-install-card" role="dialog" aria-modal="true" aria-label="添加到主屏幕">
        <button class="ios-install-close" type="button" aria-label="关闭" @click="dismissIosInstallPrompt">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
            <line x1="4" y1="4" x2="16" y2="16" />
            <line x1="16" y1="4" x2="4" y2="16" />
          </svg>
        </button>
        <h2>需要添加到主屏幕</h2>
        <p>iOS / iPadOS Safari 不支持网页按钮直接进入真正全屏。请先把 RoomTour 添加到主屏幕，再从主屏幕图标打开，就能以独立全屏窗口运行。</p>
        <ol>
          <li>点击 Safari 底部或顶部的分享按钮</li>
          <li>选择“添加到主屏幕”</li>
          <li>从主屏幕上的 RoomTour 图标重新打开</li>
        </ol>
      </div>
    </div>

    <SettingsDrawer
      v-if="!xrActive"
      :open="menuOpen"
      :render-quality="renderQuality"
      :look-sensitivity="lookSensitivity"
      :muzzle-flash-enabled="muzzleFlashEnabled"
      :center-dot-enabled="centerDotEnabled"
      :minimap-enabled="minimapEnabled"
      :debug-mode-enabled="debugModeEnabled"
      :debug-minigame-enabled="debugMinigameEnabled"
      @close="closeMenu"
      @update:render-quality="setRenderQuality"
      @update:look-sensitivity="setLookSensitivity"
      @update:muzzle-flash-enabled="setMuzzleFlashEnabled"
      @update:center-dot-enabled="setCenterDotEnabled"
      @update:minimap-enabled="setMinimapEnabled"
      @update:debug-mode-enabled="setDebugModeEnabled"
      @update:debug-minigame-enabled="setDebugMinigameEnabled"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount, onMounted, watch, nextTick } from "vue";
import { useGame } from "./composables/useGame";
import HudBar from "./components/HudBar.vue";
import DebugStats from "./components/DebugStats.vue";
import StartPrompt from "./components/StartPrompt.vue";
import InteractPrompt from "./components/InteractPrompt.vue";
import DesktopHelp from "./components/DesktopHelp.vue";
import TouchControls from "./components/TouchControls.vue";
import MinigameOverlay from "./components/MinigameOverlay.vue";
import ToastMessage from "./components/ToastMessage.vue";
import AssetNotice from "./components/AssetNotice.vue";
import DebugCoordinate from "./components/DebugCoordinate.vue";
import FadeOverlay from "./components/FadeOverlay.vue";
import SettingsDrawer from "./components/SettingsDrawer.vue";
import ExhibitDesc from "./components/ExhibitDesc.vue";
import MiniMap from "./components/MiniMap.vue";

const canvasRef = ref<HTMLCanvasElement | null>(null);
const doorPromptsRef = ref<HTMLDivElement | null>(null);
const touchControlsRef = ref<InstanceType<typeof TouchControls> | null>(null);
const iosInstallPromptVisible = ref(false);
const fullscreenButtonVisible = ref(true);
let standaloneMedia: MediaQueryList | null = null;

const {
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
  debugModeEnabled,
  debugMinigameEnabled,
  debugStatsText,
  loadingProgress,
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
} = useGame(canvasRef);

function isAppleMobilePlatform(): boolean {
  const ua = navigator.userAgent;
  const iPhoneOrPad = /iPad|iPhone|iPod/.test(ua);
  const iPadDesktopMode = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return iPhoneOrPad || iPadDesktopMode;
}

function isStandaloneWebApp(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as any).standalone);
}

function shouldShowIosInstallPrompt(): boolean {
  return isAppleMobilePlatform() && !isStandaloneWebApp();
}

function updateFullscreenButtonVisibility(): void {
  fullscreenButtonVisible.value = !(isAppleMobilePlatform() && isStandaloneWebApp());
}

function dismissIosInstallPrompt(): void {
  iosInstallPromptVisible.value = false;
}

async function enterLandscapeFullscreen(): Promise<void> {
  if (shouldShowIosInstallPrompt()) {
    iosInstallPromptVisible.value = true;
    return;
  }

  const fullscreenDocument = document as Document & {
    webkitFullscreenElement?: Element | null;
    webkitExitFullscreen?: () => Promise<void> | void;
  };
  const target = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  try {
    if (document.fullscreenElement || fullscreenDocument.webkitFullscreenElement) {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        await fullscreenDocument.webkitExitFullscreen?.();
      }
      await screen.orientation?.unlock?.();
      return;
    }

    if (target.requestFullscreen) {
      await target.requestFullscreen();
    } else {
      await target.webkitRequestFullscreen?.();
    }
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: OrientationLockType) => Promise<void>;
    };
    await orientation.lock?.("landscape").catch(() => undefined);
  } catch {
    // Some mobile browsers only allow fullscreen/orientation lock in limited contexts.
  }
}

onMounted(async () => {
  await nextTick();
  await nextTick();
  updateFullscreenButtonVisibility();
  standaloneMedia = window.matchMedia("(display-mode: standalone)");
  standaloneMedia.addEventListener?.("change", updateFullscreenButtonVisibility);
  document.addEventListener("visibilitychange", updateFullscreenButtonVisibility);

  try {
    if (shouldShowIosInstallPrompt() && localStorage.getItem("gkw-ios-install-dismissed") !== "1") {
      iosInstallPromptVisible.value = true;
      localStorage.setItem("gkw-ios-install-dismissed", "1");
    }
  } catch {
    if (shouldShowIosInstallPrompt()) iosInstallPromptVisible.value = true;
  }

  watch(
    () => touchControlsRef.value,
    (tc) => {
      if (!tc) return;
      setupTouchControls(
        tc.stickRef,
        tc.knobRef,
        tc.crouchRef,
        document.querySelector("#start-prompt .start-button") as HTMLElement | null,
      );
    },
    { immediate: true },
  );
});

onBeforeUnmount(() => {
  standaloneMedia?.removeEventListener?.("change", updateFullscreenButtonVisibility);
  document.removeEventListener("visibilitychange", updateFullscreenButtonVisibility);
});
</script>
