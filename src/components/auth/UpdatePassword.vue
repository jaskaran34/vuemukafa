<script setup>
import { ref,onMounted } from 'vue';
import { useAuthStore } from '@/store/authStore';
import login_code from '@/composables/auth.js';

const { update_password } = login_code();

const authStore = useAuthStore();

const old_password = ref('');
const new_password = ref('');
const new_password_confirmation = ref('');
const errors = ref({});
const successMessage = ref('');
const errorMessage = ref('');
const loading = ref(false);
import {  useRouter } from 'vue-router';
const router = useRouter();


onMounted(async () => {
     if(!authStore.token) {    
    router.push({name: 'userLogin'});
  }
});

const submitPasswordUpdate = async () => {
  errors.value = {};
  successMessage.value = '';
  errorMessage.value = '';
  loading.value = true;

  try {
    const res = await update_password(
      {
        old_password: old_password.value,
        new_password: new_password.value,
        new_password_confirmation: new_password_confirmation.value,
      });


    if (res?.message) {
      successMessage.value = res.message;
    }
  } catch (err) {
    if (err.response?.status === 422) {
      errors.value = err.response.data.errors || {};
    } else {
      errorMessage.value = err.response?.data?.message || 'Something went wrong.';
    }
  } finally {
    loading.value = false;
  }
};
const blockActions = (event) => {
  event.preventDefault()
}
</script>

<template>
  <div class="container mt-4">
    <h5 class="mb-4">Update Password</h5>

    <div v-if="successMessage" class="alert alert-success">
      {{ successMessage }}
    </div>
    <div v-if="errorMessage" class="alert alert-danger">
      {{ errorMessage }}
    </div>

    <form @submit.prevent="submitPasswordUpdate" class="w-100">
      <div class="mb-3">
        <label class="form-label">Old Password</label>
        <input
            type="password"
            v-model="old_password"
            class="form-control"
            autocomplete="new-password"
            name="old_pass_custom"
            @paste="blockActions"
            @copy="blockActions"
            @cut="blockActions"
            @select="blockActions"
            />
        <div v-if="errors.old_password" class="text-danger">{{ errors.old_password[0] }}</div>
      </div>

      <div class="mb-3">
        <label class="form-label">New Password</label>
        <input
            type="password"
            v-model="new_password"
            class="form-control"
            autocomplete="new-password"
            name="new_pass_custom"
            @paste="blockActions"
            @copy="blockActions"
            @cut="blockActions"
            @select="blockActions"
            />
        <div v-if="errors.new_password" class="text-danger">{{ errors.new_password[0] }}</div>
      </div>

      <div class="mb-3">
        <label class="form-label">Confirm New Password</label>
        <input
            type="password"
            v-model="new_password_confirmation"
            class="form-control"
            autocomplete="new-password"
            name="new_pass_confirm_custom"
            @paste="blockActions"
            @copy="blockActions"
            @cut="blockActions"
            @select="blockActions"
            />
      </div>

      <button type="submit" class="btn btn-primary" :disabled="loading">
        {{ loading ? 'Updating...' : 'Update Password' }}
      </button>
    </form>
  </div>
</template>


<style scoped>
.text-danger {
  font-size: 0.875rem;
}
</style>
