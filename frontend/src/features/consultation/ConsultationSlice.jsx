import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  consultations: [],
  status: 'idle',
  errors: null,
  successMessage: null,
};

// Create a new consultation request
export const createConsultationAsync = createAsyncThunk(
  'consultation/create',
  async (consultationData) => {
    const response = await axios.post('http://localhost:8000/consultations', consultationData);
    return response.data;
  }
);

// Fetch consultations for a specific user
export const fetchConsultationsByUserAsync = createAsyncThunk(
  'consultation/fetchByUser',
  async (userId) => {
    const response = await axios.get(`http://localhost:8000/consultations/user/${userId}`);
    return response.data;
  }
);

// Fetch consultations for a seller (pharmacist)
export const fetchConsultationsBySellerAsync = createAsyncThunk(
  'consultation/fetchBySeller',
  async (sellerId) => {
    const response = await axios.get(`http://localhost:8000/consultations/seller/${sellerId}`);
    return response.data;
  }
);

// Update a consultation with a reply
export const replyToConsultationAsync = createAsyncThunk(
  'consultation/reply',
  async ({ consultationId, reply }) => {
    const response = await axios.patch(`http://localhost:8000/consultations/${consultationId}`, { reply, status: 'Replied' });
    return response.data;
  }
);

export const consultationSlice = createSlice({
  name: 'ConsultationSlice',
  initialState,
  reducers: {
    clearConsultationSuccess: (state) => {
      state.successMessage = null;
    },
    clearConsultationErrors: (state) => {
      state.errors = null;
    },
    receiveMessage: (state, action) => {
        // action.payload: { consultationId, sender, content, timestamp }
        const index = state.consultations.findIndex(c => c._id === action.payload.consultationId);
        if (index !== -1) {
            // Only add if it's not already there (prevents duplicates from HTTP vs socket)
            const exists = state.consultations[index].messages.some(m => 
                m.content === action.payload.content && 
                Math.abs(new Date(m.timestamp) - new Date(action.payload.timestamp)) < 1000
            );
            if (!exists) {
                state.consultations[index].messages.push({
                    sender: action.payload.sender,
                    content: action.payload.content,
                    timestamp: action.payload.timestamp
                });
                state.consultations[index].updatedAt = action.payload.timestamp;
            }
        }
    },
    updateConsultation: (state, action) => {
        const index = state.consultations.findIndex(c => c._id === action.payload._id);
        if (index !== -1) {
            state.consultations[index] = action.payload;
        } else {
            state.consultations.unshift(action.payload);
        }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createConsultationAsync.pending, (state) => {
        state.status = 'pending';
      })
      .addCase(createConsultationAsync.fulfilled, (state, action) => {
        state.status = 'fulfilled';
        state.consultations.push(action.payload);
        state.successMessage = "Consultation request sent successfully!";
      })
      .addCase(fetchConsultationsByUserAsync.fulfilled, (state, action) => {
        state.consultations = action.payload;
      })
      .addCase(fetchConsultationsBySellerAsync.fulfilled, (state, action) => {
        state.consultations = action.payload;
      })
      .addCase(replyToConsultationAsync.fulfilled, (state, action) => {
        const index = state.consultations.findIndex(c => c._id === action.payload._id);
        if (index !== -1) {
          state.consultations[index] = action.payload;
        }
        state.successMessage = "Reply sent to the user!";
      });
  },
});

export const { clearConsultationSuccess, clearConsultationErrors, receiveMessage, updateConsultation } = consultationSlice.actions;

export const selectConsultations = (state) => state.ConsultationSlice.consultations;
export const selectConsultationStatus = (state) => state.ConsultationSlice.status;
export const selectConsultationSuccessMessage = (state) => state.ConsultationSlice.successMessage;

export default consultationSlice.reducer;
