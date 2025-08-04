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
            <th>Mobile No.</th>
            <th>Email</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="otp in otpData" :key="otp.id">
                <td>{{ otp.id }}</td>
                <td>{{ otp.otp }}</td>
                <td>{{ otp.request_type }}</td>
                <td>{{ otp.mobile }}</td>
                <td>{{ otp.email }}</td>
                <td>{{ otp.time }}</td>
                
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

</script>

<style scoped>
.table th, .table td {
  vertical-align: middle;
}
</style>
