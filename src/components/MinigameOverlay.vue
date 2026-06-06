<template>
  <div
    id="minigame-overlay"
    :class="['minigame-overlay', mode, { hidden: !active && !lost && !won }]"
    :aria-hidden="active ? 'false' : 'true'"
  >
    <div id="minigame-targets" class="minigame-targets"></div>
    <div class="minigame-crosshair">
      <span></span>
      <span></span>
    </div>

    <button
      v-if="active"
      class="mobile-fire-button"
      type="button"
      aria-label="开火"
      @pointerdown.prevent.stop="emit('fire')"
    >
      <span>开火</span>
    </button>

    <div class="exit-btn">
      <button class="minigame-exit" type="button" aria-label="退出游戏" @click="emit('exit')">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="3" y1="3" x2="17" y2="17" />
          <line x1="17" y1="3" x2="3" y2="17" />
        </svg>
      </button>
      <div class="exit-btn-text">
        退出游戏 (P)
      </div>  
    </div>

    <Transition name="boss-bar-slide">
      <div v-if="phase === 2" class="boss-health-container">
        <span class="boss-name">{{ bossName }}<span style="margin-left: 4px;">{{ timer }}</span></span>
        <div class="boss-health-bar">
          <div class="boss-health-fill" :style="{ width: bossHealthPercent + '%' }"></div>
        </div>
      </div>
    </Transition>

    <!-- <div v-if="phase === 2" class="minigame-timer">{{ timer }}</div> -->

    <canvas id="minigame-weapon" class="minigame-weapon" width="640" height="260"></canvas>

    <div class="minigame-statusbar">
      <div class="minigame-panel">
        <b>{{ kills }}</b>
        <span v-if="mode === 'pig-king-chase'">PLAYER</span>
        <span v-else-if="phase === 1">PIG HUNT</span>
        <span v-else>BOSS</span>
      </div>
      <div class="minigame-face" aria-hidden="true"></div>
      <div class="minigame-panel minigame-panel-right">
        <b>{{ ammo }}</b>
        <span v-if="mode === 'pig-king-chase'">WEAPON</span>
        <span v-else-if="phase === 1">LOCKED</span>
        <span v-else>HP</span>
      </div>
    </div>

    <Transition name="end-fade">
      <div v-if="lost" class="minigame-end-overlay you-died">
        <span class="end-title">YOU DIED</span>
      </div>
    </Transition>

    <Transition name="end-fade">
      <div v-if="won" class="minigame-end-overlay victory">
        <span class="end-title">Victory</span>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  active: boolean;
  mode: string;
  kills: string;
  ammo: string;
  phase: 1 | 2;
  bossHealthPercent: number;
  bossName: string;
  timer: string;
  lost: boolean;
  won: boolean;
  totalTime: string;
}>();

const emit = defineEmits<{ exit: []; fire: [] }>();
</script>
