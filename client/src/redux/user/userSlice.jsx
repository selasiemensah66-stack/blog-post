import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getSessionUser } from "../../lib/auth.js";

export const loadUser = createAsyncThunk("user/loadUser", async () => {
  return await getSessionUser();
});

const initialState = {
  currentUser: null,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    signInSuccess: (state, action) => { state.currentUser = action.payload; },
    signoutSuccess: (state) => { state.currentUser = null; },
    updateStart: (state) => { state.loading = true; state.error = null; },
    updateSuccess: (state, action) => { state.loading = false; state.currentUser = action.payload; },
    updateFailure: (state, action) => { state.loading = false; state.error = action.payload; },
    deleteUserStart: (state) => { state.loading = true; state.error = null; },
    deleteUserSuccess: (state) => { state.loading = false; state.currentUser = null; },
    deleteUserFailure: (state, action) => { state.loading = false; state.error = action.payload; },
    signInStart: (state) => { state.loading = true; state.error = null; },
    signInFailure: (state, action) => { state.loading = false; state.error = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadUser.pending, (state) => { state.loading = true; })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = action.payload;
      })
      .addCase(loadUser.rejected, (state) => {
        state.loading = false;
        state.currentUser = null;
      });
  },
});

export const {
  signInSuccess, signoutSuccess,
  updateStart, updateSuccess, updateFailure,
  deleteUserStart, deleteUserSuccess, deleteUserFailure,
  signInStart, signInFailure,
} = userSlice.actions;

export default userSlice.reducer;