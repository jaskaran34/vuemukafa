<script setup>
import { watch, ref, onMounted } from 'vue'
import coupon_logic from '@/composables/coupon.js'
const { fetch_coupons,assign_coupons } = coupon_logic()

import { useAuthStore } from '@/store/authStore'
import { useRoute,useRouter } from 'vue-router'
const route = useRoute();

const router = useRouter()
const authStore = useAuthStore()

const user_mobile=ref('');
const show_otp_box=ref(false);
const country_code=ref('+974');

onMounted(async () => {
  try {
    if (!authStore.token || !authStore.user_type) {
      router.push({ name: 'userLogin' });
      return;
    }

    await fetchCoupons();

  

    
  } catch (error) {
    console.error('Error during mounted hook in coupon creation:', error.message || error);
    await authStore.logout();
    router.push({ name: 'userLogin' });
  }
});


const coupons = ref([])
const selected = ref([])
const pagination = ref({})
const perPage = ref(100)
const currentPage = ref(1)

const staff_contact=ref('');



// Fetch paginated coupons
async function fetchCoupons() {
 
    if (authStore.user) {
  staff_contact.value = authStore.user.phone_prefix + '-' + authStore.user.phone + ' / ' + authStore.user.email;
} else {
  console.warn('authStore.user is undefined');
  // Optionally redirect or handle fallback
}
 const payload=  {
  page: currentPage.value,
  per_page: perPage.value,
  status: 'issued',
  issued_to: authStore.user.id.toString()
}

  const { data } = await fetch_coupons(payload);

  coupons.value = data.data
  pagination.value = {
    current_page: data.meta.current_page,
    last_page: data.meta.last_page,
    next_page_url: data.links.next,
    prev_page_url: data.links.prev
  }
}

// Go to a specific page
function goToPage(page) {
  currentPage.value = page
  fetchCoupons()
}


async function issue_coupons(){
 
  
 if (selected.value.length === 0) {
  window.toast.warning('Select Coupons');
  return;
}
  show_otp_box.value=true;
}

async function verify_otp(){

    
  const  payload=
      {
        'phone':country_code.value+user_mobile.value,
        'coupons':[...selected.value]
        }
 
        await assign_coupons(payload);
    window.toast.success('Issued');

await reloadRoute(); 
}

const reloadRoute = async() => {
   const currentRoute = { name: route.name, query: route.query, params: route.params, };
    router.push({ name: 'reload', query: { targetRoute: JSON.stringify(currentRoute) } }); 
  };



// Re-fetch on perPage change
watch(perPage, fetchCoupons)

</script>

<template>
  <div class="container-fluid py-4">
    <div class="card shadow-sm rounded-lg p-4 h-100 d-flex flex-column">
     
      <!-- Header Controls -->
      <div class="row gy-3 align-items-end mb-4">
        <!-- Country Code -->
        <div class="col-sm-2">
          <label for="mobile" class="form-label fw-semibold">Country Code</label>
          <select id="mobile" class="form-select" v-model="country_code">
            <option value="+974" >+974</option>
            <option value="+91" >+91</option>
          </select>
        </div>

        <!-- Mobile Number -->
        <div class="col-sm-4">
          <label for="mobile-number" class="form-label fw-semibold" >Enter Mobile No.</label>
          <input type="text" id="mobile-number" class="form-control" v-model="user_mobile" placeholder="Enter Mobile No." />
        </div>

        <!-- Action Button -->
        <div class="col-sm-3">
          <button class="btn btn-primary w-100"  @click="issue_coupons">
            Issue Coupons
          </button>
        </div>
      </div>

      <!-- OTP Section -->
      <div class="row g-4 bg-light border rounded p-3 mb-4 mt-2" v-if="show_otp_box">
        <div class="col-md-7">
          <label class="form-label fw-semibold" style="font-size: 13px;">Enter OTP sent to Store ({{ staff_contact }})</label>
          <input type="text" class="form-control" placeholder="OTP to Store" />
        </div>
<!--        <div class="col-md-4">
          <label class="form-label fw-semibold" style="font-size: 13px;">Enter OTP sent to Customer at ({{country_code}}-{{user_mobile}})</label>
          <input type="text" class="form-control" placeholder="OTP to Customer" />
        </div>-->
        <div class="col-md-1">
            <button class="btn btn-info" @click="verify_otp">Verify</button>
        </div>
      </div>

      <!-- Coupon Table -->
      <div class="table-responsive mb-4" style="max-height: 550px;">
        <table class="table table-bordered table-hover">
          <thead class="table-primary sticky-top">
            <tr>
              <th>#</th>
              <th>Select</th>
              <th>Serial No</th>
              <th>Denomination</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(coupon, index) in coupons" :key="coupon.serial_no">
              <td>{{ index + 1 }}</td>
              <td><input type="checkbox" v-model="selected" :value="coupon.serial_no" /></td>
              <td>{{ coupon.serial_no }}</td>
              <td>{{ coupon.denomination }}</td>
              <td>{{ coupon.created_date ?? '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
        
        <!-- Per Page -->
        <div class="d-flex align-items-center gap-2">
          <label class="fw-semibold mb-0">Items per page:</label>
          <select v-model="perPage" @change="fetchCoupons" class="form-select form-select-sm w-auto">
            <option :value="50">50</option>
            <option :value="100">100</option>
            <option :value="200">200</option>
          </select>
        </div>

        <!-- Page Navigation -->
        <div class="d-flex align-items-center gap-2">
          <button 
            :disabled="!pagination.prev_page_url" 
            @click="goToPage(pagination.current_page - 1)" 
            class="btn btn-secondary btn-sm">
            Previous
          </button>

          <span class="fw-semibold">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>

          <button 
            :disabled="!pagination.next_page_url" 
            @click="goToPage(pagination.current_page + 1)" 
            class="btn btn-secondary btn-sm">
            Next
          </button>
        </div>
      </div>

    </div>
  </div>
</template>


<style scoped>
.form-control{
    width: 350px !important;
}
.table-wrapper {
  overflow: auto;
  flex: 1 1 auto;
  min-height: 0;
}

.table {
  border-collapse: collapse;
  width: 100%;
  min-width: 800px;
}

.table th, .table td {
  padding: 0.75rem;
  border: 1px solid #ccc;
  text-align: left;
  white-space: nowrap;
}

/* Maintain button and input styling */
.input, .select, .btn {
  padding: 0.5rem 0.75rem;
  border: 1px solid #ccc;
  border-radius: 6px;
}

.input { width: 160px; }
.select { width: auto; }

.btn {
  font-weight: 600;
  cursor: pointer;

}


.btn-blue { background-color: #3b82f6; color: white; }
.btn-green { background-color: #10b981; color: white; }
.btn-gray { background-color: #6b7280; color: white; }
.btn-warning { color: white; }
/* Avoid wrapping buttons and text awkwardly */
.btn {
  white-space: nowrap;
}
.select {
  min-width: 70px;
}
</style>

