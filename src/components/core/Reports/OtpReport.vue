<template>
  <div class="container mt-4">
    <h4 class="mb-3">OTP Report (Recent 50 Otp)</h4>
    <div class="table-responsive">
      <table class="table table-bordered table-striped table-hover">
        <thead class="table-dark">
          <tr>
            <th>ID</th>
            <th>OTP</th>
            <th>Request Type</th>
            <th>Mukafa No</th>
            <th>Sent To</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="otp in otpData" :key="otp.id">
                <td>{{ otp.id }}</td>
                <td>{{ otp.otp }}</td>
                <td>{{ otp.request_type }}</td>
                <td>{{ otp.mukafa_no ?? '—' }}</td>

                <!-- Sent To Column -->
                <td>
                    <template v-if="otp.request_type === 'register_customer'">
                        <div><strong>Phone:</strong> {{ otp.remarks }}</div>
                    
                    </template>
                    <template v-else>
                    <div><strong>Phone:</strong> {{ otp.phone_prefix ?? '' }}{{ otp.phone ?? '—' }}</div>
                    <div><strong>Email:</strong> {{ otp.email ?? '—' }}</div>
                    </template>
                </td>

                <td>{{ formatDate(otp.created_at) }}</td>
                
                </tr>

        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import login_code from '@/composables/auth.js';
const { otp_report} = login_code();

const otpData = ref([])

onMounted(async () => {
  try {
    const response = await otp_report();
    if (response.data.success) {
      otpData.value = response.data.data
    }
  } catch (err) {
    console.error('Failed to fetch OTP report', err)
  }
})

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString()
}
</script>

<style scoped>
.table th, .table td {
  vertical-align: middle;
}
</style>
