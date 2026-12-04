<script setup lang="ts">
import type { DeviceReading } from '@tudormobile/airthings-shared';
import AirthingsSensorReading from './AirthingsSensorReading.vue';
import AirthingsBattery from './AirthingsBattery.vue';
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    reading: DeviceReading | null;
    sensorType: string;
    sensor1Type?: string;
    sensor2Type?: string;
    pluggedIn?: boolean;
  }>(),
  {
    sensorType: 'radonShortTermAvg',
    pluggedIn: false,
  }
);

const selectedSensor = computed(() => {
  const result = props?.reading?.sensors.find(
    (sensor) => sensor.sensorType === props.sensorType
  );
  return result ?? null;
});

const formattedLocalDateTime = computed(() => {
  const timestamp = props.reading?.recordedAt;
  if (!timestamp) return ''

  const date = new Date(timestamp)

  // Guard against invalid date strings
  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleString(undefined, {
    month: 'short',   // e.g., "Nov"
    day: 'numeric',   // e.g., "27"
    year: 'numeric',  // e.g., "2026"
    hour: 'numeric',  // e.g., "8"
    minute: '2-digit' // e.g., "17 AM"
  })
})

</script>

<template>
  <div class="airthings-device">
    <!-- Optional top branding text -->
    <span class="device-brand">{{ formattedLocalDateTime }}</span>

    <!-- Main LCD screen Display -->
    <div class="airthings-lcd-screen">
      <AirthingsSensorReading :reading="selectedSensor" />
    </div>

    <!-- Optional bottom label text -->
    <span class="device-label">
      <span style="padding-left: 1em; font-size: 1.5em;" v-if="props.sensor1Type">
        <AirthingsSensorReading
          :reading="props.reading?.sensors.find(sensor => sensor.sensorType === props.sensor1Type) ?? null" />
      </span>
      <span style="padding-left: 1em; font-size: 1.5em;" v-if="props.sensor2Type">
        <AirthingsSensorReading
          :reading="props.reading?.sensors.find(sensor => sensor.sensorType === props.sensor2Type) ?? null" />
      </span>
      <span style="padding-left: 1em; font-size: 1.5em;" v-if="props.reading?.batteryPercentage !== undefined">
        <AirthingsBattery :level="props.reading?.batteryPercentage" :pluggedIn="props.pluggedIn" />
      </span>
    </span>
  </div>
</template>

<style scoped>
.airthings-device {
  /* Shrink-wrap to the inner content size */
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: fit-content;

  font-size: 0.875rem;
  font-weight: 500;
  font-family: system-ui, -apple-system, sans-serif;

  /* Rectangular plastic body */
  /* Outer bezel padding driven by font-size:
     Top/bottom is larger than left/right to mimic the 50% height / 80% width ratio */
  padding: 0.75em 1.25em;
  gap: 0.55em;
  background-color: #f8f9fa;
  border-radius: 1.25em;
  border: 1px solid #e2e8f0;
  /* Subtle shadow border & depth */
  box-shadow:
    0 0.5em 1.25em -0.25em rgba(0, 0, 0, 0.1),
    0 0.2em 0.5em -0.1em rgba(0, 0, 0, 0.05),
    inset 0 0.1em 0.25em rgba(255, 255, 255, 0.8);

}

.airthings-lcd-screen {
  display: flex;
  align-items: center;
  justify-content: center;

  /* Inner screen breathing room around the reading text */
  padding: 0.4em 1.2em;

  /* Prevents the screen from looking squished if a reading is only 1-2 characters */
  min-width: 5em;

  background-color: #cfd6ce;
  border-radius: 0.6em;
  border: 1px solid #b8c0b7;
  box-shadow: inset 0 0.1em 0.3em rgba(0, 0, 0, 0.12);
}

.device-brand,
.device-label {
  /* Scales relative to the main font-size */
  font-size: .5em;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #64748b;
  /* Muted gray printed-on-plastic look */
  user-select: none;
  line-height: 1;
}
</style>