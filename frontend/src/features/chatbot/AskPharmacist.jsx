import React, { useState, useEffect, useRef } from 'react';
import { 
  Box, IconButton, Tooltip, Zoom, Drawer, Typography, Stack, 
  TextField, Button, useTheme, Paper, Avatar, Divider, Chip, Badge, keyframes
} from '@mui/material';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import InboxIcon from '@mui/icons-material/Inbox';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  createConsultationAsync, 
  selectConsultationStatus, 
  selectConsultationSuccessMessage, 
  clearConsultationSuccess, 
  selectConsultations, 
  fetchConsultationsByUserAsync,
  fetchConsultationsBySellerAsync,
  replyToConsultationAsync,
  receiveMessage,
  updateConsultation
} from '../consultation/ConsultationSlice';
import io from 'socket.io-client';
import { selectLoggedInUser } from '../auth/AuthSlice';

export const AskPharmacist = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [subject, setSubject] = useState('');
    const theme = useTheme();
    const mode = theme.palette.mode;

    const dispatch = useDispatch();
    const consultations = useSelector(selectConsultations);
    const chatItems = consultations; // Alias for mapping
    const status = useSelector(selectConsultationStatus);
    const loggedUser = useSelector(selectLoggedInUser);
    const successMessage = useSelector(selectConsultationSuccessMessage);
    const navigate = useNavigate();
    const chatEndRef = useRef(null);

    // Admin/Seller Specific State
    const [adminSelectedConsultation, setAdminSelectedConsultation] = useState(null);
    const isAdmin = loggedUser?.isAdmin || loggedUser?.role === 'SELLER';

    // Socket.io for Real-Time Communication
    useEffect(() => {
        const socket = io('http://localhost:8000');
        
        // Join rooms for all consultations the user has
        consultations?.forEach(c => {
            socket.emit('joinConsultation', c._id);
        });

        // Listen for new messages
        socket.on('receiveConsultationMessage', (payload) => {
            dispatch(receiveMessage(payload));
        });

        return () => socket.disconnect();
    }, [consultations, dispatch]);

    // Fetch appropriate consultations when drawer opens
    useEffect(() => {
        if (isOpen && loggedUser?._id) {
            if (isAdmin) {
                dispatch(fetchConsultationsBySellerAsync(loggedUser._id));
            } else {
                dispatch(fetchConsultationsByUserAsync(loggedUser._id));
            }
        }
    }, [isOpen, loggedUser?._id, dispatch, isAdmin]);

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage);
            dispatch(clearConsultationSuccess());
            setMessage('');
            setSubject('');
            // If admin replied, don't close the chat, just refresh
            if (isAdmin) {
                dispatch(fetchConsultationsBySellerAsync(loggedUser._id));
            }
        }
    }, [successMessage, dispatch, isAdmin, loggedUser?._id]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!loggedUser) {
            toast.warning("Please login to consult a pharmacist");
            navigate("/login");
            return;
        }

        const targetConsultation = isAdmin ? adminSelectedConsultation : null;
        
        if (!message || (!subject && !targetConsultation && consultations.length === 0)) {
            toast.warning("Please fill in the required fields");
            return;
        }

        if (isAdmin && targetConsultation) {
            // Admin Replying
            dispatch(replyToConsultationAsync({ 
                consultationId: targetConsultation._id, 
                reply: message 
            }));
        } else {
            // User Sending New Message
            const consultationData = {
                user: loggedUser._id,
                subject: subject || "Continuing Consultation",
                message,
                status: 'Pending'
            };
            dispatch(createConsultationAsync(consultationData));
        }
    };

    const renderChatRoom = (chatItems, isInboxRoom = false) => {
        const activeChat = isInboxRoom ? adminSelectedConsultation : null;
        
        return (
            <Box sx={{ 
                flexGrow: 1, 
                overflowY: 'auto', 
                p: 2, 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 1,
                bgcolor: mode === 'light' ? '#F8F9FA' : '#0F172A' 
            }}>
                {isAdmin ? (
                    <>
                        {!adminSelectedConsultation ? (
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="h6" fontWeight={900} sx={{ mb: 2, px: 1 }}>Pharmacist Inbox</Typography>
                                <Stack spacing={0}>
                                    {consultations?.map((item) => (
                                        <Box 
                                            key={item._id}
                                            onClick={() => setAdminSelectedConsultation(item)}
                                            sx={{ 
                                                p: 2, 
                                                cursor: 'pointer', 
                                                borderRadius: 3,
                                                mb: 1,
                                                transition: '0.2s',
                                                border: '1px solid',
                                                borderColor: 'divider',
                                                bgcolor: (mode === 'light' ? 'white' : '#1E293B'),
                                                '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }
                                            }}
                                        >
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Badge color="warning" variant="dot" invisible={item.status === 'Replied'}>
                                                    <Avatar sx={{ bgcolor: '#E0F2F1', color: '#2EB29B' }}>{item.user?.name?.charAt(0) || 'P'}</Avatar>
                                                </Badge>
                                                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                                    <Stack direction="row" justifyContent="space-between">
                                                        <Typography variant="subtitle2" fontWeight={800} noWrap>{item.user?.name || 'Anonymous Patient'}</Typography>
                                                        <Typography variant="caption" color="text.secondary">{new Date(item.updatedAt).toLocaleDateString()}</Typography>
                                                    </Stack>
                                                    <Typography variant="body2" color="text.secondary" noWrap sx={{ opacity: 0.8 }}>
                                                        {item.messages?.[item.messages.length - 1]?.content}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Box>
                                    ))}
                                    {consultations?.length === 0 && (
                                        <Box sx={{ textAlign: 'center', py: 10, opacity: 0.5 }}>
                                            <InboxIcon sx={{ fontSize: 48, mb: 1 }} />
                                            <Typography>No patient queries today!</Typography>
                                        </Box>
                                    )}
                                </Stack>
                            </Box>
                        ) : (
                            <>
                                {activeChat?.messages?.map((m, idx) => (
                                    <Box key={idx} sx={{ alignSelf: m.sender === 'User' ? 'flex-start' : 'flex-end', maxWidth: '85%', mb: 1 }}>
                                        <Paper 
                                            sx={{ 
                                                p: 1.5, 
                                                borderRadius: m.sender === 'User' ? '15px 15px 15px 2px' : '15px 15px 2px 15px', 
                                                bgcolor: m.sender === 'User' ? (mode === 'light' ? 'white' : '#1E293B') : '#2EB29B', 
                                                color: m.sender === 'User' ? 'text.primary' : 'white',
                                                border: m.sender === 'User' ? '1px solid #F1F1F1' : 'none',
                                                boxShadow: m.sender === 'User' ? '0 2px 8px rgba(0,0,0,0.05)' : '0 4px 12px rgba(46, 178, 155, 0.2)'
                                            }}
                                        >
                                            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', fontWeight: 800, mb: 0.5 }}>
                                                {m.sender === 'User' ? 'PATIENT' : 'YOUR RESPONSE'}
                                            </Typography>
                                            <Typography variant="body2">{m.content}</Typography>
                                        </Paper>
                                        <Typography variant="caption" sx={{ mt: 0.5, display: 'block', textAlign: m.sender === 'User' ? 'left' : 'right', opacity: 0.6 }}>
                                            {new Date(m.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Typography>
                                    </Box>
                                ))}
                            </>
                        )}
                    </>
                ) : (
                    chatItems?.map((chat) => (
                        <Box key={chat._id} sx={{ mb: 4 }}>
                            <Typography variant="caption" color="primary" fontWeight={800} sx={{ mb: 1, display: 'block', textAlign: 'center', opacity: 0.7 }}>
                                TOPIC: {chat.subject}
                            </Typography>
                            {chat.messages?.map((m, idx) => (
                                <Box key={idx} sx={{ alignSelf: m.sender === 'User' ? 'flex-end' : 'flex-start', maxWidth: '85%', mb: 1, ml: m.sender === 'User' ? 'auto' : 0 }}>
                                    <Paper 
                                        sx={{ 
                                            p: 1.5, 
                                            borderRadius: m.sender === 'User' ? '15px 15px 2px 15px' : '15px 15px 15px 2px', 
                                            bgcolor: m.sender === 'User' ? '#2EB29B' : (mode === 'light' ? 'white' : '#1E293B'), 
                                            color: m.sender === 'User' ? 'white' : 'text.primary',
                                            border: m.sender === 'User' ? 'none' : '1px solid #F1F1F1',
                                            boxShadow: m.sender === 'User' ? '0 4px 12px rgba(46, 178, 155, 0.2)' : '0 2px 8px rgba(0,0,0,0.05)'
                                        }}
                                    >
                                        <Typography variant="body2">{m.content}</Typography>
                                    </Paper>
                                    <Typography variant="caption" sx={{ mt: 0.2, display: 'block', textAlign: m.sender === 'User' ? 'right' : 'left', opacity: 0.6 }}>
                                        {new Date(m.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    ))
                )}
                <div ref={chatEndRef} />
            </Box>
        );
    };

    return (
        <>
            <Tooltip title={isAdmin ? "Pharmacist Inbox" : "Chat with Pharmacist"} placement="left">
                <IconButton
                    onClick={() => setIsOpen(true)}
                    sx={{
                        position: 'fixed',
                        bottom: '110px', 
                        right: '30px',
                        width: '60px',
                        height: '60px',
                        backgroundColor: '#2EB29B',
                        color: 'white',
                        boxShadow: '0 8px 32px rgba(46, 178, 155, 0.4)',
                        zIndex: 1000,
                        '&:hover': { 
                            backgroundColor: '#00826C',
                            transform: 'scale(1.1) rotate(5deg)',
                        },
                        transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    }}
                >
                    <HealthAndSafetyIcon fontSize="large" />
                </IconButton>
            </Tooltip>

            <Drawer
                anchor="right"
                open={isOpen}
                onClose={() => setIsOpen(false)}
                PaperProps={{
                    sx: {
                        width: { xs: '100%', sm: '420px' },
                        backgroundColor: mode === 'light' ? '#FDFDFD' : '#0F172A',
                        backgroundImage: 'none',
                    }
                }}
            >
                <Box component="form" onSubmit={handleSubmit} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    
                    {/* Header */}
                    <Box sx={{ p: 2, background: 'linear-gradient(135deg, #2EB29B 0%, #00826C 100%)', color: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Stack direction="row" spacing={1.5} alignItems="center">
                                <Avatar sx={{ bgcolor: 'white', width: 40, height: 40 }}>
                                    {isAdmin ? <InboxIcon sx={{ color: '#2EB29B' }} /> : <MedicalInformationIcon sx={{ color: '#2EB29B' }} />}
                                </Avatar>
                                <Box>
                                    <Typography variant="subtitle1" fontWeight={800}>{isAdmin ? "Pharmacist Inbox" : "Pharmacist Support"}</Typography>
                                    <Typography variant="caption" sx={{ opacity: 0.9 }}>{isAdmin ? "Manage consultations" : "Certified professional guidance"}</Typography>
                                </Box>
                            </Stack>
                            <IconButton onClick={() => setIsOpen(false)} sx={{ color: 'white' }}>
                                <CloseIcon />
                            </IconButton>
                        </Stack>
                    </Box>

                    {/* Conditional Body */}
                    {isAdmin && !adminSelectedConsultation ? (
                        /* Admin View: Inbox List */
                        <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
                            {consultations.length === 0 ? (
                                <Stack sx={{ height: '100%', p: 4 }} justifyContent="center" alignItems="center">
                                    <Typography color="text.secondary">No incoming queries at the moment.</Typography>
                                </Stack>
                            ) : (
                                <Stack spacing={0}>
                                    {consultations?.map((item) => (
                                        <Box 
                                            key={item._id}
                                            onClick={() => setAdminSelectedConsultation(item)}
                                            sx={{ 
                                                p: 2.5, 
                                                cursor: 'pointer',
                                                borderBottom: '1px solid',
                                                borderColor: 'divider',
                                                '&:hover': { bgcolor: 'rgba(46, 178, 155, 0.05)' }
                                            }}
                                        >
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Badge color="warning" variant="dot" invisible={item.status === 'Replied'}>
                                                    <Avatar sx={{ bgcolor: '#E0F2F1', color: '#2EB29B' }}>{item.user?.name?.charAt(0) || 'P'}</Avatar>
                                                </Badge>
                                                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                                    <Stack direction="row" justifyContent="space-between">
                                                        <Typography variant="subtitle2" fontWeight={800} noWrap>{item.user?.name || 'Anonymous Patient'}</Typography>
                                                        <Typography variant="caption" color="text.secondary">{new Date(item.createdAt).toLocaleDateString()}</Typography>
                                                    </Stack>
                                                    <Typography variant="body2" color="text.secondary" noWrap>{item.message}</Typography>
                                                </Box>
                                                <ArrowForwardIosIcon sx={{ fontSize: 14, opacity: 0.3 }} />
                                            </Stack>
                                        </Box>
                                    ))}
                                </Stack>
                            )}
                        </Box>
                    ) : isAdmin && adminSelectedConsultation ? (
                        /* Admin View: Chat Room */
                        renderChatRoom(null, true)
                    ) : (
                        /* User View: Chat History */
                        renderChatRoom(consultations, false)
                    )}

                    {/* Footer Input - Always shown except for User with no messages yet */}
                    {(!isAdmin && consultations.length === 0) ? (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <TextField 
                                label="What's on your mind?" 
                                placeholder="e.g. Side effects, dosage..." 
                                fullWidth 
                                value={subject} 
                                onChange={(e) => setSubject(e.target.value)} 
                                sx={{ mb: 2 }}
                            />
                            <TextField 
                                label="Details" 
                                multiline 
                                rows={4} 
                                fullWidth 
                                value={message} 
                                onChange={(e) => setMessage(e.target.value)} 
                            />
                            <Button fullWidth variant="contained" sx={{ mt: 2, borderRadius: 4 }} onClick={handleSubmit}>Send First Message</Button>
                        </Box>
                    ) : (
                        /* Message Input Area (Conditional for Admin) */
                        ((isAdmin && adminSelectedConsultation) || !isAdmin) && (
                            <Box sx={{ p: 2, backgroundColor: mode === 'light' ? '#FFFFFF' : '#111827', borderTop: '1px solid', borderColor: 'divider' }}>
                                {/* Subject (Only for first-time queries) */}
                                {!isAdmin && chatItems.length === 0 && (
                                    <TextField
                                        fullWidth
                                        placeholder="Consultation Subject (e.g. Headache, Dosage Help)"
                                        variant="outlined"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                    />
                                )}

                                <Stack direction="row" spacing={1} alignItems="flex-end">
                                    <TextField
                                        fullWidth
                                        multiline
                                        maxRows={4}
                                        placeholder={isAdmin ? "Provide professional advice..." : (chatItems.length > 0 ? "Type your message..." : "How can our pharmacist help you today?")}
                                        variant="outlined"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '24px', bgcolor: mode === 'light' ? '#F8F9FA' : '#1E293B' } }}
                                    />
                                    <IconButton 
                                        onClick={handleSubmit} 
                                        disabled={status === 'pending' || !message.trim()}
                                        sx={{ 
                                            bgcolor: '#2EB29B', 
                                            color: 'white', 
                                            width: 48, 
                                            height: 48, 
                                            flexShrink: 0,
                                            mb: 0.5,
                                            '&:hover': { bgcolor: '#00826C' } 
                                        }}
                                    >
                                        <SendIcon />
                                    </IconButton>
                                </Stack>
                            </Box>
                        )
                    )}
                </Box>
            </Drawer>
        </>
    );
};
