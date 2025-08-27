<script setup>
import { useAuthStore } from '@/store/authStore';
const authStore = useAuthStore();
import { ref,onMounted } from 'vue';

const login_mode=ref('');
const partnerallowed = ref(['partner']);
//const staffallowed = ref(['staff']);
const staffallowed = ref(['staff']);
const partnerStaffAllowed = ref(['partner','staff']);

onMounted(async () => {
 login_mode.value=authStore.user_type;
});


/*
 import { useRoute } from "vue-router";
 const route = useRoute();

 const isActive = (path) => route.path === path;
 */ 
 </script>

<template>
    <div class="sidebar">
    <div class="heading">
        <div class="p-3">
            <span class="big-text">Mukafa</span> <span class="small-text">Loyalty Program</span>
        </div>
    
  </div>
  
      <ul class="nav flex-column">
        <li class="nav-item mt-4" v-if="partnerStaffAllowed.includes(login_mode)">
          <router-link class="nav-link" :to="{ name: 'Dashboard' }">Dashboard</router-link>
        </li>
        <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)"> 
        <router-link class="nav-link" 
               :to="{ name: 'settings_addmember' }">Register Customer</router-link>
              </li>

              
              <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)">
          <router-link class="nav-link"
            :to="{ name: 'addPurchase' }">Add Purchase</router-link>
        </li>

             <!-- <li class="nav-item" v-if="partnerallowed.includes(login_mode)">
          <router-link class="nav-link"
            :to="{ name: 'issue_points' }">Issue Points</router-link>
        </li>-->

        <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)">
          <router-link class="nav-link"
           :to="{ name: 'redumption' }">Redemption</router-link>
        </li>

        <!--
        <li class="nav-item" v-if="partnerallowed.includes(login_mode)">
          <router-link class="nav-link"
            :to="{ name: 'return' }">Cancellation / Return</router-link>
        </li>
        -->
        <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)">
          <router-link class="nav-link"
            :to="{ name: 'order_cancel' }">Orders</router-link>
        </li>

        <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)">
          <router-link class="nav-link"
            :to="{ name: 'verify_mobile' }">Find User (Mobile)</router-link>
        </li>

        <!--
        
        <li class="nav-item" v-if="partnerallowed.includes(login_mode)">
          <router-link class="nav-link"
            :to="{ name: 'cancel_completed' }">Cancel Completed Orders</router-link>
        </li>
        
-->
        <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)">
          <a
            class="nav-link dropdown-toggle"
            href="#coupon"
            data-bs-toggle="collapse"
            aria-expanded="false"
            aria-controls="coupon"
          >
            Coupon Module
          </a>
          <div class="collapse" id="coupon">
            <ul class="list-unstyled ps-3">
             <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'coupon_creation' }">Prepaid Card Creation</router-link>
              </li>
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'export_coupons' }">Export_coupons</router-link>
              </li>
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'coupon_issue' }">Prepaid Card Issue</router-link>
              </li>
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'reassign_coupons' }">Store Transfer</router-link>
              </li>
           
              
                 <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)">
                    <a
                      class="nav-link dropdown-toggle"
                      href="#coupon_reports"
                      data-bs-toggle="collapse"
                      aria-expanded="false"
                      aria-controls="coupon"
                    >
                      Prepaid Card Reports
                    </a>
                    <div class="collapse" id="coupon_reports">
                      <ul class="list-unstyled ps-3">
                        <li v-if="partnerallowed.includes(login_mode)">
                          <router-link class="nav-link" 
                          :to="{ name: 'coupon_report' }">Prepaid Card Report</router-link>
                        </li>
                        
                        
                      </ul>
                    </div>
                  </li>

                   <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'card_creation' }">Settings</router-link>
              </li>

   
              <!--  -->
              <li v-if="staffallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'list_coupons' }">List Coupons</router-link>
              </li>
              <li v-if="staffallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'redeem_coupons' }">Redeem Coupons</router-link>
              </li>

              
              
            </ul> 
          </div>
        </li>


        <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)">
          <a
            class="nav-link dropdown-toggle"
            href="#reports"
            data-bs-toggle="collapse"
            aria-expanded="false"
            aria-controls="reports"
          >
            Reports
          </a>
          <div class="collapse" id="reports">
            <ul class="list-unstyled ps-3">
              
             <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
               :to="{ name: 'otp_reoort' }">Otp Report</router-link>
              </li>

              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
               :to="{ name: 'magento_log_reoort' }">Magento Log Report</router-link>
              </li>

              
              <li v-if="partnerStaffAllowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'report_transactions' }">Transactions</router-link>
              </li>
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
               :to="{ name: 'report_refunds' }">Refunds</router-link>
              </li>
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                :to="{ name: 'report_cancel' }">Cancellation</router-link>
              </li>
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
              :to="{ name: 'report_settle' }">Settlements</router-link>
              </li>
            </ul>
          </div>
        </li>
        

        <li class="nav-item" v-if="partnerStaffAllowed.includes(login_mode)">
          <a
            class="nav-link dropdown-toggle"
            href="#settings"
            data-bs-toggle="collapse"
            aria-expanded="false"
            aria-controls="settings"
          >
            Settings
          </a>
          <div class="collapse" id="settings">
            <ul class="list-unstyled ps-3">
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'settings_addstaff' }">Add Staff</router-link>
              </li>

              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'alertSettings' }">Alerts Settings</router-link>
              </li>


              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'api_keys' }">Integrations</router-link>
              </li>

              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'return_period' }">Return Period</router-link>
              </li>

              <li v-if="partnerStaffAllowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'profile' }">Profile</router-link>
              </li>

              <li v-if="partnerStaffAllowed.includes(login_mode)">
                <router-link class="nav-link" 
                 :to="{ name: 'update_password' }">Update Password</router-link>
              </li>

              
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
               :to="{ name: 'settings_bankaccounts' }">Bank Accounts</router-link>
              </li>
              <li v-if="partnerallowed.includes(login_mode)">
                <router-link class="nav-link" 
               :to="{ name: 'RefundSetting' }">Refund Setting</router-link>
              </li>
              
            </ul>
          </div>
        </li>

      </ul>
    </div>
  </template>
  
  <style scoped>
.heading {
  color: #c93062;
  background-color: #fbebec;
  height: 60px;
}
.heading .big-text {
  font-size: 20px;
  font-weight: 900;
}
.heading .small-text {
  font-size: 14px;
  font-weight: 600;
}

.sidebar {
  height: auto;
  min-height: 100vh;
  width: 250px;
  background-color: #ecf0fb;
  border-right: 1px solid #d3d8e8;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.sidebar h4 {
  margin: 0;
  font-weight: bold;
  color: #3752ad;
  border-bottom: 1px solid #d3d8e8;
}

.nav-link {
  color: #3752ad;
  font-weight: bold;
  padding: 10px 20px;
  border-radius: 0;
  display: block;
  text-decoration: none;
  transition: background-color 0.3s, color 0.3s;
}

.nav-link:hover {
  background-color: #3752ad;
  color: #ffffff !important;
  font-weight: bold;
}

/* Highlight active router links */
.nav-link.router-link-active,
.nav-link.router-link-exact-active {
  background-color: #3752ad;
  color: white !important;
  font-weight: bold;
}

.nav-item {
  margin: 0;
  padding: 0;
}

.nav-item .collapse .nav-link {
  padding-left: 40px;
}
</style>
