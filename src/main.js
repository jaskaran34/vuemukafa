// src/main.js
import { createApp } from 'vue';
import App from './App.vue';
import router from './router'; // Import Vue Router
import { createPinia } from 'pinia'; // Import Pinia

import Toast, { POSITION } from 'vue-toastification'
import 'vue-toastification/dist/index.css'

import 'bootstrap/dist/css/bootstrap.min.css'; // Import Bootstrap CSS
import 'bootstrap'; // Import Bootstrap JS

const app = createApp(App);

app.use(router); // Use Vue Router
app.use(createPinia()); // Use Pinia for state management
app.use(Toast,{
  position: POSITION.BOTTOM_RIGHT, // 👈 Set position here
  timeout: 4000, // Optional: how long toast stays
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
})
app.mount('#app'); // Mount the app
