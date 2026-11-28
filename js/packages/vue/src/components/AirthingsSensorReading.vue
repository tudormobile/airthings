<script setup lang="ts">
import type { SensorReading } from '@tudormobile/airthings-shared';

const props = defineProps<{
    reading: SensorReading | undefined;
}>();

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

</script>

<template>
    <span class="airthings-sensor-reading">{{ SENSOR_SYMBOLS[props.reading?.sensorType ?? ''] }} {{ props.reading?.value }} {{
        UNIT_MAP[props.reading?.unit ?? ''] ?? props.reading?.unit ?? '' }}</span>
</template>

<style scoped>
.airthings-sensor-reading {
    font-weight: 500;
    font-family: system-ui, -apple-system, sans-serif;
}
</style>