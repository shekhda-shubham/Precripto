import React, { useState } from 'react';
import { Fab, Box, Zoom, Fade, IconButton, Paper, Typography } from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CloseIcon from '@mui/icons-material/Close';
import { ChatBot } from './ChatBot';

export const ChatBotTrigger = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const toggleChat = () => {
        setIsOpen((prev) => !prev);
    };

    return (
        <Box sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 1100 }}>
            {/* Pop-up Chat Window */}
            <Fade in={isOpen}>
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: 80,
                            right: 0,
                            width: { xs: '320px', sm: '400px' },
                            height: { xs: '450px', sm: '550px' }, 
                            maxHeight: '80vh',
                            display: isOpen ? 'block' : 'none',
                            boxShadow: '0 12px 48px rgba(0,0,0,0.15)',
                            borderRadius: '24px',
                            overflow: 'hidden',
                            backgroundColor: 'white'
                        }}
                    >
                        <Paper elevation={0} sx={{ height: '100%', borderRadius: '24px', position: 'relative' }}>
                        <ChatBot isPopup={true} onClose={toggleChat} />
                    </Paper>
                </Box>
            </Fade>

            {/* Floating Action Button */}
            <Fab
                onClick={toggleChat}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                sx={{
                    backgroundColor: isOpen ? '#EF4444' : '#2EB29B',
                    color: 'white',
                    '&:hover': {
                        backgroundColor: isOpen ? '#DC2626' : '#238E7B',
                        transform: 'scale(1.1)'
                    },
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 8px 32px rgba(46, 178, 155, 0.3)'
                }}
                aria-label="chat"
            >
                {isOpen ? <CloseIcon /> : <SmartToyIcon />}
            </Fab>
            
            {/* Tooltip-like Greet Bubble */}
            {!isOpen && (
                <Fade in={isHovered}>
                    <Paper
                        elevation={4}
                        sx={{
                            position: 'absolute',
                            bottom: 20,
                            right: 70,
                            py: 1,
                            px: 2,
                            borderRadius: '12px 12px 0 12px',
                            backgroundColor: '#FFF',
                            border: '1px solid #E5E7EB',
                            whiteSpace: 'nowrap',
                            pointerEvents: 'none'
                        }}
                    >
                        <Typography variant="body2" fontWeight={600} color="#374151">
                            Happy to Assist!
                        </Typography>
                    </Paper>
                </Fade>
            )}
        </Box>
    );
};
