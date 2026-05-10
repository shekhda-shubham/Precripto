import React, { useEffect } from 'react';
import { 
  Box, Paper, Typography, Stack, Divider, Chip, Avatar, 
  Accordion, AccordionSummary, AccordionDetails 
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import { useDispatch, useSelector } from 'react-redux';
import { fetchConsultationsByUserAsync, selectConsultations } from '../ConsultationSlice';
import { selectUserInfo } from '../../user/UserSlice';

export const MyConsultations = () => {
    const dispatch = useDispatch();
    const consultations = useSelector(selectConsultations);
    const userInfo = useSelector(selectUserInfo);

    useEffect(() => {
        if (userInfo?._id) {
            dispatch(fetchConsultationsByUserAsync(userInfo._id));
        }
    }, [dispatch, userInfo?._id]);

    return (
        <Stack spacing={3} mt={4} width="100%">
            <Stack direction="row" alignItems="center" spacing={1.5}>
                <QuestionAnswerIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>My Pharmacist Consultations</Typography>
            </Stack>

            {consultations.length === 0 ? (
                <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 4, bgcolor: 'rgba(0,0,0,0.01)' }}>
                    <Typography color="text.secondary">You haven't requested any consultations yet.</Typography>
                </Paper>
            ) : (
                <Stack spacing={2}>
                    {consultations.slice().reverse().map((item) => (
                        <Accordion key={item._id} sx={{ borderRadius: '16px !important', overflow: 'hidden', border: '1px solid #F1F1F1', '&:before': { display: 'none' } }}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <Stack direction="row" justifyContent="space-between" width="100%" pr={2} alignItems="center">
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <HealthBadge status={item.status} />
                                        <Typography fontWeight={600}>{item.subject}</Typography>
                                    </Stack>
                                    <Typography variant="caption" color="text.secondary">
                                        {new Date(item.createdAt).toLocaleDateString()}
                                    </Typography>
                                </Stack>
                            </AccordionSummary>
                            <AccordionDetails sx={{ bgcolor: 'rgba(46, 178, 155, 0.02)', p: 3 }}>
                                <Stack spacing={2}>
                                    <Box>
                                        <Typography variant="caption" fontWeight={700} color="primary" gutterBottom sx={{ display: 'block' }}>YOUR QUERY</Typography>
                                        <Typography variant="body2">{item.message}</Typography>
                                    </Box>
                                    
                                    <Divider />
                                    
                                    <Box>
                                        <Typography variant="caption" fontWeight={700} color="secondary" gutterBottom sx={{ display: 'block' }}>PHARMACIST REPLY</Typography>
                                        {item.status === 'Replied' ? (
                                            <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                                                <Avatar sx={{ bgcolor: '#2EB29B', width: 32, height: 32 }}>
                                                    <MedicalInformationIcon fontSize="small" />
                                                </Avatar>
                                                <Typography variant="body2" sx={{ bgcolor: 'white', p: 2, borderRadius: '0 12px 12px 12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #F1F1F1' }}>
                                                    {item.reply}
                                                </Typography>
                                            </Stack>
                                        ) : (
                                            <Typography variant="body2" color="text.secondary" fontStyle="italic">
                                                Awaiting professional response from our certified pharmacists...
                                            </Typography>
                                        )}
                                    </Box>
                                </Stack>
                            </AccordionDetails>
                        </Accordion>
                    ))}
                </Stack>
            )}
        </Stack>
    );
};

const HealthBadge = ({ status }) => (
    <Chip 
        label={status} 
        size="small" 
        sx={{ 
            fontWeight: 700, 
            fontSize: '0.65rem',
            bgcolor: status === 'Replied' ? 'rgba(46, 178, 155, 0.1)' : 'rgba(255, 193, 7, 0.1)',
            color: status === 'Replied' ? '#2EB29B' : '#B8860B',
            border: '1px solid',
            borderColor: status === 'Replied' ? '#2EB29B' : '#FFD700'
        }} 
    />
);
