import { createSlice } from '@reduxjs/toolkit';

export const DEMO_USER = {
  name: 'KERV Sales Rep',
  email: 'sales.demo@kervone.local',
  role: 'user',
  organization: 'Warner Bros. Discovery',
  access: ['Search Tool'],
  emailVerified: true,
};

const persistedUser = JSON.parse(localStorage.getItem('kerv_auth_user') || 'null') || DEMO_USER;

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: persistedUser,
    isAuthenticated: true,
    error: null,
  },
  reducers: {
    registerSuccess(state, action) {
      state.error = null;
    },
    loginSuccess(state, action) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
      localStorage.setItem('kerv_auth_user', JSON.stringify(action.payload));
    },
    updateUserSuccess(state, action) {
      state.user = action.payload;
      state.error = null;
      localStorage.setItem('kerv_auth_user', JSON.stringify(action.payload));
    },
    logout(state) {
      state.user = DEMO_USER;
      state.isAuthenticated = true;
      state.error = null;
      localStorage.setItem('kerv_auth_user', JSON.stringify(DEMO_USER));
    },
    setError(state, action) {
      state.error = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
});

export const { registerSuccess, loginSuccess, updateUserSuccess, logout, setError, clearError } = authSlice.actions;
export default authSlice.reducer;
