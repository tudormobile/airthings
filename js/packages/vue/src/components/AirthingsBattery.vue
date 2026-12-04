<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  level: {
    type: Number,
    default: undefined
  },
  pluggedIn: {
    type: Boolean,
    default: false
  }
})

const batteryState = computed(() => {
  const val = props.level

  // If the device is plugged in, show the plugged-in state regardless of battery level
  if (props.pluggedIn) {
    return {
      symbol: '🔌',
      colorClass: 'is-plugged',
      label: 'Plugged in' + (typeof val === 'number' && !Number.isNaN(val) ? ` (${val}%)` : '')
    }
  }

  // Show nothing if undefined, not a valid number, or outside 0–100
  if (typeof val !== 'number' || Number.isNaN(val) || val < 0 || val > 100) {
    return null
  }

  // Less than 10 = red battery
  if (val < 10) {
    return {
      symbol: '🪫',
      colorClass: 'is-low',
      label: `Low battery (${val}%)`
    }
  }

  // Greater than (or equal to) 10 = green battery
  return {
    symbol: '🔋',
    colorClass: 'is-good',
    label: `Battery ${val}%`
  }
})
</script>

<template>
  <span
    v-if="batteryState"
    class="battery-badge"
    :class="batteryState.colorClass"
    :title="batteryState.label"
    role="img"
    :aria-label="batteryState.label"
  >
    {{ batteryState.symbol }}
  </span>
</template>

<style scoped>
.battery-badge {
  display: inline-flex;
  align-items: center;
  line-height: 1;
  user-select: none;
}

.is-plugged {
  /* Strips emoji color so it renders as plain monochrome text */
  filter: grayscale(100%);
}

.is-low {
  /* Ensures a red appearance across OS emoji sets */
  color: #dc2626;
}

.is-good {
  /* Ensures a green appearance across OS emoji sets */
  color: #16a34a;
}
</style>
