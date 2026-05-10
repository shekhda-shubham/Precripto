import React, { useState } from 'react';
import { Box, Paper, TextField, Typography, Stack, IconButton, Avatar, Button, useTheme } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import CloseIcon from '@mui/icons-material/Close';

// Redux and Routing
import { useDispatch, useSelector } from 'react-redux';
import { selectProducts } from '../products/ProductSlice';
import { Link } from 'react-router-dom';
import { axiosi } from '../../config/axios';

// UI and Formatting
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

/**
 * AI ChatBot Component for Precripto
 */
const QUICK_ACTIONS = [
    { label: '💊 Medicine Help', query: 'I need help finding a medicine for my symptoms.' },
    { label: '📦 Order Tracking', query: 'How can I track my current order status?' },
    { label: '🔔 set reminder', query: 'How can I set a reminder for my regular medicines?' },
    { label: '👨‍⚕️ Health Advice', query: 'I need some general health and wellness advice.' }
];

const STATIC_RESPONSES = {
    'How can I track my current order status?': "You can track your orders by clicking on your **Profile icon** in the top right and selecting **'My Orders'**. There you will find real-time status updates and delivery tracking for all your purchases.",
    'How can I set a reminder for my regular medicines?': "To set a medication reminder, navigate to any medicine's detail page or visit your **Profile > Reminders** section. We'll send you notifications to ensure you never miss a dose!",
    'I need help finding a medicine for my symptoms.': "Sure! I can help you find the right medication. **Please describe your symptoms below** (e.g. headache, fever, cough), and I'll suggest the best matches from our pharmacy.",
    'I need some general health and wellness advice.': "For general wellness: 💧 Stay hydrated, 😴 aim for 8 hours of sleep, and 🥗 eat a balanced diet. If you're feeling unwell, please describe your symptoms or consult a professional.",
    'Back to Main Menu': "How else can I assist you today? Please select an option from our main menu below."
};

export const ChatBot = ({ isPopup = false, onClose = null }) => {
    // States
    const [messages, setMessages] = useState([
        { 
            sender: 'bot', 
            text: "Hello! I'm your Precripto AI assistant. How can I help you today? Please choose an option below to get started.",
            actions: QUICK_ACTIONS
        }
    ]);
    const [inputQuery, setInputQuery] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [canType, setCanType] = useState(false);
    const scrollRef = React.useRef(null);

    const theme = useTheme();

    // Auto-scroll logic
    React.useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);
    
    const handleSend = async (queryOverride = null, msgIndex = null) => {
        const query = queryOverride || inputQuery;
        if (!query.trim()) return;

        // 1. Update UI with user message
        const newUserMsg = { sender: 'user', text: query };
        setMessages(prev => [...prev, newUserMsg]);
        setInputQuery('');
        setIsTyping(true);

        // 2. Clear previous actions from the bot's message if any
        if (msgIndex !== null) {
            setMessages(prev => {
                const refreshed = [...prev];
                if (refreshed[msgIndex]) refreshed[msgIndex].actions = null;
                return refreshed;
            });
        }

        try {
            // 3. Handle Static/Direct Responses
            if (STATIC_RESPONSES[query]) {
                setTimeout(() => {
                    setMessages(prev => [...prev, { 
                        sender: 'bot', 
                        text: STATIC_RESPONSES[query],
                        actions: query === 'I need help finding a medicine for my symptoms.' ? [] : QUICK_ACTIONS
                    }]);
                    if (query === 'I need help finding a medicine for my symptoms.') setCanType(true);
                    setIsTyping(false);
                }, 800);
                return;
            }

            // 4. Handle AI Symptom-Based Recommendations
            const response = await axiosi.post('/chatbot', { 
                message: query,
                history: messages.map(m => ({ role: m.sender === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }))
            });

            if (response.data) {
                setMessages(prev => [...prev, { 
                    sender: 'bot', 
                    text: response.data.message,
                    products: response.data.products,
                    actions: [{ label: '🏠 Main Menu', query: 'Back to Main Menu' }]
                }]);
            }
        } catch (error) {
            console.error("AI Assistant Error:", error);
            setMessages(prev => [...prev, { 
                sender: 'bot', 
                text: "I'm having trouble connecting to my central diagnostic database. Please check your internet or try again later.",
                actions: QUICK_ACTIONS
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <Paper 
            elevation={3} 
            sx={{ 
                width: '100%', 
                height: isPopup ? '100%' : '85vh', 
                borderRadius: isPopup ? '0' : '24px', 
                border: isPopup ? 'none' : '1px solid', 
                borderColor: 'divider',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: 'background.paper',
                backgroundImage: 'none'
            }}
        >
            {/* Header */}
            <Box 
                sx={{ 
                    p: 2, 
                    backgroundColor: theme.palette.primary.main, 
                    color: 'white', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between'
                }}
            >
                <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 40, height: 40 }}>
                        <SmartToyIcon />
                    </Avatar>
                    <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>AI Assistant</Typography>
                        <Typography variant="caption">Online</Typography>
                    </Box>
                </Stack>
                {isPopup && onClose && (
                    <IconButton size="small" onClick={onClose} sx={{ color: 'white' }}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                )}
            </Box>

            {/* Chat Area */}
            <Box 
                ref={scrollRef}
                sx={{ 
                    p: 2, 
                    flex: 1, 
                    overflowY: 'auto', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: 2,
                    backgroundColor: theme.palette.mode === 'light' ? '#F9FAFB' : 'rgba(0,0,0,0.1)'
                }}
            >
                <AnimatePresence>
                    {messages.map((msg, index) => (
                        <Box 
                            key={index} 
                            sx={{ 
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                maxWidth: '85%'
                            }}
                        >
                            <Paper 
                                elevation={0}
                                sx={{ 
                                    p: 1.5, 
                                    borderRadius: 3,
                                    backgroundColor: msg.sender === 'user' 
                                        ? 'primary.main' 
                                        : (theme.palette.mode === 'light' ? '#FFFFFF' : '#1E293B'),
                                    color: msg.sender === 'user' ? 'white' : 'text.primary',
                                    border: theme.palette.mode === 'light' ? '1px solid #F1F1F1' : '1px solid rgba(255,255,255,0.05)',
                                    '& p': { margin: 0 }
                                }}
                            >
                                <ReactMarkdown>{msg.text}</ReactMarkdown>
                            </Paper>
                            
                            {msg.products && msg.products.length > 0 && (
                                <Stack spacing={1} sx={{ mt: 1 }}>
                                    {msg.products.map(p => (
                                        <Button 
                                            key={p._id} 
                                            component={Link} 
                                            to={`/product-details/${p._id}`} 
                                            variant="outlined" 
                                            size="small" 
                                            fullWidth 
                                            sx={{ 
                                                textTransform: 'none', 
                                                justifyContent: 'flex-start',
                                                borderRadius: '10px',
                                                bgcolor: 'background.paper',
                                                borderColor: 'divider',
                                                color: 'text.primary',
                                                '&:hover': { bgcolor: 'action.hover' }
                                            }}
                                        >
                                            {p.title} - ₹{p.price}
                                        </Button>
                                    ))}
                                </Stack>
                            )}
                            
                            {msg.sender === 'bot' && msg.actions && (
                                <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 1 }}>
                                    {msg.actions.map((act, i) => (
                                        <Button 
                                            key={i} 
                                            size="small" 
                                            variant="outlined" 
                                            onClick={() => handleSend(act.query, index)} 
                                            sx={{ 
                                                borderRadius: 4,
                                                borderColor: 'primary.main',
                                                color: 'primary.main',
                                                fontWeight: 600,
                                                textTransform: 'none'
                                            }}
                                        >
                                            {act.label}
                                        </Button>
                                    ))}
                                </Stack>
                            )}
                        </Box>
                    ))}
                    {isTyping && <Typography variant="caption" sx={{ ml: 1, color: 'text.secondary' }}>Typing...</Typography>}
                </AnimatePresence>
            </Box>

            {/* Input */}
            <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', backgroundColor: 'background.paper' }}>
                <Stack direction="row" spacing={1}>
                    <TextField 
                        fullWidth 
                        size="small" 
                        placeholder={canType ? "Describe symptoms..." : "Select an option above..."}
                        value={inputQuery}
                        disabled={!canType}
                        onChange={(e) => setInputQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '12px',
                                color: 'text.primary'
                            }
                        }}
                    />
                    <IconButton 
                        onClick={() => handleSend()} 
                        disabled={!inputQuery.trim()}
                        sx={{ color: 'primary.main' }}
                    >
                        <SendIcon />
                    </IconButton>
                </Stack>
            </Box>
        </Paper>
    );
};
