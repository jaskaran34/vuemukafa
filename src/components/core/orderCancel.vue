<script setup>
import { ref, onMounted,watch } from "vue";
import login_code from '@/composables/auth.js';
const { allorders,cancel_order,sendotp,verify_otp_backend,getstaff} = login_code();
import { useAuthStore } from '@/store/authStore';
const mukafa_no = ref("");
import { v4 as uuidv4 } from 'uuid';
const authStore = useAuthStore();
const user_type=ref('');


import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const cancel_type=ref('');
const btn_disabled=ref('');
const init_cancel =ref(false);
const partial_cancel =ref(false);

const staffData = ref([]);
const selectedStaff = ref('#')


const transactions = ref([]); // Store transaction data
const pagination = ref({
  current_page: 1,
  last_page: 1,
  prev_page_url: null,
  next_page_url: null,
});
const recordsPerPage = ref(10); // Default records per page
const filterStatus = ref(""); // Default filter status
const reset_page_setting=ref(true);


let timeout = null;

const search_orderid = ref("");

const from_date = ref("");
const to_date = ref("");
const cancel_points=ref();
const balance_after_cancel=ref();

const cancel_tran_id=ref();
const cancel_remarks=ref();

const remarks=ref('');



const cancelledTransactionIds = ref({});
const showcancelled = ref({});


watch(
  filterStatus,
  (newValue, oldValue) => {
    //console.log(newValue);
    //console.log(oldValue);
    if (oldValue !== newValue) {
      reset_page_setting.value=true;
    }
    else{
      reset_page_setting.value=false;
    }
  }
);

watch([ mukafa_no, search_orderid], () => {
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    fetchTransactions();
  }, 1000); // 1 second delay after inactivity
});

const fetchTransactions = async (pageurl = null) => {
  
 
  if(reset_page_setting.value){
    pagination.value.current_page=1;
   
  }
  const params = new URLSearchParams({
    page: pagination.value.current_page,
    per_page: recordsPerPage.value,
    status: filterStatus.value,
    mukafa_no: mukafa_no.value,
    order_id:search_orderid.value,
    from_date:from_date.value,
    to_date:to_date.value
  });
      
  try{
    
   const res= await allorders(pageurl,params);
   //console.log(res.data);
    
  
    transactions.value = res.data.data;
    pagination.value = {
      current_page: res.data.current_page,
      last_page: res.data.last_page,
      prev_page_url: res.data.prev_page_url,
      next_page_url: res.data.next_page_url,
    };
  } catch (error) {
    console.error("Error fetching transactions:", error);
  }
};



/*
const formatDate = (dateString) => {
  const options = { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
  return new Date(dateString).toLocaleDateString(undefined, options);
};
*/
const transcation_cancel=async(id)=>{


    
  try{
    

    
   let partial_amount;

   if(cancel_type.value=='F'){
     partial_amount=null;
   }
   else{
     partial_amount = document.getElementById('partial_amount').value;
   }

   

   

     let data ={
        "remarks": remarks.value,
        "cancel_type": cancel_type.value,
        "amount": partial_amount
    };


    let res=await cancel_order(id,data);
 
    if(res=='done'){

    window.toast.success('Order Reverted')
      
     reloadRoute();  
    }
else{       
 let targetId=res.refrence_tran_id;
 const foundTransaction = transactions.value.find(item => item.id == targetId);
 if(cancel_type.value=='F'){
  foundTransaction.status='completed';
   }
   else if(cancel_type.value=='P'){
  foundTransaction.status='Partially Cancelled';
   }

  cancel_tran_id.value=res.cancel_tran_id;
  cancel_remarks.value=res.reason_for_cancel;
 balance_after_cancel.value=res.balance;
 cancel_points.value=res.points_returned;

revert(id); 

showcancelled.value[id] = `Transaction ${id} `;


setTimeout(() => { 
    
    
  delete showcancelled.value[id];
  cancel_points.value='';
  balance_after_cancel.value='';

   reloadRoute();
}, 5000); 

}

  }
  catch(e)
  {
    window.toast.error(e);
  }

}
const exportCsv = () => {
  if (!transactions.value.length) {
    window.toast.warning("No data to export");
    return;
  }

  // Prepare CSV headers
  const headers = [
    "S.no",
    "Order Id",
    "Store",
    "Mukafa No.",
    "Date",
    "Purchase Amt",
    "Mukafa Pts",
    "Redeemed Pts",
    "Mukafa Benefits",
    "Status"
  ];

  // Prepare CSV rows
  const rows = transactions.value.map((transaction, index) => [
    index + 1,
    transaction.note,
    user_type.value === "partner" ? transaction.staff?.name || "" : "Jumbosouq Admin",
    transaction.member?.unique_identifier || "",
    transaction.create_date,
    transaction.purchase_amount,
    transaction.points_received,
    transaction.redeemed_points,
    transaction.tran_id_tier_change_bonus
      ? transaction.Tier_change_Bonus
      : transaction.tran_id_welcome_bonus
      ? transaction.Welcome_Bonus
      : "",
    transaction.status
  ]);

  // Convert to CSV string
  let csvContent = [headers, ...rows]
    .map(row =>
      row
        .map(value => `"${String(value).replace(/"/g, '""')}"`) // Escape quotes
        .join(",")
    )
    .join("\n");

  // Download CSV file
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `transactions_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const reset_params = () => {
  mukafa_no.value='';
  search_orderid.value='';
  from_date.value='';
  to_date.value='';
  filterStatus.value='';

  fetchTransactions();

}

const reloadRoute = async() => {
   const currentRoute = { name: route.name, query: route.query, params: route.params, };
    router.push({ name: 'reload', query: { targetRoute: JSON.stringify(currentRoute) } }); 
  };

const cancel=async(order,cancel_flag,index)=>{


    if(cancel_flag=='C'){
        cancel_type.value='P';
    }
   else{
        cancel_type.value='F';
    }
  cancelledTransactionIds.value={};

  if(btn_disabled.value){
    document.getElementById(btn_disabled.value).disabled = false;
  }
  var btn_id='cancel_refund_btn_'+index;
  document.getElementById(btn_id).disabled = true; 

  btn_disabled.value=btn_id;

  let otp_message_id=uuidv4();
    document.getElementById('otp_message_id').value=otp_message_id;
   
     
        await sendotp(otp_message_id,order,'cancel_order');

        window.toast.success('otp sent to admin')


  cancelledTransactionIds.value[order] = `Transaction ${order} `;
  
  //console.log(cancelledTransactionIds.value);
  
  //transcation_cancel(id);
}

const verify_otp =async(id,cancel_flag) =>{


  try{
let otp_conf=await verify_otp_backend(document.getElementById('otp_message_id').value,
                          id,
                          'cancel_order',
                          document.getElementById('otp').value);

                        

    if(otp_conf=='ok'){
      init_cancel.value=true;
      if(cancel_flag=='C'){
  //document.getElementById('cancel_type').value='P';
  partial_cancel.value=true;
  }
  }
  else{
    window.toast.error('wrong otp');
  }
}
  catch(error){
    window.toast.error('Invalid Otp');
  }

}
// Fetch initial data on component mount
onMounted( async() => {
  if (authStore.token) {
    user_type.value=authStore.user_type;
  
    await get_staff();
    await fetchTransactions();

  }

});

async function get_staff() {
  const staffList=await getstaff();

  staffData.value = staffList; 
  
  
}

const filterTransactions = (status) => {
  filterStatus.value = status;
  fetchTransactions();
};

const show_hide_partial= ()=>{ 
  
  if(cancel_type.value=='F'){
    partial_cancel.value=false;
  }
  else{
    partial_cancel.value=true;
  }
}
  const revert= (id)=>{


  delete cancelledTransactionIds.value[id];
  

}


</script>



<template>
  <input type="hidden" value="" id="otp_message_id">
  <div class="template_structure mt-4">
   
    <h5 class="mb-4">Recent Orders</h5>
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
    <div style="display: flex; justify-content: flex-end; width: 100%;">
      <div class="input-group" style="flex: 1; flex-wrap: wrap;">
        
        <span class="input-group-text fw-bold">
          Filter <i class="fa-solid fa-filter ms-2 text-secondary"></i>
        </span>
        <input type="text" class="comwidth" v-model="search_orderid" placeholder="By Order ID">
        <input type="text" class="comwidth" v-model="mukafa_no" placeholder="By Mukafa No">

        <select v-model="selectedStaff" class="comwidth">
          <option value="#" selected>Select Store</option>
          <option v-for="(staff, index) in staffData" :key="index" :value="staff.id">
            {{ staff.name }}---{{ staff.email }}
          </option>
        </select>

        <span class="input-group-text fw-bold">
          Order Date <i class="fa fa-calendar ms-2 text-secondary"></i>
        </span>
        <input type="date" v-model="from_date" class="comwidth" @change="fetchTransactions()">
        <input type="date" v-model="to_date" class="comwidth" @change="fetchTransactions()">

        <!-- Buttons in a separate flex container aligned right -->
        <div style="margin-left: auto; display: flex; gap: 5px;">
          <button v-if="user_type=='partner'" class="btn btn-success text-white" @click="exportCsv()">Export Csv <i class="fa-solid fa-download"></i></button>
          <button class="btn btn-warning text-white" @click="reset_params()">Reset <i class="fa fa-refresh" aria-hidden="true"></i>
</button>
        </div>

      </div>
    </div>
  </th>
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
            :class="{ active: filterStatus === 'completed' }"
            @click="filterTransactions('completed')"
          >
            Completed
          </button>
          <button
            class="btn btn-light me-1"
            :class="{ active: filterStatus === 'pending' }"
            @click="filterTransactions('pending')"
          >
            Pending
          </button>
         <!-- <button
            class="btn btn-light me-1"
            :class="{ active: filterStatus === 'cancelled' }"
            @click="filterTransactions('cancelled')"
          >
            Cancelled
          </button>
          <button
            class="btn btn-light me-1"
            :class="{ active: filterStatus === 'refunded' }"
            @click="filterTransactions('refunded')"
          >
          Refunded
          </button>-->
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
            <option value="100">100 Records</option>
            <option value="500">500 Records</option>
          </select>
          
        </div>
      </th>
    </tr>
    <!-- Table Headers Row -->
    <tr>
      <th>S.no</th>
      <th>Order Id</th>
      <th v-if="user_type=='partner'">Store</th>
      <th>Mukafa No.</th>
      <th>Date</th>
      <th>Purchase Amt</th>
      <th>Mukafa Pts</th>
      <th>Redeemed Pts</th> 
      <th>Mukafa Benefits</th>    
      <th>Status</th>
    </tr>
  </thead>
      <tbody>
        <template v-for="(transaction, index) in transactions" :key="transaction.id">
                    <tr>
                      <td>{{ (index + 1)}}</td>
                        <td style="text-align: left;">{{ transaction.note }}</td>
                        <td style="text-align: left; " v-if="user_type=='partner'">{{ transaction.staff.name }}</td>
                        <td style="text-align: left;">{{ transaction.member.unique_identifier }}</td>
                        <td>{{ transaction.create_date }}</td>
                        <td style="text-align: right;">{{ transaction.purchase_amount }}</td>
                        <td style="text-align: right;">{{ transaction.points_received }}</td>
                        <td style="text-align: right;">{{ transaction.redeemed_points  }}</td>
                       <td style="text-align: right;">
                          {{ transaction.tran_id_tier_change_bonus 
                              ? transaction.Tier_change_Bonus 
                              : transaction.tran_id_welcome_bonus 
                                ? transaction.Welcome_Bonus 
                                : '' }}
                        </td>
                        <td v-if="transaction.status=='pending' && user_type=='partner' ">
                            <button @click="cancel(transaction.note,transaction.cancel_flag,index)" class="btn btn-danger" :id="'cancel_refund_btn_' + index">Cancel / Refund</button>
                        </td>
                        <td v-else> {{transaction.status }}</td>
                        
                      </tr>
                    <tr v-if="cancelledTransactionIds[transaction.note]">
                      <td colspan="9"  v-if="!init_cancel">
                        <div class="card p-4">
        <!-- Everything in a flex row -->
        <div class="d-flex justify-content-between align-items-center mb-3">
          <p class="mb-0 me-3">Are you sure you want to cancel Order <b> #{{ transaction.note }} </b></p>

            <!-- OTP input field and Submit button aligned on the same line -->
            <div class="d-flex align-items-center me-3">
              
                <label for="otp" class="form-label mb-0 me-2">Enter OTP</label>
                <input type="text" class="form-control"  id="otp" placeholder="Enter OTP" style="width: 100px !important;">
                <button @click="verify_otp(transaction.note,transaction.cancel_flag)" class="btn btn-success ms-2">Verify Otp</button>
              </div>
            
            </div>
            </div>
                      </td>
                      <td colspan="9"  v-if="init_cancel">
    <div class="card p-4">
        <!-- Everything in a flex row -->
        <div class="d-flex justify-content-between align-items-center mb-3">
            <p class="mb-0 me-3">Order #{{ transaction.note }}?</p>

           

            <div class="d-flex align-items-center">
                <label for="otp" class="form-label mb-0 me-2">Cancellation Type</label>
                <select class="form-control" v-model="cancel_type" @change="show_hide_partial()" 
                style="width: 150px !important;">
                  <option value="F" v-if="transaction.cancel_flag!='C'" >Full</option>
                  <option value="P" >Partial</option>

                </select>
            </div>

            <div class="d-flex align-items-center" v-if="partial_cancel">
                <label for="otp" class="form-label mb-0 me-2">Enter Amount</label>
                <input type="text" value="" id="partial_amount">
            </div>

            

            <div class="d-flex align-items-center">
                <label for="Remarks" class="form-label mb-0 me-2">Remarks:</label>
                <input type="textarea"    class="form-control" v-model="remarks" placeholder="Enter Remarks" 
                style="width: 250px !important;height: 100px;">
            </div>

            <!-- Submit and Close buttons -->
            <button @click="transcation_cancel(transaction.note)" class="btn btn-danger ms-2">Submit</button>
            <button @click="revert(transaction.id)" class="btn btn-success ms-2">Close</button>
        </div>
    </div>
</td>

</tr>




<tr v-if="showcancelled[transaction.note]">

                      <td colspan="9">
    <div class="card p-4">
        <!-- Everything in a flex row -->
        <div class="d-flex justify-content-between align-items-center mb-3">
          <table class="table table-bordered" style="max-width: 700px; margin: auto;">
            <thead>
              <tr><th colspan="5" style="text-align: center;">Transaction Cancelled</th></tr>
            
            </thead>
            <tbody>
              <tr>
               
                <td>Reference no {{ cancel_tran_id }}</td>
                <td>Transaction cancelled {{ transaction.id }}</td>
                <td>Remarks {{ cancel_remarks }}</td>
                <td>Points Cancelled {{ cancel_points }}</td>
                <td>Balance {{ balance_after_cancel }}</td>

          
              </tr>
            </tbody>

          </table>
                  

        </div>
    </div>
</td>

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
  font-size: 14px;
}
.btn.active {
    background-color: #007bff; /* Bootstrap primary blue */
    color: #fff; /* White text */
    border-color: #007bff; /* Optional: Match border with background */
  }
.comclass{
  height: 30px;
 
}
.comwidth{
  width: 150px;
  border: 1px solid black;
}  
</style>
