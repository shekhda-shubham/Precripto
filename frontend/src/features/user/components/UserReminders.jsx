import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Paper, Stack, TextField, Typography, IconButton, useTheme, useMediaQuery } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { LoadingButton } from '@mui/lab';
import {
    createReminderAsync,
    deleteReminderAsync,
    fetchRemindersAsync,
    resetReminderState,
    selectReminderAddStatus,
    selectReminderDeleteStatus,
    selectReminders
} from '../ReminderSlice';
import { selectLoggedInUser } from '../../auth/AuthSlice';

export const UserReminders = () => {
    const dispatch = useDispatch();
    const theme = useTheme();
    const is900 = useMediaQuery(theme.breakpoints.down(900));
    const is480 = useMediaQuery(theme.breakpoints.down(480));

    const loggedInUser = useSelector(selectLoggedInUser);
    const reminders = useSelector(selectReminders) || [];
    const addStatus = useSelector(selectReminderAddStatus);
    const deleteStatus = useSelector(selectReminderDeleteStatus);

    const [addReminder, setAddReminder] = useState(false);
    const { register, handleSubmit, reset } = useForm();

    useEffect(() => {
        if (loggedInUser?._id) {
            dispatch(fetchRemindersAsync(loggedInUser._id));
        }
    }, [loggedInUser, dispatch]);

    useEffect(() => {
        if (addStatus === 'fulfilled') {
            toast.success("Reminder added");
            setAddReminder(false);
            reset();
            dispatch(resetReminderState());
        } else if (addStatus === 'rejected') {
            toast.error("Error adding reminder");
            dispatch(resetReminderState());
        }
    }, [addStatus, dispatch, reset]);

    useEffect(() => {
        if (deleteStatus === 'fulfilled') {
            toast.success("Reminder deleted");
            dispatch(resetReminderState());
        } else if (deleteStatus === 'rejected') {
            toast.error("Error deleting reminder");
            dispatch(resetReminderState());
        }
    }, [deleteStatus, dispatch]);

    const handleAddReminder = (data) => {
        const reminder = { ...data, user: loggedInUser._id };
        dispatch(createReminderAsync(reminder));
    };

    const handleDeleteReminder = (id) => {
        dispatch(deleteReminderAsync(id));
    };

    return (
        <Stack justifyContent={'center'} alignItems={'center'} rowGap={3} mt={4} width="100%">
            <Stack flexDirection={'row'} alignItems={'center'} justifyContent={'center'} columnGap={1}>
                <Typography variant='h6' fontWeight={400}>Medicine Reminders</Typography>
                <Button onClick={() => setAddReminder(true)} size={is480 ? 'small' : ''} variant='contained' color='secondary'>Add Note</Button>
            </Stack>

            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', px: 2, fontStyle: 'italic' }}>
                Track your daily pharmaceutical schedule and set re-order alerts here. 
                We'll help you stay on top of your doses and notify you when it's time to refill your supplies.
            </Typography>

            {addReminder && (
                <Stack width={'100%'} component={'form'} noValidate onSubmit={handleSubmit(handleAddReminder)} rowGap={2}>
                    <Stack>
                        <Typography gutterBottom>Medicine Name</Typography>
                        <TextField placeholder='Eg. Paracetamol' {...register("medicineName", { required: true })} />
                    </Stack>
                    <Stack>
                        <Typography gutterBottom>Dosage / Instructions</Typography>
                        <TextField placeholder='Eg. 1 Pill after lunch' {...register("dosage", { required: true })} />
                    </Stack>
                    <Stack>
                        <Typography gutterBottom>Scheduled Time</Typography>
                        <TextField type="time" {...register("time", { required: true })} fullWidth />
                    </Stack>
                    <Stack>
                        <Typography gutterBottom>Notes</Typography>
                        <TextField placeholder='Eg. Take with water' {...register("notes")} />
                    </Stack>
                    <Stack flexDirection={'row'} alignSelf={'flex-end'} columnGap={is480 ? 1 : 2}>
                        <LoadingButton loading={addStatus === 'pending'} type='submit' size={is480 ? "small" : ""} variant='contained' color="secondary">Save</LoadingButton>
                        <Button color='error' onClick={() => setAddReminder(false)} variant={is480 ? "outlined" : "text"} size={is480 ? "small" : ""}>Cancel</Button>
                    </Stack>
                </Stack>
            )}

            <Stack width={'100%'} rowGap={2}>
                {reminders.length > 0 ? (
                    reminders.map((reminder) => (
                        <Paper key={reminder._id} elevation={1} sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Stack>
                                <Typography variant="subtitle1" fontWeight={700}>{reminder.medicineName}</Typography>
                                <Typography variant="body2" color="text.secondary">Dosage: {reminder.dosage}</Typography>
                                <Typography variant="body2" color="text.secondary">Time: {reminder.time}</Typography>
                                {reminder.notes && <Typography variant="caption" color="text.primary">Notes: {reminder.notes}</Typography>}
                            </Stack>
                            <IconButton color="error" onClick={() => handleDeleteReminder(reminder._id)}>
                                <DeleteIcon />
                            </IconButton>
                        </Paper>
                    ))
                ) : (
                    <Typography textAlign={'center'} mt={2} variant='body2'>You have no active medicine reminders</Typography>
                )}
            </Stack>
        </Stack>
    );
};
