<script setup>
import { ref, onMounted,watch } from "vue";
import coupon_logic from '@/composables/coupon.js';
const { coupons_get } = coupon_logic();
import { useAuthStore } from '@/store/authStore';
const authStore = useAuthStore();

const transactions = ref([]); 

const pagination = ref({
  current_page: 1,
  last_page: 1,
  prev_page_url: null,
  next_page_url: null,
});

const recordsPerPage = ref(10); // Default records per page
const filterStatus = ref(""); 
const reset_page_setting=ref(true);


let timeout = null;

const serial_no = ref("");
const batch_no = ref("");
const from_date = ref("");
const to_date = ref("");



watch(
  filterStatus,
  (newValue, oldValue) => {
    if (oldValue !== newValue) {
      reset_page_setting.value=true;
    }
    else{
      reset_page_setting.value=false;
    }
  }
);

watch([ serial_no, batch_no], () => {
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    fetchTransactions();
  }, 1000); // 1 second delay after inactivity
});

const fetchTransactions = async (pageurl = null) => {
  
 
  if(reset_page_setting.value){
    pagination.value.current_page=1;
   // alert('changed');
  }
  const params = new URLSearchParams({
    page: pagination.value.current_page,
    per_page: recordsPerPage.value,
    status: filterStatus.value,
    serial_no: serial_no.value,
    batch_no:batch_no.value,
    from_date:from_date.value,
    to_date:to_date.value
  });
      
  try{
    
   const res= await coupons_get(pageurl,params);
   //console.log(res);
    
  
    transactions.value = res.data.data;
    pagination.value = {
      current_page: res.data.meta.current_page,
      last_page: res.data.meta.last_page,
      prev_page_url: res.data.links.prev,
      next_page_url: res.data.links.next,
    };
  } catch (error) {
    console.error("Error fetching transactions:", error);
  }
};


const reset_params = () => {
  serial_no.value='';
  batch_no.value='';
  from_date.value='';
  to_date.value='';
  filterStatus.value='';

  fetchTransactions();

}
onMounted(() => {
  if (authStore.token) {
  fetchTransactions();
  }

});

const filterTransactions = (status) => {
  filterStatus.value = status;
  fetchTransactions();
};



</script>



<template>
  <input type="hidden" value="" id="otp_message_id">
  <div class="template_structure mt-4">
   
    <h5 class="mb-4">Prepaid Card Reports</h5>
    <!-- Top Row with Filter Buttons and Pagination -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <!-- Filter Buttons -->
      
      <!-- Pagination and Records Per Page -->
      <div class="d-flex align-items-center">
       
      </div>
    </div>

    <!-- Table to Display Transactions -->
    <table class="table table-bordered" id="table_show">
      <thead class="table-light align-middle">
    <!-- Filter and Pagination Row -->
    <tr>
      <th colspan="10">
        <div style="display: inline-block; width: 100%; float: right;">
      <label style="float: left;font-size: large;">Filter Results:</label>  
      <input style="float: left;" type="text"  v-model="serial_no" placeholder="By Serial No" >
      <input  style="float: left;" type="text"  v-model="batch_no" placeholder="By Batch No" >
        
          
        
      
         By Order Date<input type="date" v-model="from_date"  @change="fetchTransactions()" ><input type="date" v-model="to_date"  @change="fetchTransactions()">
         <button class="btn btn-warning text-white" @click="reset_params()" style="height: 36px;
    width: 100px;
    float: right;">Reset</button>
        </div></th>
      
        </tr>
    <tr>
      <th colspan="5">
        <div class="d-flex align-items-center">
          <button
            class="btn btn-light me-1"
            :class="{ active: filterStatus === '' }"
            @click="filterTransactions('')"
          >
            All
          </button>
          <button
            class="btn btn-light me-1"
            :class="{ active: filterStatus === 'created' }"
            @click="filterTransactions('created')"
          >
          Created
          </button>
          <button
            class="btn btn-light me-1"
            :class="{ active: filterStatus === 'issued' }"
            @click="filterTransactions('issued')"
          >
            Issued to Store
          </button>
          <button
            class="btn btn-light me-1"
            :class="{ active: filterStatus === 'assigned' }"
            @click="filterTransactions('assigned')"
          >
            Assigned to Customer
          </button>
          <button
            class="btn btn-light me-1"
            :class="{ active: filterStatus === 'expired' }"
            @click="filterTransactions('expired')"
          >
            Expired
          </button>
          
        </div>
      </th>
      <th colspan="5" class="text-end">
        <div class="d-flex justify-content-end align-items-center">
          <button
            class="btn btn-light me-1"
            :disabled="!pagination.prev_page_url"
            @click="fetchTransactions(pagination.prev_page_url)"
          >
            &lt;
          </button>
          <span class="mx-2">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
          <button
            class="btn btn-light ms-1"
            :disabled="!pagination.next_page_url"
            @click="fetchTransactions(pagination.next_page_url)"
          >
            &gt;
          </button>
          
          <select
            class="form-select ms-3"
            style="width: auto;"
            v-model="recordsPerPage"
            @change="fetchTransactions()"
          >
            <option value="10">10 Records</option>
            <option value="25">25 Records</option>
            <option value="50">50 Records</option>
          </select>
          
        </div>
      </th>
    </tr>
    <!-- Table Headers Row -->
    <tr>
      <th>S.no</th>
      <th>Coupon Serial No.</th>
      <th>Batch No</th>
      <th>Denomination</th>
      <th>Created At</th>
      <th>Issued to Store At</th>     
      <th>Assigned to Customer</th>
      <th>Assigned to Customer At</th>
    </tr>
  </thead>
      <tbody>
        <template v-for="(transaction, index) in transactions" :key="transaction.id">
                    <tr>
                        <td>{{ (index + 1)}}</td>
                        <td style="text-align: left;">{{ transaction.serial_no }}</td>
                        <td style="text-align: center;">{{ transaction.batch_no }}</td>
                        <td>{{ transaction.denomination }}</td>
                        <td style="text-align: right;">{{ transaction.created_date }}</td>
                        <td style="text-align: right;">{{ transaction.issue_date  }}</td>
                        <td style="text-align: right;">{{ transaction.customer_phone  }}</td>
                        <td style="text-align: right;">{{ transaction.customer_issue_date  }}</td>
                      </tr>




                </template>
        
      </tbody>
    </table>
  </div>
</template>


<style scoped>
.table th,
.table td {
  text-align: center;
  vertical-align: middle;
}
.btn.active {
    background-color: #007bff; /* Bootstrap primary blue */
    color: #fff; /* White text */
    border-color: #007bff; /* Optional: Match border with background */
  }
</style>
