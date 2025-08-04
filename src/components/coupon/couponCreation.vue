<script setup>
import { reactive, computed, ref, onMounted } from 'vue'
import coupon_logic from '@/composables/coupon.js'
import login_code from '@/composables/auth.js';
const {  sendotp,verify_otp_backend} = login_code();
const { create_coupons, getVerifiersDetails } = coupon_logic()
import { useAuthStore } from '@/store/authStore'
import { useRoute, useRouter } from 'vue-router';
const otp_message_id=ref('');
const otp_message_id_for_audit_manager=ref('');
const coupon_created=ref(false);
const couponDetails = ref(null);

import { v4 as uuidv4 } from 'uuid';

const router = useRouter()

const route = useRoute();
const authStore = useAuthStore()

const showOtpForm = ref(false)
const managerOtp = ref('')
const auditManagerOtp = ref('')
const otpError = ref('')
const manager = ref({ name: 'Ravi Kumar', mobile: '+91-9876543210' })
const auditManager = ref({ name: 'Anita Sharma', mobile: '+91-9988776655' })

const rows = reactive([
  { denomination: 50, quantity: 0 },
  { denomination: 100, quantity: 0 },
  { denomination: 500, quantity: 0 },
  { denomination: 1000, quantity: 0 },
  { denomination: 2000, quantity: 0 },
  { denomination: 5000, quantity: 0 },
])

onMounted(async () => {
  try {
    if (!authStore.token || !authStore.user_type) {
      router.push({ name: 'userLogin' });
      return;
    }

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


const totalQty = computed(() =>
  rows.reduce((sum, row) => sum + row.quantity, 0)
)

const totalAmount = computed(() =>
  rows.reduce((sum, row) => sum + row.denomination * row.quantity, 0)
)

const submitForm = async () => {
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
        showOtpForm.value = true;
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

const verifyBothOtps = async () => {
  if (!managerOtp.value || !auditManagerOtp.value) {
    otpError.value = 'Both OTPs are required.';
    return;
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

    const payload = {
      coupons: rows
        .filter(row => row.quantity > 0)
        .map(row => ({
          denomination: row.denomination,
          quantity: row.quantity,
        })),
    };

    
 const res = await create_coupons(payload);
    if (res && res.summary && Array.isArray(res.summary)) {
      couponDetails.value = {
        batch_no: res.batch_no,
        summary: res.summary,
      };
      window.toast.success('Coupons created successfully');
      otpError.value = '';
      coupon_created.value = true;

      setTimeout(() => {
        reloadRoute();
      }, 10000);
    } else {
      window.toast.error('Unexpected response from server.');
    }
  } catch (error) {
    console.error('Error in verifyBothOtps:', error.message || error);
    window.toast.error('Something went wrong during OTP verification or coupon creation.');
  }
};


const reloadRoute = async() => {
   const currentRoute = { name: route.name, query: route.query, params: route.params, };
    router.push({ name: 'reload', query: { targetRoute: JSON.stringify(currentRoute) } }); 
  };
</script>

<template>
  <div
  class="row g-4 align-items-stretch justify-content-start mt-3"
  style="margin-left: 20px;"
  v-if="coupon_created && couponDetails"
>
  <div class="alert alert-success w-100 text-center">
    ✅ Coupons created successfully! <br />
    <strong>Batch No:</strong> {{ couponDetails.batch_no }} <br />
    Redirecting in 10 seconds...
  </div>

  <table class="table table-bordered mt-3 w-100">
    <thead class="table-light">
      <tr>
        <th>Denomination</th>
        <th>Quantity</th>
        <th>Serial Range</th>
        <th>Total Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="item in couponDetails.summary" :key="item.denomination">
        <td>₹{{ item.denomination }}</td>
        <td>{{ item.count }}</td>
        <td>{{ item.serial_range }}</td>
        <td>₹{{ item.total_amount }}</td>
      </tr>
    </tbody>
  </table>
</div>

  <div class="row g-4 align-items-stretch justify-content-start mt-3" style="margin-left: 20px;" v-if="!coupon_created">
    <!-- Left: Coupon Creation Form -->
    <div class="col-lg-5 col-md-12 d-flex">
      <div class="card shadow-sm p-4 bg-white w-100 h-100">
        <h5 class="mb-1">Create Coupons</h5>
        <form @submit.prevent="submitForm">
          <table class="table table-bordered">
            <thead>
              <tr>
                <th>Denomination</th>
                <th>Quantity</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in rows" :key="index">
                <td>{{ row.denomination }}</td>
                <td>
                  <input
                    type="number"
                    class="form-control"
                    v-model.number="row.quantity"
                    min="0"
                  />
                </td>
                <td>{{ row.denomination * row.quantity }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td><strong>Total</strong></td>
                <td><strong>{{ totalQty }}</strong></td>
                <td><strong>{{ totalAmount }}</strong></td>
              </tr>
            </tfoot>
          </table>
          <button type="submit" class="btn btn-warning" style="width: 100%;">Create</button>
        </form>
      </div>
    </div>

    <!-- Right: OTP Verification Form -->
    <div class="col-lg-5 col-md-12 d-flex" v-if="showOtpForm">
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
</template>

<style scoped>
.form-control {
  width: 200px !important;
}
</style>
