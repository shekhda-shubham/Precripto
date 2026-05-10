import React, { useEffect, useState } from 'react';
import { 
  Box, Stack, Typography, Paper, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Chip, IconButton, TextField, 
  Button, Avatar, useTheme, Zoom, Fade, Divider, Badge
} from '@mui/material';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import ReplyIcon from '@mui/icons-material/Reply';
import CloseIcon from '@mui/icons-material/Close';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchConsultationsBySellerAsync, 
  replyToConsultationAsync, 
  selectConsultations, 
  selectConsultationStatus,
  receiveMessage,
  updateConsultation
} from '../ConsultationSlice';
import { selectUserInfo } from '../../user/UserSlice';
import { toast } from 'react-toastify';
import io from 'socket.io-client';

export const PharmacistConsultations = () => {
    const dispatch = useDispatch();
    const consultations = useSelector(selectConsultations);
    const status = useSelector(selectConsultationStatus);
    const userInfo = useSelector(selectUserInfo);
    const theme = useTheme();
    const mode = theme.palette.mode;

    const [replyText, setReplyText] = useState('');
    const [selectedConsultation, setSelectedConsultation] = useState(null);

    // Socket Setup
    useEffect(() => {
        const socket = io('http://localhost:8000');

        socket.on('receiveConsultationMessage', (payload) => {
            dispatch(receiveMessage(payload));
        });

        socket.on('newInquiryNotification', (newDoc) => {
            dispatch(updateConsultation(newDoc));
        });

        // Join selected consultation room
        if (selectedConsultation?._id) {
            socket.emit('joinConsultation', selectedConsultation._id);
        }

        return () => socket.disconnect();
    }, [dispatch, selectedConsultation?._id]);

    useEffect(() => {
        if (userInfo?._id) {
            dispatch(fetchConsultationsBySellerAsync(userInfo._id));
        }
    }, [dispatch, userInfo?._id]);

    useEffect(() => {
        if (consultations.length > 0 && !selectedConsultation) {
            setSelectedConsultation(consultations[consultations.length - 1]);
        }
    }, [consultations]);

    const handleSendReply = () => {
        if (!replyText.trim()) {
            toast.warning("Please type a professional reply first");
            return;
        }
        dispatch(replyToConsultationAsync({ 
          consultationId: selectedConsultation._id, 
          reply: replyText 
        }));
        setReplyText('');
    };

    return (
        <Box sx={{ 
            display: 'flex', 
            height: 'calc(100vh - 64px)', 
            bgcolor: mode === 'light' ? '#F8F9FA' : '#0F172A',
            overflow: 'hidden'
        }}>
            
            {/* Sidebar - Consultation List */}
            <Paper elevation={0} sx={{ 
                width: { xs: '80px', md: '380px' }, 
                borderRight: '1px solid', 
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: mode === 'light' ? 'white' : '#111827',
                zIndex: 10
            }}>
                <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h5" fontWeight={900} sx={{ color: '#2EB29B', display: { xs: 'none', md: 'block' } }}>
                        Chat Center
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', md: 'block' } }}>
                        {consultations?.filter(c => c.status === 'Pending').length} pending inquiries
                    </Typography>
                </Box>
                
                <Stack sx={{ overflowY: 'auto', flexGrow: 1 }}>
                    {consultations?.map((item) => (
                        <Box 
                            key={item._id}
                            onClick={() => setSelectedConsultation(item)}
                            sx={{ 
                                p: 2.5, 
                                cursor: 'pointer',
                                borderBottom: '1px solid',
                                borderColor: 'divider',
                                transition: 'all 0.2s ease',
                                bgcolor: selectedConsultation?._id === item._id 
                                    ? (mode === 'light' ? '#F0FDFA' : 'rgba(45, 178, 155, 0.1)') 
                                    : 'transparent',
                                borderLeft: '4px solid',
                                borderLeftColor: selectedConsultation?._id === item._id ? '#2EB29B' : 'transparent',
                                '&:hover': {
                                    bgcolor: mode === 'light' ? '#F8FAFC' : 'rgba(255,255,255,0.02)'
                                }
                            }}
                        >
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Badge color="warning" variant="dot" invisible={item.status === 'Replied'}>
                                    <Avatar sx={{ 
                                        bgcolor: item.status === 'Pending' ? '#2EB29B' : '#E2E8F0',
                                        width: 48,
                                        height: 48,
                                        fontWeight: 800
                                    }}>
                                        {item.user?.name?.charAt(0) || 'P'}
                                    </Avatar>
                                </Badge>
                                <Box sx={{ flexGrow: 1, minWidth: 0, display: { xs: 'none', md: 'block' } }}>
                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                        <Typography variant="subtitle2" fontWeight={800} noWrap>
                                            {item.user?.name || 'Anonymous Patient'}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {new Date(item.updatedAt).toLocaleDateString()}
                                        </Typography>
                                    </Stack>
                                    <Typography variant="body2" color="text.secondary" noWrap sx={{ opacity: 0.8 }}>
                                        {item.messages?.[item.messages.length - 1]?.content}
                                    </Typography>
                                    {item.status === 'Pending' && <Chip label="New" size="small" sx={{ height: 16, fontSize: '0.6rem', bgcolor: '#FF9800', color: 'white', mt: 0.5 }} />}
                                </Box>
                            </Stack>
                        </Box>
                    ))}
                </Stack>
            </Paper>

            {/* Main Chat View */}
            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
                {selectedConsultation ? (
                    <>
                        {/* Chat Header */}
                        <Paper elevation={0} sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', borderRadius: 0, bgcolor: mode === 'light' ? 'white' : '#111827' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Stack direction="row" spacing={2} alignItems="center">
                                    <Avatar sx={{ bgcolor: '#2EB29B' }}>
                                        <MedicalInformationIcon />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h6" fontWeight={800}>{selectedConsultation.subject}</Typography>
                                        <Typography variant="caption" color="text.secondary">Inquiry from Patient UID: {selectedConsultation.user.slice(-6).toUpperCase()}</Typography>
                                    </Box>
                                </Stack>
                                <Chip 
                                    label={selectedConsultation.status} 
                                    color={selectedConsultation.status === 'Replied' ? 'success' : 'warning'} 
                                    sx={{ fontWeight: 800, borderRadius: '8px' }}
                                />
                            </Stack>
                        </Paper>

                        {/* Chat History */}
                        <Box sx={{ 
                            flexGrow: 1, 
                            p: { xs: 2, md: 4 }, 
                            overflowY: 'auto', 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: 2,
                            backgroundImage: mode === 'light' ? 'radial-gradient(#E2E8F0 0.5px, transparent 0.5px)' : 'none',
                            backgroundSize: '15px 15px'
                        }}>
                            {selectedConsultation.messages.map((m, idx) => (
                                <Box key={idx} sx={{ alignSelf: m.sender === 'User' ? 'flex-start' : 'flex-end', maxWidth: '75%' }}>
                                    <Paper sx={{ 
                                        p: 2, 
                                        borderRadius: m.sender === 'User' ? '15px 15px 15px 2px' : '15px 15px 2px 15px', 
                                        bgcolor: m.sender === 'User' ? (mode === 'light' ? 'white' : '#1E293B') : '#2EB29B',
                                        color: m.sender === 'User' ? 'text.primary' : 'white',
                                        border: m.sender === 'User' ? '1px solid #F1F1F1' : 'none',
                                        boxShadow: m.sender === 'User' ? '0 2px 8px rgba(0,0,0,0.05)' : '0 4px 12px rgba(46, 178, 155, 0.2)'
                                    }}>
                                        <Typography variant="body2" fontWeight={500}>{m.content}</Typography>
                                    </Paper>
                                    <Typography variant="caption" sx={{ mt: 0.5, display: 'block', textAlign: m.sender === 'User' ? 'left' : 'right', opacity: 0.6 }}>
                                        {m.sender === 'User' ? 'Patient' : 'You'} • {new Date(m.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>

                        {/* Message Input */}
                        <Paper elevation={0} sx={{ p: 3, borderTop: '1px solid', borderColor: 'divider', borderRadius: 0, bgcolor: mode === 'light' ? 'white' : '#111827' }}>
                            <Stack direction="row" spacing={2} alignItems="flex-end">
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={selectedConsultation.status === 'Replied' ? 1 : 4}
                                    placeholder={selectedConsultation.status === 'Replied' ? "Edit your response..." : "Provide professional medical advice..."}
                                    value={replyText || (selectedConsultation.status === 'Replied' ? selectedConsultation.reply : '')}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    sx={{ 
                                        '& .MuiOutlinedInput-root': { 
                                            borderRadius: '20px',
                                            bgcolor: mode === 'light' ? '#F8F9FA' : 'rgba(255,255,255,0.02)'
                                        } 
                                    }}
                                />
                                <Button 
                                    variant="contained" 
                                    onClick={handleSendReply}
                                    disabled={!replyText.trim() && selectedConsultation.status === 'Pending'}
                                    sx={{ 
                                        height: '56px', 
                                        borderRadius: '16px', 
                                        px: 4,
                                        fontWeight: 800,
                                        background: 'linear-gradient(135deg, #2EB29B 0%, #00826C 100%)'
                                    }}
                                >
                                    Send
                                </Button>
                            </Stack>
                        </Paper>
                    </>
                ) : (
                    <Stack sx={{ height: '100%' }} justifyContent="center" alignItems="center" spacing={2}>
                        <Avatar sx={{ width: 100, height: 100, bgcolor: 'rgba(46, 178, 155, 0.1)' }}>
                            <PersonSearchIcon sx={{ fontSize: 50, color: '#2EB29B' }} />
                        </Avatar>
                        <Typography variant="h6" fontWeight={800} color="text.secondary">Select a consultation to begin</Typography>
                    </Stack>
                )}
            </Box>
        </Box>
    );
};
