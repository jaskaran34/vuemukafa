
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';
import QRCode from 'qrcode'

export default function login_code(){

    const router = useRouter();
    const authStore = useAuthStore();


    const getsuperadminstaff= async()=>{
      try{
      let url =`${authStore.baseURL}/partner/super/staff`;
      let res = await axios.get(url,{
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
      let res = await axios.post(url,obj,{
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
   
    let res = await axios.post(url,obj,{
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
        let res = await axios.get(url, {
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
        let res = await axios.get(url, {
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
      
        let res = await axios.get(url, {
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

    const sendotp = async (message_id,mukafa_no,request_type) => {
    
      try {
        let url = `${authStore.baseURL}/${authStore.user_type}/otp/${message_id}/${mukafa_no}/${request_type}`;
        let res = await axios.get(url, {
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

  let res = await axios.get(url,{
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

        let res = await axios.get(url,{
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

        let res = await axios.post(url,obj,{
            headers: {
              Authorization: `Bearer ${authStore.token}`
            }
          });

          if(res.status==201){
          
          alert('Staff Added');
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

        let res = await axios.put(url,obj,{
            headers: {
              Authorization: `Bearer ${authStore.token}`
            }
          });

          if(res.status==200){
          await getUser(authStore.token);
          alert('updated');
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
      let res = await axios.post(url,{},{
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
        
        const res = await axios.delete(url, {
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
        
        const res = await axios.delete(url, {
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
        let res = await axios.get(url, {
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
        let res = await axios.get(url, {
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

     
      let res = await axios.post(url,obj,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      //console.log(res);
      if(res.status==201){
        //const qrCodeData = await generateQRCodeDataUrl(res.data.member.mukafa_number);
        //sendEmailWithQRCode(qrCodeData)
       // console.log(qrCodeData);
        
        //alert('Success');
       return res.data;
      }
      
    }

  
    const update_password = async (form) => {
  try {
    const url = `${authStore.baseURL}/${authStore.user_type}/update_password`;

    const res = await axios.post(url, form, {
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
  
          let response = await axios.post(url,emailData,{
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

        let res = await axios.get(url,{
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          authStore.user=res.data;

          
          


    }

    
    const member_status_update = async (mukafa_no,active) => {

      let   url =`${authStore.baseURL}/${authStore.user_type}/member_status_update`;

      try {
        let res = await axios.post(url,{mukafa_no,active},{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  
console.log(res.data);

        
        }
        catch (error) {
            console.error("Login error:", error);
            alert("An error occurred. Please try again.");
          }
    }
    const cancel_completed_transaction = async (tran) => {

     // console.log(tran);
     let   url =`${authStore.baseURL}/partner/cancel_completed_transaction`;
      try {
        let res = await axios.post(url,tran,{
          headers: {
            Authorization: `Bearer ${authStore.token}`
          }
        });
  

          console.log(res.data);

        
        }
        catch (error) {
            console.error("Login error:", error);
            alert("An error occurred. Please try again.");
          }


    }
    const findtransaction= async (tranid) => {

      let url =`${authStore.baseURL}/partner/findtransaction/${tranid}`;
      let res = await axios.get(url,{
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      });
      return res.data
    }
    const search_member= async (phone,phone_prefix) => {

      let url =`${authStore.baseURL}/${authStore.user_type}/findmember/${phone}/${phone_prefix}`;

      
      let res = await axios.get(url,{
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

    const res = await axios.post(url, obj, {
      headers: {
        Authorization: `Bearer ${authStore.token}`
      }
    });

     console.log(res.data);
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

    const res = await axios.get(url, {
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

      
      let res = await axios.get(url,{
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
        let res = await axios.post(url,param);
        if(res.status==200){
          let token=res.data.token;
          localStorage.setItem('token',token);
          authStore.token=token;
          authStore.user_type=login_type;
         
          await router.push({name: 'Dashboard'});
         
        }
        else{
          throw new Error('Api Error and Status Code: '+ res.status);
        }
        }
        catch (error) {
            console.error("Login error:", error);
            alert("An error occurred. Please try again.");
          }

    }
   
    const downloadQRCode = async(member, partner_name) => {
      const dataToEncode = JSON.stringify(member)
  
      // Config
      const fontFamily = 'Arial'
      const headerFontSize = 24
      const scanFontSize = 16
      const partnerFontSize = 18
      const verticalPadding = 20
      const spacingBetweenSections = 12
  
      const bgColor = '#fdecee'
      const brandColor = '#c52c50'
      const textColor = '#222'
  
      const text1 = 'Mukafa'
      const text2 = ' Loyalty Program'
      const scanText = 'Scan to verify customer.'
      const partnerText = `Partner: ${partner_name}`
  
      QRCode.toDataURL(dataToEncode, { errorCorrectionLevel: 'H', width: 300 }, (err, qrUrl) => {
        if (err) {
          console.error(err)
          return
        }
  
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        const qrImage = new Image()
  
        qrImage.onload = () => {
          const qrWidth = qrImage.width
          const qrHeight = qrImage.height
  
          // Measure header text width
          ctx.font = `bold ${headerFontSize}px ${fontFamily}`
          const text1Width = ctx.measureText(text1).width
          ctx.font = `${headerFontSize}px ${fontFamily}`
          const text2Width = ctx.measureText(text2).width
          const headerTextWidth = text1Width + text2Width
  
          // Measure footer text widths
          ctx.font = `${scanFontSize}px ${fontFamily}`
          const scanWidth = ctx.measureText(scanText).width
          ctx.font = `bold ${partnerFontSize}px ${fontFamily}`
          const partnerWidth = ctx.measureText(partnerText).width
  
          const contentWidth = Math.max(qrWidth, headerTextWidth, scanWidth, partnerWidth)
          const canvasWidth = contentWidth + 2 * verticalPadding
  
          const headerHeight = headerFontSize
          const scanHeight = scanFontSize
          const partnerHeight = partnerFontSize
  
          const canvasHeight =
            verticalPadding + // top padding
            headerHeight +
            spacingBetweenSections +
            qrHeight +
            spacingBetweenSections +
            scanHeight +
            spacingBetweenSections +
            partnerHeight +
            verticalPadding // bottom padding
  
          // Set canvas
          canvas.width = canvasWidth
          canvas.height = canvasHeight
  
          // Fill background
          ctx.fillStyle = bgColor
          ctx.fillRect(0, 0, canvas.width, canvas.height)
  
          let y = verticalPadding
  
          // Draw header
          const headerX = (canvas.width - headerTextWidth) / 2
          ctx.font = `bold ${headerFontSize}px ${fontFamily}`
          ctx.fillStyle = brandColor
          ctx.textBaseline = 'top'
          ctx.fillText(text1, headerX, y)
          ctx.font = `${headerFontSize}px ${fontFamily}`
          ctx.fillText(text2, headerX + text1Width, y)
  
          y += headerHeight + spacingBetweenSections
  
          // Draw QR
          const qrX = (canvas.width - qrWidth) / 2
          ctx.drawImage(qrImage, qrX, y)
          y += qrHeight + spacingBetweenSections
  
          // Draw scan line (muted black)
          ctx.font = `${scanFontSize}px ${fontFamily}`
          ctx.fillStyle = textColor
          ctx.textAlign = 'center'
          ctx.fillText(scanText, canvas.width / 2, y)
          y += scanFontSize + spacingBetweenSections
  
          // Draw partner line (bold)
          ctx.font = `bold ${partnerFontSize}px ${fontFamily}`
          ctx.fillStyle = brandColor
          ctx.fillText(partnerText, canvas.width / 2, y)
  
          // Download
          const finalUrl = canvas.toDataURL('image/png')
          const link = document.createElement('a')
          link.href = finalUrl
          link.download = `qr-${member.id}.png`
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
        }
  
        qrImage.src = qrUrl
      })
    }


    function generateQRCodeDataUrl(member, partner_name='Jumbosouq') {
      const dataToEncode = JSON.stringify(member)
    
      // Config
      const fontFamily = 'Arial'
      const headerFontSize = 24
      const scanFontSize = 16
      const partnerFontSize = 18
      const verticalPadding = 20
      const spacingBetweenSections = 12
    
      const bgColor = '#fdecee'
      const brandColor = '#c52c50'
      const textColor = '#222'
    
      const text1 = 'Mukafa'
      const text2 = ' Loyalty Program'
      const scanText = 'Scan to verify customer.'
      const partnerText = `Partner: ${partner_name}`
    
      return new Promise((resolve, reject) => {
        QRCode.toDataURL(dataToEncode, { errorCorrectionLevel: 'H', width: 300 }, (err, qrUrl) => {
          if (err) {
            reject(err)
            return
          }
    
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          const qrImage = new Image()
    
          qrImage.onload = () => {
            const qrWidth = qrImage.width
            const qrHeight = qrImage.height
    
            // Measure header text width
            ctx.font = `bold ${headerFontSize}px ${fontFamily}`
            const text1Width = ctx.measureText(text1).width
            ctx.font = `${headerFontSize}px ${fontFamily}`
            const text2Width = ctx.measureText(text2).width
            const headerTextWidth = text1Width + text2Width
    
            // Measure footer text widths
            ctx.font = `${scanFontSize}px ${fontFamily}`
            const scanWidth = ctx.measureText(scanText).width
            ctx.font = `bold ${partnerFontSize}px ${fontFamily}`
            const partnerWidth = ctx.measureText(partnerText).width
    
            const contentWidth = Math.max(qrWidth, headerTextWidth, scanWidth, partnerWidth)
            const canvasWidth = contentWidth + 2 * verticalPadding
    
            const headerHeight = headerFontSize
            const scanHeight = scanFontSize
            const partnerHeight = partnerFontSize
    
            const canvasHeight =
              verticalPadding + // top padding
              headerHeight +
              spacingBetweenSections +
              qrHeight +
              spacingBetweenSections +
              scanHeight +
              spacingBetweenSections +
              partnerHeight +
              verticalPadding // bottom padding
    
            // Set canvas
            canvas.width = canvasWidth
            canvas.height = canvasHeight
    
            // Fill background
            ctx.fillStyle = bgColor
            ctx.fillRect(0, 0, canvas.width, canvas.height)
    
            let y = verticalPadding
    
            // Draw header
            const headerX = (canvas.width - headerTextWidth) / 2
            ctx.font = `bold ${headerFontSize}px ${fontFamily}`
            ctx.fillStyle = brandColor
            ctx.textBaseline = 'top'
            ctx.fillText(text1, headerX, y)
            ctx.font = `${headerFontSize}px ${fontFamily}`
            ctx.fillText(text2, headerX + text1Width, y)
    
            y += headerHeight + spacingBetweenSections
    
            // Draw QR
            const qrX = (canvas.width - qrWidth) / 2
            ctx.drawImage(qrImage, qrX, y)
            y += qrHeight + spacingBetweenSections
    
            // Draw scan line (muted black)
            ctx.font = `${scanFontSize}px ${fontFamily}`
            ctx.fillStyle = textColor
            ctx.textAlign = 'center'
            ctx.fillText(scanText, canvas.width / 2, y)
            y += scanFontSize + spacingBetweenSections
    
            // Draw partner line (bold)
            ctx.font = `bold ${partnerFontSize}px ${fontFamily}`
            ctx.fillStyle = brandColor
            ctx.fillText(partnerText, canvas.width / 2, y)
    
            // Convert the canvas to a base64 data URL
            const finalUrl = canvas.toDataURL('image/png')
    
            // Resolve the promise with the base64 data URL
            resolve(finalUrl)
          }
    
          qrImage.src = qrUrl
        })
      })
    }

    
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
        downloadQRCode,
        generateQRCodeDataUrl,
        sendEmailWithQRCode,
        getapikey,
        generateApiKey,
        update_password
      };
}