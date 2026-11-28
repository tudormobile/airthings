<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { ApiStatus, DeviceReading } from '@tudormobile/airthings-shared';
import ApiStatusBadge from './components/ApiStatusBadge.vue';
import AirthingsDevice from './components/AirthingsDevice.vue';

const status = ref<ApiStatus | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const device = ref<DeviceReading | null>(null);

onMounted(() => {
  status.value = {
    ok: true,
    statusText: 'operational',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    copyright: 'Copyright (c) 2026 Bill Tudor',
    license: 'MIT',
    author: 'Bill Tudor',
    description: 'Tudormobile Airthings VUE Component Library'
  };
  error.value = "simulated error";

  device.value = 
    {
      "serialNumber": "0000000000",
      "sensors": [
        {
          "sensorType": "radonShortTermAvg",
          "value": 9.41,
          "unit": "pci"
        },
        {
          "sensorType": "humidity",
          "value": 42,
          "unit": "pct"
        },
        {
          "sensorType": "temp",
          "value": 65.3,
          "unit": "f"
        },
        {
          "sensorType": "co2",
          "value": 443,
          "unit": "ppm"
        },
        {
          "sensorType": "voc",
          "value": 220,
          "unit": "ppb"
        },
        {
          "sensorType": "pressure",
          "value": 98904,
          "unit": "pa"
        },
        {
          "sensorType": "pm25",
          "value": 0,
          "unit": "mgpc"
        },
        {
          "sensorType": "pm1",
          "value": 0,
          "unit": "mgpc"
        }
      ],
      "recorded": "2026-11-27T13:17:30",
      "recordedAt": "2026-11-27T13:17:30Z",
      "batteryPercentage": 8
    };
});
</script>

<template>
  <div>
    <p>ApiStatusBadge Demo: using a simulated unauthorized response.</p>
    <div class="demo-bg">
      <ApiStatusBadge :status="status" :loading="loading" />
    </div>
    <p>AirthingsDevice Demo: using a simulated device reading.</p>
    <div class="demo-bg">
      <AirthingsDevice :reading="device" sensorType="radonShortTermAvg" />
      <AirthingsDevice :reading="device" sensorType="humidity" />
      <AirthingsDevice :reading="device" sensorType="temp" />
      <AirthingsDevice :reading="device" sensorType="co2" />
      <AirthingsDevice :reading="device" sensorType="voc" />
      <AirthingsDevice :reading="device" sensorType="pressure" />
      <AirthingsDevice :reading="device" sensorType="pm25" />
      <AirthingsDevice :reading="device" sensorType="pm1" />
    </div>
    <div v-if="error" style="color: red; margin-top: 1rem">
      Error: {{ error }}
    </div>
  </div>
</template>

<style scoped>
.demo-bg {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  background-color: #f0f0f0;
}
</style>