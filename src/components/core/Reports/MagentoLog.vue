<template>
  <div class="container mt-4">
    <h4 class="mb-3">Magento Sync Logs (Recent 50)</h4>
    <div class="table-responsive">
      <table class="table table-bordered table-striped table-hover">
        <thead class="table-dark">
          <tr>
            <th>ID</th>
            <th>Request Type</th>
            <th>Payload</th>
            <th>Response</th>
            <th>Success</th>
            <th>Status Code</th>
            <th>Created At</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="log in logsData" :key="log.id">
            <td>{{ log.id }}</td>
            <td>{{ log.request_type }}</td>
            <td>
              <pre class="mb-0 small">{{ formatJson(log.payload) }}</pre>
            </td>
            <td>
              <pre class="mb-0 small">{{ formatJson(log.response) }}</pre>
            </td>
            <td>
              <span :class="log.success ? 'text-success fw-bold' : 'text-danger fw-bold'">
                {{ log.success ? 'Yes' : 'No' }}
              </span>
            </td>
            <td>{{ log.status_code }}</td>
            <td>{{ formatDate(log.created_at) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const logsData = ref([])

import login_code from '@/composables/auth.js';
const { magento_log_report} = login_code();

onMounted(async () => {
  try {
    const response = await magento_log_report();
    if (response.data.success) {
      logsData.value = response.data.data
    }
  } catch (err) {
    console.error('Failed to fetch Magento logs', err)
  }
})

/**
 * Format JSON safely
 */
function formatJson(value) {
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
  } catch {
    return value
  }
}

/**
 * Format date nicely
 */
function formatDate(date) {
  return new Date(date).toLocaleString()
}
</script>

<style scoped>
.table th, .table td {
  vertical-align: middle;
}
pre {
  max-width: 300px;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
