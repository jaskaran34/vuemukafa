
import securedApi from '@/utils/securedApi';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';

export default function login_code(){

    const router = useRouter();
    const authStore = useAuthStore();


    const getsuperadminstaff= async()=>{
      try{
      let url =`${authStore.baseURL}/partner/super/staff`;
      let res = await securedApi.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      
      if(res.status==200){
        return res.data;
      }
      else{
        return "Error";
      }
    }catch(error){
      
      return "Error";
    }
      
    }

    const redeempoints= async(order_amt,order_no,memberuid,carduid)=>{
      try{
         let setstaffid;
              if(authStore.user_type=='partner'){

               let getstaffid= await getsuperadminstaff();
               if(getstaffid=='Error'){
                throw new Error('No Superadmin Staff Added');
               }
               setstaffid=getstaffid.id;
              }
              else if(authStore.user_type=='staff'){
                setstaffid=authStore.user.id.toString();
              }
                
        let url =`${authStore.baseURL}/${authStore.user_type}/cards/${carduid}/${memberuid}/transactions/points/redeem`;
        let pts= parseInt(order_amt)* 100;
      let  obj={
        points:pts,
        order_id:order_no,
        integration_id:setstaffid
      }

      //console.log(obj);
      console.log(url);
      let res = await securedApi.post(url,obj,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      if(res.status==201){
        
        return res.data;
      }
      else{
        throw new Error('Error to Add Transaction');
      }
    }catch (error) {
      if (error.response?.status === 422) {
        // Extract validation error messages
        const validationErrors = error.response.data.errors;
        const errorMessages = Object.values(validationErrors).flat().join(', ');
        throw new Error(errorMessages || 'Validation error occurred');
      }
      if (error.response?.status === 404) {
        // Extract validation error messages
        const validationErrors = error.response.data.errors;
        const errorMessages = Object.values(validationErrors).flat().join(', ');
        throw new Error(errorMessages || 'Validation error occurred');
      }
      throw new Error(error?.response?.data?.message || error.message || 'Network error');
    }
  
  
    }
    const addtransaction = async(order_amt,order_no,memberuid,carduid)=>{

      try{
      let setstaffid;
              if(authStore.user_type=='partner'){

               let getstaffid= await getsuperadminstaff();
               if(getstaffid=='Error'){
                throw new Error('No Superadmin Staff Added');
               }
               setstaffid=getstaffid.id;
              }
              else if(authStore.user_type=='staff'){
                setstaffid=authStore.user.id.toString();
              }

      let url =`${authStore.baseURL}/${authStore.user_type}/cards/${carduid}/${memberuid}/transactions/purchases`;
    let  obj={
        purchase_amount:order_amt,
        order_id:order_no,
        integration_id:setstaffid
    }
   
    let res = await securedApi.post(url,obj,{
      headers: {
        Authorization: `Bearer ${authStore.token}`
      }
    });
    console.log(res.data);
    if(res.status==201){
      return res.data;
    }
    else{
      throw new Error('Error to Add Transaction');
    }
  }catch (error) {
    if (error.response?.status === 422) {
      // Extract validation error messages
      const validationErrors = error.response.data.errors;
      const errorMessages = Object.values(validationErrors).flat().join(', ');
      throw new Error(errorMessages || 'Validation error occurred');
    }
    if (error.response?.status === 404) {
      // Extract validation error messages
      const validationErrors = error.response.data.errors;
      const errorMessages = Object.values(validationErrors).flat().join(', ');
      throw new Error(errorMessages || 'Validation error occurred');
    }
    throw new Error(error?.response?.data?.message || error.message || 'Network error');
  }


    }


    const findmember = async (memberuid) => {
      try {
        let url = `${authStore.baseURL}/${authStore.user_type}/member/${memberuid}`;
        let res = await securedApi.get(url, {
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
    
        if (res.status === 200) {
          return res.data;
        } else {
          throw new Error('Failed to find member');
        }
      } catch (error) {
        throw new Error(error?.response?.data?.message || error.message || 'Network error');
      }
    };
    

    const member_tran_history = async (memberuid) => {
      try {
        let url = `${authStore.baseURL}/${authStore.user_type}/transaction/member/${memberuid}`;
        let res = await securedApi.get(url, {
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
    
        if (res.status === 200) {
         //console.log(res.data);
          return res.data.data;
        } else {
          throw new Error('Failed to find member');
        }
      } catch (error) {
        throw new Error(error?.response?.data?.message || error.message || 'Network error');
      }
    };

    const verify_otp_backend= async (message_id,mukafa_no,request_type,otp) => {

      try {
        let url = `${authStore.baseURL}/${authStore.user_type}/verify_otp/${message_id}/${mukafa_no}/${request_type}/${otp}`;
      
        let res = await securedApi.get(url, {
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
      // console.log(res.data);
        if (res.status === 200) {
         
          return res.data.message;
        } else {
          throw new Error('Failed to find member');
        }
      } catch (error) {
        throw new Error(error?.response?.data?.message || error.message || 'Network error');
      }
    
    };

    const sendotp = async (message_id,identity,request_type) => {
    
      try {
        let url = `${authStore.baseURL}/${authStore.user_type}/otp/${message_id}/${identity}/${request_type}`;
        let res = await securedApi.get(url, {
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
        //console.log(res.data);
        if (res.status === 200) {
         
          return res.data;
        } else {
          throw new Error('Failed to find member');
        }
      } catch (error) {
        throw new Error(error?.response?.data?.message || error.message || 'Network error');
      }
    };

    

const all_members= async(pageurl = null,params)=>{

  if (pageurl && pageurl.includes('http://dev-mukafa.js.qa/api/en-us/v1')) {
    pageurl = pageurl.replace('http://dev-mukafa.js.qa/api/en-us/v1', authStore.baseURL);
  }
  let baseUrl =`${authStore.baseURL}/${authStore.user_type}/member/get/all`;
  const url = pageurl ||`${baseUrl}?${params.toString()}`;
  //let url =`${authStore.baseURL}/partner/member/get/all`;
  //console.log(url);

  let res = await securedApi.get(url,{
    headers: {
      Authorization: `Bearer ${authStore.token}`
    }
  });
  //console.log(res.data);

  if(res.status==200){
   // console.log(res.data);
    return res.data;
  }

}



    const getstaff = async()=>{
      let url =`${authStore.baseURL}/partner/staff`;

        let res = await securedApi.get(url,{
            headers: {
              Authorization: `Bearer ${authStore.token}`
            }
          });

          if(res.status==200){
            return res.data;
          }
    }
    

    const Partner_Add_Staff =async(user)=>{

try{

let obj={
        "name":user.staffname,
        "email":user.staffemail,
        "password":user.staffpassword,
        "staff_type":user.stafftype
      }

if(obj.staff_type=="1"){
let getstaffid= await getsuperadminstaff();

if(getstaffid!="Error"){

  throw new Error('Superadmin Staff Already exist. Email: '+ getstaffid.email);
}
}
      let url =`${authStore.baseURL}/partner/register/staff`;

        let res = await securedApi.post(url,obj,{
            headers: {
              Authorization: `Bearer ${authStore.token}`
            }
          });

          if(res.status==201){
          
          window.toast.success('Staff Added');
          }
          else{
            throw new Error('Error:'+ res.status);
          }

        
        }
        catch(error){
          throw new Error(error?.response?.data?.message || error.message || 'Network error');
        }
    }
    

    const updateuser = async(user)=>{

      let obj={
        "name":user.profilename,
        "email":user.profileemail,
        "phone":user.profilephone,
        "profilephone_prefix":user.profilephone_prefix
      }

      let url =`${authStore.baseURL}/${authStore.user_type}`;

        let res = await securedApi.put(url,obj,{
            headers: {
              Authorization: `Bearer ${authStore.token}`
            }
          });

          if(res.status==200){
          await getUser(authStore.token);
          window.toast.success('updated');
          }
          //console.log(res);
    }


    const returnUser = async()=>{
      //console.log(authStore.token);
      await getUser(authStore.token);
      let user=authStore.user;
      return user;
    }

    const logoutUser= async ()=>{

      let url =`${authStore.baseURL}/${authStore.user_type}/logout`;
      
      //console.log(authStore.token);
      
      try {
      let res = await securedApi.post(url,{},{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      
     // console.log(res);
      
      if(res.status==200){
       await authStore.logout();
        await router.push({name: 'userLogin'});
      }
      else{
        console.log('Error Response code='+ res.status);
      }

      
      }
      catch (error) {

          console.error("error:", error);
        //await  authStore.logout();
        //await router.push({name: 'userLogin'});
         
      }

      
        
    }

    

    const cancel_order = async (id, data) => {
      try {
        const url = `${authStore.baseURL}/partner/orders/${id}`;
        
        const res = await securedApi.delete(url, {
          data: data,
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        console.log(res);
    
        if (res.status === 200) {
          return res.data; // Successful response
        } else {
          throw new Error('Unexpected status: ' + res.status);
        }
      } catch (error) {
        if (error.response) {
          // Throw the error message from the backend or fallback to a default message
          throw new Error(error.response.data?.Error || 'Request failed with status ' + error.response.status);
        } else {
          // Throw the general error message if no response exists (e.g., network error)
          throw new Error(error.message || 'Network error');
        }
      }
    };

    const cancel_transaction = async (id, data) => {
      try {
        const url = `${authStore.baseURL}/partner/transactions/${id}`;
        
        const res = await securedApi.delete(url, {
          data: data,
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        console.log(res);
    
        if (res.status === 200) {
          return res.data; // Successful response
        } else {
          throw new Error('Unexpected status: ' + res.status);
        }
      } catch (error) {
        if (error.response) {
          // Throw the error message from the backend or fallback to a default message
          throw new Error(error.response.data?.Error || 'Request failed with status ' + error.response.status);
        } else {
          // Throw the general error message if no response exists (e.g., network error)
          throw new Error(error.message || 'Network error');
        }
      }
    };
    
    
    const alltransactions= async (pageurl = null,params) =>{
      try {
        //console.log(params.toString());
        let baseUrl =`${authStore.baseURL}/${authStore.user_type}/transactions`;
        if(pageurl){
          //console.log(url);console.log(params);
        }
        const url = pageurl ||`${baseUrl}?${params.toString()}`;
       // console.log(url);
        let res = await securedApi.get(url, {
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
    

        if (res.status === 200) {
         
          //console.log(res);
          return res;
        } else {
          throw new Error('Failed to find member');
        }
      } catch (error) {
        throw new Error(error?.response?.data?.message || error.message || 'Network error');
      }
    }



    const allorders= async (pageurl = null,params) =>{
      try {
        //console.log(params.toString());
        let baseUrl =`${authStore.baseURL}/${authStore.user_type}/orders`;
        if(pageurl){
          //console.log(url);console.log(params);
        }
        const url = pageurl ||`${baseUrl}?${params.toString()}`;
       // console.log(url);
        let res = await securedApi.get(url, {
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
    

        if (res.status === 200) {
         
          //console.log(res);
          return res;
        } else {
          throw new Error('Failed to find member');
        }
      } catch (error) {
        throw new Error(error?.response?.data?.message || error.message || 'Network error');
      }
    }



    const register_member= async(member)=>{
      let url =`${authStore.baseURL}/${authStore.user_type}/register`;

      //console.log(url);
      //console.log(authStore.user);
      
      let partner_id;
      if(authStore.user_type=='partner'){
         partner_id=authStore.user.id.toString();
      }
      else if(authStore.user_type=='staff'){
        partner_id=authStore.user.partner_id.toString();
      }
     let obj={
            "email":member.member_email,
            "name":member.member_name,
            "phone":member.member_phone,
            "phone_prefix":member.member_countryCode,
            "partner_id":partner_id,
            "birthday":member.member_dob,
            "anniversary_date":member.member_ad
              }

     
      let res = await securedApi.post(url,obj,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      //console.log(res);
      if(res.status==201){
        //const qrCodeData = await generateQRCodeDataUrl(res.data.member.mukafa_number);
        //sendEmailWithQRCode(qrCodeData)
       // console.log(qrCodeData);
        
       return res.data;
      }
      
    }

  
    const update_password = async (form) => {
  try {
    const url = `${authStore.baseURL}/${authStore.user_type}/update_password`;

    const res = await securedApi.post(url, form, {
      headers: {
        Authorization: `Bearer ${authStore.token}`
      }
    });

    if (res.status === 200) {
      return res.data;
    }
    
    return null; // fallback if status is not 200

  } catch (error) {
    console.error('Error updating password:', error.response?.data || error.message);
    throw error; // rethrow so component can handle it too
  }
};

    ///
    const sendEmailWithQRCode = async (qrCodeData) => {
      try {
          // Prepare the HTML content
          let html = `<html><body><h1>Hello</h1><img src="${qrCodeData}" alt="QR Code"></body></html>`;
  
          // Prepare the data to be sent
          const emailData = {
              email: 'jaskaran9056@gmail.com',
              subject: 'QR',
              html: html,
          };
          let url=`${authStore.baseURL}/partner/send-email`;
  
          let response = await securedApi.post(url,emailData,{
            headers: {
              Authorization: `Bearer ${authStore.token}`
            }
          });
    
          // Handle the response
          console.log('Email sent successfully:', response.data.message);
      } catch (error) {
          console.error('Error sending email:', error);
      }
  };

    const getUser= async (token) =>{
        let url =`${authStore.baseURL}/${authStore.user_type}`;

        let res = await securedApi.get(url,{
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          authStore.user=res.data;

          
          


    }

    
    const member_status_update = async (mukafa_no,active) => {

      let   url =`${authStore.baseURL}/${authStore.user_type}/member_status_update`;

      try {
        let res = await securedApi.post(url,{mukafa_no,active},{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  
console.log(res.data);

        
        }
        catch (error) {
            console.error("Login error:", error);
            window.toast.error("An error occurred. Please try again.");
          }
    }
    const cancel_completed_transaction = async (tran) => {

     // console.log(tran);
     let   url =`${authStore.baseURL}/partner/cancel_completed_transaction`;
      try {
        let res = await securedApi.post(url,tran,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  

          console.log(res.data);

        
        }
        catch (error) {
            console.error("Login error:", error);
            window.toast.error("An error occurred. Please try again.");
          }


    }

     const toggle_alert_settings= async (obj) => {

       let url =`${authStore.baseURL}/${authStore.user_type}/alert_settings`;

      try {
        let res = await securedApi.post(url,obj,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  

         return res;

        
        }
        catch (error) {
            console.error("Login error:", error);
            window.toast.error("An error occurred. Please try again.");
          }

    
     }

    const fetch_alert_settings= async () => {

      let url =`${authStore.baseURL}/${authStore.user_type}/alert_settings`;
      let res = await securedApi.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      return res
    }

    


    const magento_log_report= async () => {

      let url =`${authStore.baseURL}/${authStore.user_type}/magento-sync-logs`;
      let res = await securedApi.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      return res
    }

        const otp_report= async () => {

      let url =`${authStore.baseURL}/${authStore.user_type}/otp_report`;
      let res = await securedApi.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      return res
    }


    const findtransaction= async (tranid) => {

      let url =`${authStore.baseURL}/partner/findtransaction/${tranid}`;
      let res = await securedApi.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      return res.data
    }
    const search_member= async (phone,phone_prefix) => {

      let url =`${authStore.baseURL}/${authStore.user_type}/findmember/${phone}/${phone_prefix}`;

      
      let res = await securedApi.get(url,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });

        

       return res.data

        

    }

   const generateApiKey = async () => {
  try {
    const user_id = authStore.user.id.toString();
    let user_type = '';

    if (authStore.user_type === 'partner') {
      user_type = 'P';
    } else if (authStore.user_type === 'staff') {
      user_type = 'S';
    }

    const obj = {
      user_id,
      user_type
    };

    const url = `${authStore.baseURL}/${authStore.user_type}/generate-key`;

    const res = await securedApi.post(url, obj, {
      headers: {
        Authorization: `Bearer ${authStore.token}`
      }
    });

     //console.log(res.data);
    if (res.status === 201) {
      return res.data;
    } else {
      console.warn('Unexpected response status:', res.status);
      return null;
    }

  } catch (error) {
    console.error('API Key generation failed:', error.response?.data || error.message);
    return null;
  }
}

    const getapikey= async () => {

      try {
    const url = `${authStore.baseURL}/${authStore.user_type}/generate-key`

    const res = await securedApi.get(url, {
      headers: {
        Authorization: `Bearer ${authStore.token}`
      }
    })

    if (res.status === 200) {
      return res.data
    } else {
      console.warn('Unexpected response status:', res.status)
      return null
    }
  } catch (error) {
    console.error('Failed to fetch API key:', error.response?.data || error.message)
    return null
  }
        

    }
    
    const dashboard_info= async () => {

      let url =`${authStore.baseURL}/${authStore.user_type}/dashboard/info`;

      
      let res = await securedApi.get(url,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });

        
       //console.log(res.data)


       return res.data

        

    }

    const login = async (email,password,login_type) => {

      let url;
      if(login_type=='partner'){
        url =`${authStore.baseURL}/partner/login`;
      }
      if(login_type=='staff'){
        url =`${authStore.baseURL}/staff/login`;
      }
        
        const param={
            email,
            password
        }
        //console.log();
        try {
        let res = await securedApi.post(url,param);
        if(res.status==200){
          let token=res.data.token;
          localStorage.setItem('token',token);
          authStore.token=token;
          authStore.user_type=login_type;
          authStore.isBootstrapped = true;
         
          await router.push({name: 'Dashboard'});
         
        }
        else{
          throw new Error('Api Error and Status Code: '+ res.status);
        }
        }
        catch (error) {
            console.error("Login error:", error);
            window.toast.error("An error occurred. Please try again.");
          }

    }

    const getReturnPeriod = async () => {
 
    const  url =`${authStore.baseURL}/${authStore.user_type}/get_return_period`;
  try {
     let res = await securedApi.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
   return res;
  } catch (err) {
    console.error(err);
  } 
};

   const set_return_period= async (obj) => {

       let url =`${authStore.baseURL}/${authStore.user_type}/set_return_period`;

      try {
        let res = await securedApi.post(url,obj,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  

         return res;

        
        }
        catch (error) {
            console.error("Login error:", error);
            window.toast.error("An error occurred. Please try again.");
          }

    
     }

     const component_register = async () => {
 
    const  url =`${authStore.baseURL}/${authStore.user_type}/run-artisan/run-94jhf837dnnkjdgh34/component:register`;
  try {
     let res = await securedApi.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
   return res;
  } catch (err) {
    console.error(err);
  } 
};
    
    return {
        login,
        logoutUser,
        returnUser,
        updateuser,
        Partner_Add_Staff,
        getstaff,
        findmember,
        addtransaction,
        redeempoints,
        search_member,
        member_tran_history,
        
        
        alltransactions,
        allorders,
        cancel_transaction,

        register_member,
        all_members,
        sendotp,
        verify_otp_backend,
        dashboard_info,
        findtransaction,
        cancel_completed_transaction,
        member_status_update,
        cancel_order,
        sendEmailWithQRCode,
        getapikey,
        generateApiKey,
        update_password,
        otp_report,
        fetch_alert_settings,
        toggle_alert_settings,
        getReturnPeriod,
        set_return_period,
        component_register,
        magento_log_report
      };
}