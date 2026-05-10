import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { createReminder, deleteReminderById, fetchRemindersByUserId, updateReminderById } from './ReminderApi';

const initialState = {
    status: 'idle',
    reminders: [],
    errors: null,
    addStatus: 'idle',
    updateStatus: 'idle',
    deleteStatus: 'idle'
};

export const createReminderAsync = createAsyncThunk('reminders/createReminder', async (reminder) => {
    const data = await createReminder(reminder);
    return data;
});

export const fetchRemindersAsync = createAsyncThunk('reminders/fetchRemindersByUserId', async (id) => {
    const data = await fetchRemindersByUserId(id);
    return data;
});

export const updateReminderAsync = createAsyncThunk('reminders/updateReminderById', async (update) => {
    const data = await updateReminderById(update);
    return data;
});

export const deleteReminderAsync = createAsyncThunk('reminders/deleteReminderById', async (id) => {
    const data = await deleteReminderById(id);
    return data;
});

const reminderSlice = createSlice({
    name: 'reminderSlice',
    initialState,
    reducers: {
        resetReminderState: (state) => {
            state.addStatus = 'idle';
            state.updateStatus = 'idle';
            state.deleteStatus = 'idle';
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(createReminderAsync.pending, (state) => {
                state.addStatus = 'pending';
            })
            .addCase(createReminderAsync.fulfilled, (state, action) => {
                state.addStatus = 'fulfilled';
                state.reminders.push(action.payload);
            })
            .addCase(createReminderAsync.rejected, (state, action) => {
                state.addStatus = 'rejected';
                state.errors = action.error;
            })
            .addCase(fetchRemindersAsync.pending, (state) => {
                state.status = 'pending';
            })
            .addCase(fetchRemindersAsync.fulfilled, (state, action) => {
                state.status = 'fulfilled';
                state.reminders = action.payload;
            })
            .addCase(fetchRemindersAsync.rejected, (state, action) => {
                state.status = 'rejected';
                state.errors = action.error;
            })
            .addCase(updateReminderAsync.pending, (state) => {
                state.updateStatus = 'pending';
            })
            .addCase(updateReminderAsync.fulfilled, (state, action) => {
                state.updateStatus = 'fulfilled';
                const index = state.reminders.findIndex((r) => r._id === action.payload._id);
                if (index !== -1) {
                    state.reminders[index] = action.payload;
                }
            })
            .addCase(updateReminderAsync.rejected, (state, action) => {
                state.updateStatus = 'rejected';
                state.errors = action.error;
            })
            .addCase(deleteReminderAsync.pending, (state) => {
                state.deleteStatus = 'pending';
            })
            .addCase(deleteReminderAsync.fulfilled, (state, action) => {
                state.deleteStatus = 'fulfilled';
                state.reminders = state.reminders.filter((r) => r._id !== action.payload._id);
            })
            .addCase(deleteReminderAsync.rejected, (state, action) => {
                state.deleteStatus = 'rejected';
                state.errors = action.error;
            });
    }
});

export const { resetReminderState } = reminderSlice.actions;

export const selectReminders = (state) => state.ReminderSlice.reminders;
export const selectReminderStatus = (state) => state.ReminderSlice.status;
export const selectReminderAddStatus = (state) => state.ReminderSlice.addStatus;
export const selectReminderUpdateStatus = (state) => state.ReminderSlice.updateStatus;
export const selectReminderDeleteStatus = (state) => state.ReminderSlice.deleteStatus;

export default reminderSlice.reducer;
