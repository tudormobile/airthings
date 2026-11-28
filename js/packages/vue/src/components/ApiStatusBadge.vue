<script setup lang="ts">
import { computed } from 'vue';
import type { ApiStatus } from '@tudormobile/airthings-shared';

const props = withDefaults(
  defineProps<{
    status: ApiStatus | null;
    loading?: boolean;
  }>(),
  {
    loading: false,
  }
);

const label = computed(() => {
  if (props.loading) return 'Checking API...';
  if (!props.status) return 'Not Checked';
  return props.status.ok
    ? `Api OK: ${props.status.statusText}`
    : `Error: ${props.status.statusText}`;
});

const stateClass = computed(() => {
  if (props.loading || !props.status) return 'badge--neutral';
  return props.status.ok ? 'badge--ok' : 'badge--error';
});
</script>

<template>
  <span class="airthings-status-badge" :class="stateClass" role="status">
    <span class="dot" aria-hidden="true" />
    <span>{{ label }}</span>
  </span>
</template>

<style scoped>
.airthings-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
  font-family: system-ui, -apple-system, sans-serif;
}

.dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background-color: currentColor;
}
</style>