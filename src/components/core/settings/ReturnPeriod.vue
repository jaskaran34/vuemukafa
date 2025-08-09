<script setup>
import { ref, onMounted } from 'vue';
import login_code from '@/composables/auth.js';
const { getReturnPeriod,set_return_period} = login_code();

const returnPeriod = ref('');
const loading = ref(false);
const saving = ref(false);
const message = ref('');

const getReturn = async () => {
  loading.value = true;
  try {
    const res = await getReturnPeriod();
    returnPeriod.value=res.data.return_time;
  } catch (err) {
    console.error(err);
    message.value = 'Failed to fetch return period';
  } finally {
    loading.value = false;
  }
};
const setReturnPeriod = async () => {
  if (!returnPeriod.value) {
    message.value = 'Please enter a valid period';
    return;
  }
  saving.value = true;
  try {
    const res=await set_return_period( { return_time: returnPeriod.value });
    console.log(res);
    message.value = 'Return period updated successfully';
  } catch (err) {
    console.error(err);
    message.value = 'Failed to update return period';
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  getReturn();
});
</script>

<template>
  <div class="container py-3">
    <div class="card shadow p-4" style="width: 800px;">
      <h4 class="mb-3">Return Period (seconds)</h4>

      <div class="mb-3">
        <label for="returnPeriod" class="form-label">Return Period Time in Seconds</label>
        <input
          id="returnPeriod"
          v-model="returnPeriod"
          type="number"
          style="width: 200px !important;"
          class="form-control"
          :disabled="loading || saving"
        />
      </div>

      <button
        class="btn btn-primary" style="width: 200px;"
        :disabled="saving || loading"
        @click="setReturnPeriod"
      >
        {{ saving ? 'Saving...' : 'Update Return Period' }}
      </button>

      <div v-if="message" class="mt-3 alert alert-info p-2">{{ message }}</div>
    </div>
  </div>
</template>

