<script setup>
import { ref, onMounted } from 'vue'

import login_code from '@/composables/auth.js';
const { fetch_alert_settings,toggle_alert_settings,component_register } = login_code();

const settings = ref([])
const loading = ref(true)



const refresh = async () => {
  try {
    const res = await component_register();
    if (res.data.success) {
      window.toast?.success('Refreshed');
    } else {
      window.toast?.error('Error occurred during refresh');
    }
  } catch (err) {
    console.error(err);
    window.toast?.error('Failed to refresh. Please try again.');
  }
};


const fetchSettings = async () => {
  try {
    const response = await fetch_alert_settings();
    settings.value = response.data
  } catch (error) {
    console.error('Failed to fetch settings:', error)
  } finally {
    loading.value = false
  }
}

const updateStatus = async (setting, value) => {
  console.log(value);
  try {
    const response = await toggle_alert_settings({
      component: setting.component,
      channel: setting.channel,
      enabled: value ? 1 : 0
    });

    console.log(response);

    if (response.status==200) {
window.toast.success('done');
setting.value=[];
await fetchSettings();
    } else {
      window.toast.error("Update failed: Unexpected response.");
    }
  } catch (error) {
    console.error('Update failed:', error);
    window.toast.error('Failed to update setting');
  }
};

onMounted(() => {
  fetchSettings()
})
</script>


<template>
  <div class="container mt-4">
    <h5 class="mb-3">🔔 Alert Settings <button @click="refresh()">🔄</button></h5>
    <div v-if="loading" class="text-center">Loading...</div>
    <table v-if="!loading" class="table table-bordered table-striped">
      <thead class="table-dark">
        <tr>
          <th>#</th>
          <th>Component</th>
          <th>Channel</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(setting, index) in settings" :key="setting.id" >
          <td>{{ index + 1 }}</td>
          <td>{{ setting.component }}</td>
          <td>{{ setting.channel }}</td>
          <td>
            <div class="dropdown">
              <button
                class="btn btn-sm dropdown-toggle"
                :class="setting.enabled ? 'btn-success' : 'btn-danger'"
                type="button"
                data-bs-toggle="dropdown"
              >
                {{ setting.enabled ? 'On' : 'Off' }}
              </button>
              <ul class="dropdown-menu">
                <li>
                  <button class="dropdown-item" @click="updateStatus(setting, true)">
                    ✅ Turn On
                  </button>
                </li>
                <li>
                  <button class="dropdown-item" @click="updateStatus(setting, false)">
                    ❌ Turn Off
                  </button>
                </li>
              </ul>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>


<style scoped>
.table td, .table th {
  vertical-align: middle;
}
</style>
