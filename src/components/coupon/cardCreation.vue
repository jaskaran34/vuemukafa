<script setup>
import { ref,reactive,onMounted } from 'vue';
import coupon_logic from '@/composables/coupon.js';
const { coupon_verifiers,getVerifiersDetails } = coupon_logic();
import login_code from '@/composables/auth.js';
const {  sendotp} = login_code();
import { useAuthStore } from '@/store/authStore';
import {  useRouter } from 'vue-router';
import { v4 as uuidv4 } from 'uuid';
const router = useRouter();
const otp_message_id=ref('');

const authStore = useAuthStore();


// Lifecycle hooks
onMounted(async() => {
  try {
    if (!authStore.token || !authStore.user_type) {
      router.push({ name: 'userLogin' });
      return;
    }

  
    const data=await getVerifiersDetails();

    data.forEach(verifier => {
      const target = managers.find(m => m.role === verifier.role)
      if (target) {
        target.fullName = verifier.full_name
        target.phone = verifier.phone
        target.verified = verifier.is_verified
        target.verifiedDate =  verifier.verified_at? verifier.verified_at.split('T')[0] : ''
      }
    })
    
   } catch (error) {
    console.error('Error during mounted hook in coupon creation:', error.message || error);
    await authStore.logout();
    router.push({ name: 'userLogin' });
  }
});

const managers = reactive([
  {
    label: 'Manager Name',
    role:'manager',
    fullName: '',
    phone: '',
    otpSent: false,
    otp_received: '',
    verified: false,
    verifiedDate: '',
  },
  {
    label: 'Audit Manager',
    role: 'audit_manager',
    fullName: '',
    phone: '',
    otpSent: false,
    otp_received: '',
    verified: false,
    verifiedDate: '',
  },
])


const sendOtp = async(manager) => {
  if (!manager.phone.match(/^\d{8,10}$/)) {
    window.toast.error('Enter a valid phone number (8 to 10 digits)')
    return
  }

   
    otp_message_id.value=uuidv4();
   
    await sendotp(otp_message_id.value,'create','create_coupons');

    manager.otpSent = true
 
}

const verifyOtp = async (manager) => {
  if (manager.otp_received === manager.expectedOtp) {
    await coupon_verifiers(manager);
    const date = new Date().toLocaleDateString('en-CA') // Format: YYYY-MM-DD
    manager.verified = true
    manager.verifiedDate = date
    window.toast.success('OTP verified successfully!')
  } else {
    window.toast.error('Invalid OTP. Please try again.')
  }
}
</script>
<!--  -->
<template>
    <div class="container mt-4">
      <div
        class="row align-items-center mb-3"
        v-for="(manager, index) in managers"
        :key="index"
      >
        <div class="col-2 text-end fw-bold">
          {{ manager.label }}
        </div>
  
        <div class="col-3">
          <input
            type="text"
            class="form-control"
            placeholder="Full Name"
            v-model="manager.fullName"
          />
        </div>
  
        <div class="col-3">
          <input
            type="text"
            class="form-control"
            placeholder="Phone Number"
            v-model="manager.phone"
          />
        </div>
  
                        <div class="col-4 d-flex align-items-center gap-2">
                <!-- ✅ Already Verified -->
                <template v-if="manager.verified">
                    <span class="text-success fw-bold">
                    ✅ Verified on {{ manager.verifiedDate }}
                    </span>
                </template>

                <!-- 🔁 Not Verified Yet -->
                <template v-else-if="!manager.otpSent">
                    <button class="btn btn-outline-primary" @click="sendOtp(manager)">
                    Send OTP
                    </button>
                </template>

                <!-- ⌨️ Show OTP Input -->
                <template v-else>
                    <input
                    type="text"
                    class="form-control"
                    placeholder="Enter OTP"
                    v-model="manager.otp_received"
                    />
                    <button class="btn btn-success" @click="verifyOtp(manager)">
                    Verify OTP
                    </button>
                </template>
                </div>
                            </div>
    </div>
  </template>
  
 <!--     -->

  <style scoped>
.form-control{
    width: 250px !important;
}
</style>