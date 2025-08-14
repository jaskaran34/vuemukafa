<script setup>
import { ref } from 'vue';

import coupon_logic from '@/composables/coupon.js'
const { findcoupon,redeem_coupon,all_transactions } = coupon_logic()

const ini = ref(true);
const coupon_code = ref('946-557-265-612');
const otp = ref(false);
const transactions = ref(false);
const phone_no = ref('');
const user_otp=ref('');

const order_no = ref('');
const order_amt=ref('');



const coupon_data=ref({});
const history = ref([]);

const report=ref({
  order_no:'',
  amount_redeemed:'',
  display:false,
  balance_remaining:''
});

const errors = ref({
  coupon: '',
  otp:'',
  order_no:'',
  order_amt:'',
  redemption:''
 
});

const coupon_details=ref(false)

const verify_otp = async () => {

    if(user_otp.value){
     const obj={
        coupon_code:coupon_data.value.code
      }
       const result_history=await all_transactions(obj);
       history.value=result_history.data
        ini.value=false;
        otp.value=false;
       coupon_details.value=true;
       transactions.value=true;
    }
}
const find_coupon = async () => {
 
   
try{
     const obj={
      'code': coupon_code.value,
      "customer_phone": "+917889481714",
      "integration": "mukafa_admin"
    }
    const result = await findcoupon(obj);
     console.log(result);
    if(result.status){
      coupon_data.value=result.data;
      phone_no.value=result.data.customer_phone

      console.log(coupon_data.value);
      otp.value = true;
    }
    else{
        errors.value.coupon = 'Coupon not redeemable. Status: '+ result.data.status;  
    }
        
  } catch (error) {
    errors.value.coupon = 'An error occurred while fetching coupon data.';  
  }
};

const redeemCoupon = async () => {
 
   
try{
     const obj={
      'coupon_code': coupon_code.value,
      'order_no':order_no.value,
      'amount':order_amt.value
    }
    const result = await redeem_coupon(obj);
     report.value.order_no=result.order_no;
     report.value.amount_redeemed=result.amount_redeemed;
     report.value.balance_remaining=result.balance_remaining;
     report.value.display=true;

   
   // console.log(result);

    

   // console.log(member.value.phone);
  } catch (error) {
    errors.value.redemption = 'An error occurred';  
  }
};


</script>
<template>
    <div v-if="ini" class="profile-container mt-3">
      <form @submit.prevent="find_coupon">
        <div class="form-row mb-3">
          <label for="profilename" class="col-sm-2 col-form-label">Coupon Code:</label>
          <div class="col-sm-10">
  
            <input
              type="text" v-model="coupon_code"
              class="form-control"
            />
            <span v-if="errors.coupon" class="text-danger">{{ errors.coupon }}</span>
          </div>
        </div>
        <button type="submit" id="enterbtn" class="btn btn-primary">Enter</button>
        
      </form>
      
    </div>
    <div v-if="otp" class="profile-container mt-2">
    <form @submit.prevent="verify_otp">
      <div class="form-row mb-3">

        <p>Otp Sent to: {{ phone_no }} </p>

        
      </div>
      <div class="form-row mb-3">
        <label for="profilename" class="col-sm-2 col-form-label">Enter Otp:</label>
        <div class="col-sm-10">
          <input
          value=""
            type="text"
           v-model="user_otp"
            class="form-control"
          />
          <span v-if="errors.otp" class="text-danger">{{ errors.otp }}</span>
        </div>
      </div>
      <button type="submit" class="btn btn-info">Verify</button>

      
    </form>
  </div>

  <div v-if="coupon_details" class="profile-container mt-2">
    
    <div class="form-row mb-3">
        <table class="table table-bordered" style="max-width: 800px; margin: auto;">
    <thead>
        <!-- Title Row -->
        <tr class="bg-primary text-white">
            <th colspan="7" class="text-center">
                Coupon Details
            </th>
        </tr>
        <!-- Column Header Row -->
        <tr class="bg-light text-dark">
            <th>Serial No</th>
            <th>Code</th>
            <th>Denomination</th>
            <th>Customer Mobile</th>
            <th>Issued to Customer at</th>
            <th>Balance</th>
            
        </tr>
    </thead>
    <tbody>
        <!-- Data Row -->
        <tr>
            <td>{{ coupon_data.serial_no }}</td>
            <td>{{ coupon_data.code }}</td>
            <td style="text-align: right;">{{ coupon_data.denomination }}</td>
            <td>{{ coupon_data.customer_phone }}</td>
            <td>{{ coupon_data.customer_issue_time }}</td>
            <td style="text-align: right;">{{ coupon_data.balance }}</td>
        </tr>
    </tbody>
</table>

      </div>

<form @submit.prevent="redeemCoupon">

      
    
      <div class="form-row mb-3">
        <label for="profilename" class="col-sm-2 col-form-label">Order Number:</label>
        <div class="col-sm-10">
          <input
            type="text"
            v-model="order_no"
            class="form-control"
          />
          <span v-if="errors.order_no" class="text-danger">{{ errors.order_no }}</span>
        </div>
      </div>

      <div class="form-row mb-3">
        <label for="Points" class="col-sm-6 col-form-label label_points" >
          Available Points  {{ coupon_data.balance }} QAR
        </label>
    
      </div>

      <div class="form-row mb-3">
        <label for="profilename" class="col-sm-2 col-form-label">Amount:</label>
        <div class="col-sm-10">
          <input
            type="text"
            v-model="order_amt"
            class="form-control"
          />
          <span v-if="errors.mukafa_points" class="text-danger">{{ errors.order_amt }}</span>
        </div>
      </div>
      <button type="submit" class="btn btn-success">Redeem</button>

      

      
    </form>
    <span v-if="errors.redemption" class="text-danger">{{ errors.redemption }}</span>
</div>

<div v-if="report.display" class="profile-container mt-2">
    
    <div class="form-row mt-3">
      <table class="table table-bordered" style="max-width: 800px; margin: auto;">
        <thead>
          <tr>
      <th colspan="4">Transaction Details</th>
    </tr>  
    <tr>
      <th>Order No</th>
      <th>Amount</th>
      <th>Balance Remaining</th>
    </tr>
    </thead>
    
  

    <tbody>
      <tr>
      <td>{{ report.order_no }}</td>
      <td>{{ report.amount_redeemed }}</td>
      <td>{{ report.balance_remaining }}</td>
     

      
    </tr>
    </tbody>
   </table>
        
      </div>

  </div>

<div v-if="transactions" class="profile-container mt-2">
    
    <div class="form-row mt-3">
      <table class="table table-bordered" style="overflow-x: auto;">
        <thead>
        <tr>
          <th colspan="11" style="text-align: center;">Recent History</th>
    </tr>
        <tr>
          <th>S.no</th>  
          <th>Order No</th>
          <th>Type</th>
          <th>Amount</th>
          <th>Remaining Balance</th>
          <th>Date</th>
          
        </tr>
      </thead>
      <tbody>
        <tr v-for="(history,index_id) in history" :key="history.id">
          <td>{{ index_id + 1 }}</td>
          <td >{{ history.order_no }}</td>
          <td>Debit</td>
          <td>{{ history.amount_redeemed }}</td>
          <td>{{ history.balance_remaining }}</td>
          <td>{{ history.created_at }}</td>
          </tr>
      </tbody>
    </table>
 
        
      </div>

  </div>

  
</template>

<style scoped>
/* Styling the profile form */
.profile-container {
  background-color: white;
  padding: 30px;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
.label_points{
    color: red;
}
</style>