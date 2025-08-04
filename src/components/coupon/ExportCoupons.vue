<script setup>
import { ref, onMounted } from 'vue'
import login_code from '@/composables/auth.js';
const {  sendotp,verify_otp_backend} = login_code();
import coupon_logic from '@/composables/coupon.js'
const { fetch_by_batch,getVerifiersDetails } = coupon_logic()
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'vue-router'
import { v4 as uuidv4 } from 'uuid';
const otp_message_id=ref('');
const otp_message_id_for_audit_manager=ref('');
const router = useRouter()
const authStore = useAuthStore()

const batches = ref([]);
const all_serial_number= ref([]);

const batch_No= ref('');



const managerOtp = ref('')
const auditManagerOtp = ref('')
const otpError = ref('')
const manager = ref({ name: '', mobile: '' })
const auditManager = ref({ name: '', mobile: '' })
const showOtpForm = ref(false)


const submitForm = async (val) => {
  showOtpForm.value = false;
  batch_No.value='';
  managerOtp.value = ''
  auditManagerOtp.value = ''
  try {
    otp_message_id.value = uuidv4();

    const resp = await sendotp(otp_message_id.value, 'manager', 'create_coupons');

    if (resp.message === 'otp sent') {
      otp_message_id_for_audit_manager.value = uuidv4();

      const audit_manager_resp = await sendotp(
        otp_message_id_for_audit_manager.value,
        'audit_manager',
        'create_coupons'
      );

      if (audit_manager_resp.message === 'otp sent') {
        showOtpForm.value = true
        batch_No.value=val
        window.toast.success('OTP sent to both Manager and Audit Manager');
      } else {
        window.toast.error('Failed to send OTP to Audit Manager');
      }
    } else {
      window.toast.error('Failed to send OTP to Manager');
    }
  } catch (error) {
    console.error('Error in submitForm:', error.message || error);
    window.toast.error('Something went wrong while sending OTPs');
  }
};

function export_to_csv() {

  const batchNo=batch_No.value;
  // Find the batch object in the array
  const batch = all_serial_number.value.find(
    (b) => b.batch_no === batchNo
  );

  if (!batch || !batch.serials || batch.serials.length === 0) {
    window.toast.error(`No serial numbers found for batch: ${batchNo}`);
    return;
  }

  const headers = ['Serial No', 'Code','Denomination', 'Created At'];
  const rows = batch.serials.map(serial => [
    serial.serial_no,
    serial.coupon_code,
    serial.denomination,
    formatDateOnly(serial.created_at)
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `serials_${batchNo}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function formatDateOnly(datetimeString) {
  if (!datetimeString) return '';

  const date = new Date(datetimeString);

  const pad = (n) => n.toString().padStart(2, '0');

  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1); // Months are 0-based
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
}
onMounted(async () => {
  try {
    if (!authStore.token || !authStore.user_type) {
      router.push({ name: 'userLogin' });
      return;
    }

    const res= await fetch_by_batch();
   all_serial_number.value=res.data.serial_numbers;
     const rawBatches = res.data?.data || []
    batches.value = rawBatches.map(batch => ({
      batch_no: batch.batch_no,
      created_at: batch.created_at,
      coupons: batch.coupons.map(coupon => ({
        denomination: coupon.denomination,
        count: coupon.count,
        // Optionally include serials if you need them in UI
        serial_no_from: coupon.serial_no_from,
        serial_no_to: coupon.serial_no_to
      }))
    }))

    const data = await getVerifiersDetails();

    data.forEach(user => {
      if (user.role === 'manager') {
        manager.value = { name: user.full_name, mobile: user.phone };
      } else if (user.role === 'audit_manager') {
        auditManager.value = { name: user.full_name, mobile: user.phone };
      }
    });
    
  } catch (error) {
    console.error('Error during mounted hook in coupon creation:', error.message || error);
    await authStore.logout();
    router.push({ name: 'userLogin' });
  }
});



const verifyBothOtps = async() => {
  if (!managerOtp.value || !auditManagerOtp.value) {
    otpError.value = 'Both OTPs are required.'
    return
  }

    try {
    const otp_conf = await verify_otp_backend(
      otp_message_id.value,
      'manager',
      'create_coupons',
      managerOtp.value
    );

    if (otp_conf !== 'ok') {
      window.toast.error('Manager OTP is invalid.');
      return;
    }

    const otp_conf_audit = await verify_otp_backend(
      otp_message_id_for_audit_manager.value,
      'audit_manager',
      'create_coupons',
      auditManagerOtp.value
    );

    if (otp_conf_audit !== 'ok') {
      window.toast.error('Audit Manager OTP is invalid.');
      return;
    }

  export_to_csv();

   } catch (error) {
    console.error('Error in verifyBothOtps:', error.message || error);
    window.toast.error('Something went wrong during OTP verification.');
  }
}


// Date formatter
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' }
  return new Date(dateString).toLocaleDateString(undefined, options)
}
</script>


<template>
  <div class="container mt-4">
  <div class="row d-flex align-items-stretch" style="min-height: 100%;">
    <div class="col-md-6 d-flex flex-column">
    <h4 class="mb-3">Export Coupons</h4>
    <table class="table table-bordered table-striped w-100 px-3 py-2">
      <thead class="table-dark">
        <tr>
          <th>Batch No</th>
          <th>Coupons (denomination X count)</th>
          <th>Create Date</th>
          <th>Export</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="batch in batches" :key="batch.batch_no">
          <td>{{ batch.batch_no }}</td>
          <td>
            <ul class="mb-0 ps-3">
              <li v-for="coupon in batch.coupons" :key="coupon.denomination">
                {{ coupon.denomination }} × {{ coupon.count }}
              </li>
            </ul>
          </td>
          <td>{{ formatDate(batch.created_at) }}</td>
          <td><button class="btn btn-success" @click="submitForm(batch.batch_no);">Export</button></td>
        </tr>
      </tbody>
    </table>
</div>
<div class="col-md-4 d-flex" v-if="showOtpForm">

    <div class="card shadow-sm p-4 bg-light w-100 h-100">
        <h5 class="mb-4 text-center">Enter OTPs sent to Manager and Audit Manager</h5>

        <!-- Manager -->
        <div class="mb-3">
          <label class="form-label fw-semibold">Manager:</label>
          <div class="d-flex justify-content-between small text-muted mb-1">
            <span>{{ manager.name }}</span>
            <span>{{ manager.mobile }}</span>
          </div>
          <input
            v-model="managerOtp"
            type="text"
            class="form-control"
            placeholder=" Manager OTP"
          />
        </div>

        <!-- Audit Manager -->
        <div class="mb-3">
          <label class="form-label fw-semibold">Audit Manager:</label>
          <div class="d-flex justify-content-between small text-muted mb-1">
            <span>{{ auditManager.name }}</span>
            <span>{{ auditManager.mobile }}</span>
          </div>
          <input
            v-model="auditManagerOtp"
            type="text"
            class="form-control"
            placeholder="Audit Manager OTP"
          />
        </div> 

        
          <button @click="verifyBothOtps" class="btn btn-primary">
            Verify & Create
          </button>
        

        <div v-if="otpError" class="alert alert-danger mt-3 mb-0">
          {{ otpError }}
        </div>
      </div>

</div>
</div>
</div>
</template>
<style scoped>
/* Improve form input sizing responsively */
.form-control {
  max-width: 100%;
}

/* Responsive spacing on OTP card */
.card {
  min-width: 280px;
  width: 100%;
  max-width: 400px;
}

/* Slightly refine spacing inside table and card for clarity */
.table {
  margin-bottom: 2rem;
}

.card .form-label {
  margin-bottom: 0.3rem;
}

.card input {
  margin-top: 0.3rem;
}
</style>