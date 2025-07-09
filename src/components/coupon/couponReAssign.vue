<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/authStore'
import login_code from '@/composables/auth.js'
import axios from 'axios'

/*
import coupon_logic from '@/composables/coupon.js'
const { findcoupon } = coupon_logic()
*/
const { getstaff } = login_code()
const authStore = useAuthStore()
const router = useRouter()

const serialNo = ref('')
const currentStaffId = ref('')      // for preselection
const selectedStaff = ref('')       // for reassignment
const staffData = ref([])           // all stores/staff
const couponFound = ref(false)

// Load all staff/stores
async function get_staff() {
  const staffList = await getstaff()
  staffData.value = staffList
}

// Fetch coupon by serial no and set current staff
async function checkCoupon() {
  try {
/*
     const obj={
      'code': coupon_code.value
    }
    const res =  await findcoupon(obj);
  */
 
    currentStaffId.value = '250827177766912';
    selectedStaff.value = '' // reset selection
    couponFound.value = true
  } catch (error) {
    window.toast.error('Coupon not found')
  }
}

// Submit reassignment
async function submitReassignment() {
  if (!selectedStaff.value || selectedStaff.value === currentStaffId.value) {
    window.toast.error('Please choose a different store to reassign.')
    return
  }

  try {
    await axios.post('/api/reassign-coupon', {
      serial_no: serialNo.value,
      new_store_id: selectedStaff.value
    })

    window.toast.success('Coupon reassigned successfully.')
    resetForm()
  } catch (err) {
    window.toast.error('Failed to reassign coupon.')
  }
}

// Reset form
function resetForm() {
  serialNo.value = ''
  currentStaffId.value = ''
  selectedStaff.value = ''
  couponFound.value = false
}

onMounted(async () => {
  try {
    if (!authStore.token || !authStore.user_type) {
      router.push({ name: 'userLogin' })
      return
    }

    await get_staff()
  } catch (error) {
    console.error('Error during mounted hook:', error.message || error)
    await authStore.logout()
    router.push({ name: 'userLogin' })
  }
})
</script>

<template>
  <div class="container mt-5">
    <div class="card shadow">
      <div class="card-body">
        <h4 class="mb-4">Store Coupon Transfer</h4>

        <div v-if="!couponFound">
          <div class="mb-3">
            <label class="form-label">Enter Serial Number</label>
            <input v-model="serialNo" type="text" class="form-control" placeholder="e.g. MF0000000197" />
          </div>
          <button class="btn btn-primary" @click="checkCoupon">Find Coupon</button>
        </div>

        <div v-else>
          <div class="mb-3">
            <label class="form-label">Current Store</label>
            <select class="form-select" :value="currentStaffId" disabled>
              <option v-for="(staff, index) in staffData" :key="index" :value="staff.id">
                {{ staff.name }} --- {{ staff.email }}
              </option>
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label">Reassign To</label>
            <select class="form-select" v-model="selectedStaff">
              <option value="">Select New Store</option>
              <option v-for="(staff, index) in staffData" :key="index" :value="staff.id" :disabled="staff.id === currentStaffId">
                {{ staff.name }} --- {{ staff.email }}
              </option>
            </select>
          </div>

          <button class="btn btn-success" @click="submitReassignment">Reassign Coupon</button>
          <button class="btn btn-secondary ms-2" @click="resetForm">Reset</button>
        </div>
      </div>
    </div>
  </div>
</template>
