<script setup>
import { ref } from 'vue';
import login_code from '@/composables/auth.js';
const { login } = login_code();
const email = ref('');
const password = ref('');
const login_type = ref('staff');
const submitForm = () => {
  login(email.value, password.value, login_type.value);
};
</script>

<template>
  <div class="login-container d-flex align-items-center justify-content-center vh-100">
    <div class="login-card shadow-lg">
      <!-- Logo / Theme Heading -->
      <div class="text-center mb-4">
        <h2 class="theme-title">Mukafa Loyalty Program</h2>
        <p class="theme-subtitle">Earn Reward Points with Every Login</p>
      </div>

      <!-- Form -->
      <form @submit.prevent="submitForm">
        <div class="mb-3">
          <label class="form-label">Login User As</label>
          <div class="role-toggle">
            <button
              type="button"
              :class="['toggle-btn', login_type === 'partner' ? 'active' : '']"
              @click="login_type = 'partner'"
            >
              Partner
            </button>
            <button
              type="button"
              :class="['toggle-btn', login_type === 'staff' ? 'active' : '']"
              @click="login_type = 'staff'"
            >
              Staff
            </button>
          </div>
        </div>

        <div class="mb-3">
          <label for="email" class="form-label">Email Address</label>
          <input
            type="email"
            id="email"
            v-model="email"
            class="form-control"
            required
          />
        </div>

        <div class="mb-4">
          <label for="password" class="form-label">Password</label>
          <input
            type="password"
            id="password"
            v-model="password"
            class="form-control"
            required
          />
        </div>

        <div class="d-grid">
          <button type="submit" class="btn theme-btn">Login</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  overflow: hidden; /* Stop scrollbars */
}

.login-container {
  background: linear-gradient(135deg, #ffe6f0, #ffccd9);
  width: 100%;
}

.login-card {
  background: #fff;
  border-radius: 16px;
  padding: 2rem;
  max-width: 400px;
  width: 100%;
  box-sizing: border-box;
}
/* Title styling */
.theme-title {
  font-weight: 700;
  font-size: 1.8rem;
  color: #c2185b;
}

.theme-subtitle {
  font-size: 0.95rem;
  color: #444;
}

/* Button styling */
.theme-btn {
  background-color: #c2185b;
  color: #fff;
  border-radius: 50px;
  padding: 0.6rem;
  font-weight: 600;
  border: none;
  transition: all 0.3s ease;
}
.theme-btn:hover {
  background-color: #a3154b;
}

/* Form control styling */
.form-control {
  border-radius: 10px;
  padding: 0.6rem;
   width: 350px !important;
}

/* Label styling */
.form-label {
  font-weight: 500;
 
}
.role-toggle {
  display: flex;
  gap: 6px;
  background: #f8f9fa;
  border-radius: 50px;
  padding: 4px;
}

.toggle-btn {
  flex: 1;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 50px;
  background: transparent;
  color: #c2185b;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.toggle-btn.active {
  background: #c2185b;
  color: white;
  box-shadow: 0 4px 10px rgba(194, 24, 91, 0.3);
}

</style>
