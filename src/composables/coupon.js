
import axios from 'axios';
//import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';

export default function coupon_logic(){

    //const router = useRouter();
    const authStore = useAuthStore();



    ///post apis

  



    const all_transactions = async(data) => {
        console.log(data);
    let   url =`${authStore.baseURL}/${authStore.user_type}/coupon-transactions`;

    try {
    let res = await axios.post(url,data,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        }); 
       
        return res.data.data

  } catch (error) {
    console.error(error)
  
  }
   
}

    const findcoupon = async(data) => {
    let   url =`${authStore.baseURL}/${authStore.user_type}/find-coupon`;

    try {
    let res = await axios.post(url,data,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });

        return res.data

  } catch (error) {
    console.error(error)
  
  }
   
}

const redeem_coupon = async(data) => {
    let   url =`${authStore.baseURL}/${authStore.user_type}/redeem-coupon`;

    try {
    let res = await axios.post(url,data,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });

        return res.data

  } catch (error) {
    console.error(error)
  
  }
   
}
   const create_coupons = async(data) => {
    let   url =`${authStore.baseURL}/${authStore.user_type}/coupons`;

    try {
    let res = await axios.post(url,data,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });

        return res.data

  } catch (error) {
    console.error(error)
  
  }
   
}
    const coupon_verifiers = async (data) => {

     
        const payload= {
            'phone': data.phone,
            'full_name': data.fullName,
            'role':data.role,
        }
         
      let   url =`${authStore.baseURL}/${authStore.user_type}/coupon-verifiers`;

      
      try {
        let res = await axios.post(url,payload,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  
       return res;

        
        }
        catch (error) {
            console.error("Login error:", error);
      }
    }

    const assign_coupons = async (data) => {

        console.log(data);
      let   url =`${authStore.baseURL}/${authStore.user_type}/assign-coupons`;

      
      try {
        let res = await axios.post(url,data,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  
       console.log(res.data);

        
        }
        catch (error) {
            console.error("Login error:", error);
      }
    }

    const save_issue_coupons = async (data) => {

       
      let   url =`${authStore.baseURL}/${authStore.user_type}/coupons_issue`;

      
      try {
        let res = await axios.post(url,data,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  
       console.log(res.data);

        
        }
        catch (error) {
            console.error("Login error:", error);
      }
    }

    

 //////get apis   

    const getVerifiersDetails= async () => {

      let   url =`${authStore.baseURL}/${authStore.user_type}/coupon-verifiers`;

      let res = await axios.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      return res.data.data
    }

    const coupons_get= async(pageurl = null,params)=>{

  if (pageurl && pageurl.includes('http://dev-mukafa.js.qa/api/en-us/v1')) {
    pageurl = pageurl.replace('http://dev-mukafa.js.qa/api/en-us/v1', authStore.baseURL);
  }
  let baseUrl =`${authStore.baseURL}/${authStore.user_type}/coupons`;
  const url = pageurl ||`${baseUrl}?${params.toString()}`;
  //let url =`${authStore.baseURL}/partner/member/get/all`;
  //console.log(url);

  let res = await axios.get(url,{
    headers: {
      Authorization: `Bearer ${authStore.token}`
    }
  });
  //console.log(res.data);

  if(res.status==200){
   // console.log(res.data);
    return res;
  }

}


const fetch_coupons = async (filters = {}) => {
  const url = `${authStore.baseURL}/${authStore.user_type}/coupons`;

  const res = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${authStore.token}`
    },
    params: filters 
  });

  return res;
};
    
const fetch_by_batch = async (filters = {}) => {
  const url = `${authStore.baseURL}/${authStore.user_type}/coupon-batches`;

  const res = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${authStore.token}`
    },
    params: filters  // ✅ Send filters as query params
  });

  return res;
};
    

    return {
        coupon_verifiers,
        getVerifiersDetails,
        create_coupons,
        fetch_coupons,
        fetch_by_batch,
        save_issue_coupons,
        assign_coupons,
        findcoupon,
        redeem_coupon,
        all_transactions,
        coupons_get
      };
}