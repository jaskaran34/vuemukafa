<script setup>
import { ref, onMounted } from 'vue';
import login_code from '@/composables/auth.js';
import { useAuthStore } from '@/store/authStore';

import {  useRouter } from 'vue-router';
const router = useRouter();


const { getapikey, generateApiKey } = login_code();
const authStore = useAuthStore();

const apiKeyData = ref(null);
const loading = ref(false);
const created = ref(false);
const fetchedExisting = ref(false); // Flag to control showing existing API key

const setapikey = async () => {
  loading.value = true;
  try {
    const res = await generateApiKey();
    apiKeyData.value = res;
    created.value = true;
    fetchedExisting.value = false; // Don't show old key if new one is created
  } catch (err) {
    console.error('Error generating API key:', err.response?.data || err.message);
  } finally {
    loading.value = false;
  }
};

// 🔄 Fetch existing API key on load (but only show metadata, no secret)
onMounted(async () => {
     if (authStore.token) {
   
  try {
    const res = await getapikey();
    if (res) {
      apiKeyData.value = res;
      fetchedExisting.value = true;
    }
  } catch (err) {
    console.warn('No API key found or error:', err.response?.data || err.message);
  }
  } else {
    
    router.push({name: 'userLogin'});
  }
});
</script>

<template>
  <div class="container mt-4">
    <div class="mb-3">
      <button @click="setapikey" class="btn btn-success" :disabled="loading">
        {{ loading ? 'Generating...' : 'Generate / Regenerate API Key' }}
      </button>
    </div>

    <!-- Show generated key with secret key -->
    <div v-if="created && apiKeyData" class="card">
      <div class="card-header">API Key Created</div>
      <div class="card-body">
        <p><strong>Message:</strong> {{ apiKeyData.message }}</p>
        <p><strong>User Name:</strong> {{ apiKeyData.user_name }}</p>
        <p><strong>Access Key:</strong> {{ apiKeyData.access_key }}</p>
        <p><strong>Secret Key:</strong>
          <code class="text-danger">{{ apiKeyData.secret_key }}</code>
        </p>
        <div class="alert alert-warning mt-3">
          ⚠️ Please copy the <strong>Secret Key</strong> now — it will not be shown again.
        </div>
      </div>
    </div>

    <!-- Show only access key if key exists but not newly created -->
    <div v-else-if="fetchedExisting && apiKeyData" class="card border-secondary">
      <div class="card-header bg-secondary text-white">Existing API Key</div>
      <div class="card-body">
        <p><strong>Access Key:</strong> {{ apiKeyData.access_key }}</p>
        <p><strong>Created At:</strong> {{ apiKeyData.created_at }}</p>
        <div class="alert alert-info mt-3">
          🔐 Secret key is hidden for security. Use regenerate to get a new one.
        </div>
      </div>
    </div>
  </div>
</template>
