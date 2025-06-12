
import axios from 'axios';
//import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';

export default function coupon_logic(){

    //const router = useRouter();
    const authStore = useAuthStore();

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
  
       console.log(res.data);

        
        }
        catch (error) {
            console.error("Login error:", error);
      }
    }

    

    const getVerifiersDetails= async () => {

      let   url =`${authStore.baseURL}/${authStore.user_type}/coupon-verifiers`;

      let res = await axios.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      return res.data.data
    }

    return {
        coupon_verifiers,
        getVerifiersDetails,
        create_coupons
      };
}