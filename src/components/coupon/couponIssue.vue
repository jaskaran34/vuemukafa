<script setup>
import { watch, ref, onMounted,computed } from 'vue'
import coupon_logic from '@/composables/coupon.js'
const { fetch_coupons } = coupon_logic()
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'vue-router'

const router = useRouter()
const authStore = useAuthStore()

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

const rangeStart = ref('')
const rangeEnd = ref('')

const areAllVisibleSelected = computed(() => {
  const allVisibleSerials = coupons.value.map(c => c.serial_no)
  return allVisibleSerials.length > 0 && allVisibleSerials.every(serial => selected.value.includes(serial))
})

// Fetch paginated coupons
async function fetchCoupons() {

 const payload=  {
  page: currentPage.value,
  per_page: perPage.value,
  status: 'created',          // optional filter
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


// Select coupons between serial range
function selectSerialRange() {
  if (!rangeStart.value || !rangeEnd.value) return

  const start = rangeStart.value
  const end = rangeEnd.value
  const inRange = coupons.value.filter(c =>
    c.serial_no >= start && c.serial_no <= end
  ).map(c => c.serial_no)

  selected.value = [...new Set([...selected.value, ...inRange])]
}

// Re-fetch on perPage change
watch(perPage, fetchCoupons)

function toggleSelectAllVisible() {
  const allVisibleSerials = coupons.value.map(c => c.serial_no)
  const allSelected = allVisibleSerials.every(serial => selected.value.includes(serial))

  if (allSelected) {
    // Unselect all visible
    selected.value = selected.value.filter(serial => !allVisibleSerials.includes(serial))
  } else {
    // Select all visible
    const combined = new Set([...selected.value, ...allVisibleSerials])
    selected.value = Array.from(combined)
  }
}
</script>

<template>
 
<div class="p-4 bg-white shadow rounded-lg h-[calc(100vh-100px)] flex flex-col overflow-hidden">
    <!-- Controls: Range + Buttons + Per Page Dropdown -->
    <div class="flex flex-wrap items-center gap-4 mb-4">
      <input v-model="rangeStart" placeholder="Serial No From" class="input" />
      <input v-model="rangeEnd" placeholder="Serial No To" class="input" />
      <button @click="selectSerialRange" class="btn btn-warning">Select Range</button>
      <button @click="toggleSelectAllVisible" class="btn btn-green">
                {{ areAllVisibleSelected ? 'Unselect All' : 'Select All' }}
      </button>

      <button  class="btn btn-primary" style="float: right;">
                Issue coupons
      </button>

      
    </div>

    <!-- Scrollable Table Container -->
   <div class="table-wrapper overflow-auto" style="max-height: 550px;">
  <table class="table w-full border">
        <thead class="bg-blue-100 text-blue-900 sticky top-0 z-10">
          <tr>
            <th>#</th>
            <th>Select</th>
            <th>Serial No</th>
            <th>Denomination</th>
            <th>Created At</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(coupon, index) in coupons" :key="coupon.serial_no" :class="index % 2 === 0 ? 'bg-gray-50' : 'bg-white'">
            <td>{{ index + 1 }}</td>
            <td><input type="checkbox" v-model="selected" :value="coupon.serial_no" /></td>
            <td>{{ coupon.serial_no }}</td>
            <td>{{ coupon.denomination }}</td>
            <td>{{ coupon.created_date ?? '—' }}</td>
          </tr>
        </tbody>
      </table>
</div>
  
<!-- Pagination Controls -->
<div class="mt-4 d-flex flex-wrap justify-content-between align-items-center w-100 gap-3">
  
  <!-- Left: Items Per Page -->
  <div class="d-flex align-items-center gap-2">
    <label class="fw-semibold me-2 mb-0">Items per page:</label>
    <select v-model="perPage" @change="fetchCoupons" class="form-select" style="width: auto;">
      <option :value="50">50</option>
      <option :value="100">100</option>
      <option :value="200">200</option>
    </select>
  </div>

  <!-- Right: Pagination Buttons -->
  <div class="d-flex align-items-center gap-2">
    <button 
      :disabled="!pagination.prev_page_url" 
      @click="goToPage(pagination.current_page - 1)" 
      class="btn btn-secondary">
      Previous
    </button>

    <span class="fw-semibold">
      Page {{ pagination.current_page }} of {{ pagination.last_page }}
    </span>

    <button 
      :disabled="!pagination.next_page_url" 
      @click="goToPage(pagination.current_page + 1)" 
      class="btn btn-secondary">
      Next
    </button>
  </div>
</div>


  </div>
</template>


<style scoped>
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

