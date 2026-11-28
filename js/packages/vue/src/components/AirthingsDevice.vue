<script setup lang="ts">
import type { DeviceReading } from '@tudormobile/airthings-shared';
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    reading: DeviceReading | null;
    sensorType: string;
  }>(),
  {
    sensorType: 'radonShortTermAvg',
  }
);

const SENSOR_SYMBOLS: Record<string, string> = {
  radonShortTermAvg: '☢\uFE0E',
  temp: '🌡\uFE0E',
  humidity: '💧\uFE0E',
  pressure: '⏲\uFE0E',
  co2: '☁\uFE0E',
  voc: '⚗\uFE0E',   // Monochrome alembic
  pm1: '🌫\uFE0E',
  pm25: '💨\uFE0E'
};

const UNIT_MAP: Record<string, string> = {
  pci: 'pCi/L',
  pct: '%',
  f: '°F',
  c: '°C',
  ppm: 'ppm',
  ppb: 'ppb',
  pa: 'Pa',
  mgpc: 'mg/m³'
};

const selectedSensor = computed(() => {
  return props?.reading?.sensors.find(
    (sensor) => sensor.sensorType === props.sensorType
  );
});

</script>

<template>
  <div class="airthings-device">
    <span>{{ SENSOR_SYMBOLS[props.sensorType] }} {{ selectedSensor?.value}} {{ UNIT_MAP[selectedSensor?.unit ?? ''] ?? selectedSensor?.unit ?? '' }}</span>
  </div>
</template>

<style scoped>
.airthings-device {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
  font-family: system-ui, -apple-system, sans-serif;
}
</style>