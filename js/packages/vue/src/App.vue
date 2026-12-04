<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import type { ApiStatus, DeviceReading, SensorReading } from '@tudormobile/airthings-shared';
import ApiStatusBadge from './components/ApiStatusBadge.vue';
import AirthingsDevice from './components/AirthingsDevice.vue';
import AirthingsSensorReading from './components/AirthingsSensorReading.vue';
import AirthingsBattery from './components/AirthingsBattery.vue';

const status = ref<ApiStatus | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const device = ref<DeviceReading | null>(null);
const reading = ref<SensorReading | null>(null);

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
    reading.value = device.value?.sensors?.[2] ?? null;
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
      <AirthingsSensorReading :reading="reading" />
      <AirthingsDevice :reading="device" sensorType="radonShortTermAvg" sensor1Type="temp" sensor2Type="humidity" />
      <AirthingsDevice :reading="device" sensorType="humidity" />
      <AirthingsDevice :reading="device" sensorType="temp" />
      <AirthingsDevice :reading="device" sensorType="co2" />
      <AirthingsDevice :reading="device" sensorType="voc" />
      <AirthingsDevice :reading="device" sensorType="pressure" />
      <AirthingsDevice :reading="device" sensorType="pm25" />
      <AirthingsDevice :reading="device" sensorType="pm1" />
      <p>Battery status:  <AirthingsBattery :level="device?.batteryPercentage" /></p>
      <p>Good Battery: <AirthingsBattery :level="100" /></p>
      <p>Low Battery: <AirthingsBattery :level="5" /></p>
      <p>Plugged In: <AirthingsBattery :level="98" :pluggedIn="true" /></p>
      <p>Invalid Battery: <AirthingsBattery :level="-1" /></p>
      <p>Undefined Battery: <AirthingsBattery :level="undefined" /></p>
      <p>Battery at 10%: <AirthingsBattery :level="10" /></p>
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