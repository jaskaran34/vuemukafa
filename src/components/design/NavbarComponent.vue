<script setup>
import { useAuthStore } from '@/store/authStore';
import { ref, watch } from 'vue';
import login_code from '@/composables/auth.js';

const { logoutUser, returnUser } = login_code();
const authStore = useAuthStore();

const profile_pic = ref("");
const login_type = ref('');

// ✅ Safely watch store readiness
watch(
  () => authStore.user_type,
  async (userType) => {
    if (!userType || !authStore.token) return;

    try {
      const user = await returnUser();


      if (userType === 'partner') {
        login_type.value = "Partner";
        //profile_pic.value = user.avatar || '/images/default_profile_partner.png';
        profile_pic.value =  '/images/default_profile_partner.png';
      } else if (userType === 'staff') {
        login_type.value = "Staff";
        profile_pic.value = user.avatar || '/images/default_profile_staff.png';
      }
    } catch (error) {
      console.warn('Error fetching user info:', error.message);
      await logoutUser();
    }
  },
  { immediate: true }
);

const logout = () => {
  logoutUser();
};
</script>


<template>
  <nav class="navbar navbar-expand-lg">
    <div class="container-fluid d-flex justify-content-between align-items-center">
      <!-- Left Content -->
      <div class="d-flex align-items-center">
        <button
          class="navbar-toggler me-2"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
      </div>

      <!-- Center Heading -->
      <h5 class="text-center m-0">{{ login_type }} Portal</h5>

      <!-- Right Content -->
      <ul class="navbar-nav">
        <li class="nav-item dropdown">
          <a
            class="nav-link dropdown-toggle"
            href="#"
            id="userDropdown"
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <img
              :src="profile_pic"
              alt="Profile"
              class="rounded-circle"
              width="50"
              height="50"
            />
          </a>
          <ul class="dropdown-menu" aria-labelledby="userDropdown">
            
            <li>
              <a class="dropdown-item" @click="logout">Logout</a>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  background-color: #ecf0fb;
  height: 60px;
  border-bottom: 1px solid #d3d8e8;
}

.navbar .text-center {
  flex-grow: 1; /* Ensures heading stays centered */
  text-align: center;
  font-weight: bold;
  color: #3752ad;
}

.navbar-nav {
  display: flex;
  align-items: center;
}

.nav-link {
  color: #3752ad;
  font-weight: bold;
}

.nav-link:hover {
  background-color: #3752ad;
  color: #ffffff;
}

.dropdown-menu {
  min-width: 150px;
}

.dropdown-item {
  padding: 10px 20px;
}

.dropdown-item:hover {
  background-color: #3752ad;
  color: white;
}
</style>
