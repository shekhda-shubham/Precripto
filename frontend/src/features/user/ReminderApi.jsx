import { axiosi } from "../../config/axios";

export const createReminder = async (reminder) => {
    try {
        const res = await axiosi.post("/reminders", reminder);
        return res.data;
    } catch (error) {
        throw error.response.data;
    }
};

export const fetchRemindersByUserId = async (userId) => {
    try {
        const res = await axiosi.get(`/reminders/user/${userId}`);
        return res.data;
    } catch (error) {
        throw error.response.data;
    }
};

export const updateReminderById = async (update) => {
    try {
        const res = await axiosi.patch(`/reminders/${update._id}`, update);
        return res.data;
    } catch (error) {
        throw error.response.data;
    }
};

export const deleteReminderById = async (id) => {
    try {
        const res = await axiosi.delete(`/reminders/${id}`);
        return res.data;
    } catch (error) {
        throw error.response.data;
    }
};
