import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Box, Typography, Stack, Paper, Button, CircularProgress, Step, StepLabel, Stepper, Grid, useTheme } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import { useDispatch, useSelector } from 'react-redux';
import { getOrderByIdAsync, selectCurrentOrder, selectOrderFetchStatus } from '../OrderSlice';
import io from 'socket.io-client';

const LiveTracker = () => {
    const { id: orderId } = useParams();
    const dispatch = useDispatch();
    const theme = useTheme();
    const order = useSelector(selectCurrentOrder);
    const fetchStatus = useSelector(selectOrderFetchStatus);
    
    const [liveStatus, setLiveStatus] = useState(null);
    const [liveLocation, setLiveLocation] = useState(null);
    const [estimatedTime, setEstimatedTime] = useState(null);

    useEffect(() => {
        dispatch(getOrderByIdAsync(orderId));
        
        // Connect to local socket server
        const socket = io('http://localhost:8000');
        
        socket.emit('joinOrder', orderId);

        socket.on('locationUpdate', (data) => {
            console.log("📍 Live location received:", data);
            setLiveLocation(data.deliveryLocation);
            setEstimatedTime(data.estimatedDeliveryTime);
            setLiveStatus(data.status);
        });

        socket.on('statusUpdate', (data) => {
            console.log("🔄 Global status updated:", data.status);
            setLiveStatus(data.status);
        });

        return () => socket.disconnect();
    }, [dispatch, orderId]);

    const currentStatus = liveStatus || (order && order.status) || 'Pending';

    if (fetchStatus === 'pending' || !order) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: theme.palette.background.default }}>
                <CircularProgress sx={{ color: '#2EB29B' }} />
            </Box>
        );
    }

    const steps = ['Confirmed', 'Processing', 'Out for delivery', 'Delivered'];
    
    const getActiveStep = (status) => {
        switch(status) {
            case 'Pending': return 1;
            case 'Dispatched': return 2;
            case 'Out for delivery': return 2;
            case 'Delivered': return 3;
            case 'Cancelled': return -1;
            default: return 0;
        }
    };

    const activeStep = getActiveStep(currentStatus);

    const getStatusContent = () => {
        switch(currentStatus) {
            case 'Pending':
                return {
                    icon: <ShoppingBagIcon sx={{ fontSize: 80, color: '#3b82f6' }} />,
                    title: "Order Confirmed",
                    description: "We've received your order. The pharmacy will start processing it shortly.",
                    color: theme.palette.mode === 'light' ? '#eff6ff' : 'rgba(59, 130, 246, 0.1)'
                };
            case 'Dispatched':
            case 'Out for delivery':
                return {
                    icon: <DeliveryDiningIcon sx={{ fontSize: 80, color: '#2EB29B' }} />,
                    title: "Out for Delivery",
                    description: estimatedTime ? `Your order is arriving in ${estimatedTime}.` : "Your order is on its way to your location.",
                    color: theme.palette.mode === 'light' ? '#f0fdf4' : 'rgba(46, 178, 155, 0.1)'
                };
            case 'Delivered':
                return {
                    icon: <CheckCircleIcon sx={{ fontSize: 80, color: '#10b981' }} />,
                    title: "Order Delivered",
                    description: "Your order has been successfully delivered. Thank you for choosing us!",
                    color: theme.palette.mode === 'light' ? '#ecfdf5' : 'rgba(16, 185, 129, 0.1)'
                };
            default:
                return {
                    icon: <LocalPharmacyIcon sx={{ fontSize: 80, color: '#6366f1' }} />,
                    title: "Order Status: " + currentStatus,
                    description: "The pharmacy is preparing your medication. Tracking will be updated soon.",
                    color: theme.palette.mode === 'light' ? '#f5f3ff' : 'rgba(99, 102, 241, 0.1)'
                };
        }
    };

    const statusContent = getStatusContent();

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '100vh', bgcolor: theme.palette.background.default }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
                <Button component={Link} to="/orders" variant="text" startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary' }}>
                    Back to Orders
                </Button>
                <Typography variant="h5" fontWeight={700} color="text.primary">Track Order #${orderId.slice(-6).toUpperCase()}</Typography>
            </Stack>

            <Grid container spacing={4}>
                <Grid item xs={12} lg={8}>
                    <Paper elevation={0} sx={{ 
                        borderRadius: '24px', 
                        overflow: 'hidden', 
                        border: '1px solid', 
                        borderColor: 'divider',
                        bgcolor: 'background.paper' 
                    }}>
                        <Box sx={{ height: { xs: '350px', md: '550px' }, width: '100%', position: 'relative' }}>
                            <Stack alignItems="center" justifyContent="center" height="100%" spacing={3} sx={{ p: 4, textAlign: 'center', bgcolor: theme.palette.mode === 'light' ? 'secondary.main' : 'rgba(255,255,255,0.02)' }}>
                                <Box sx={{ bgcolor: statusContent.color, p: 4, borderRadius: '40px', animation: 'float 3s ease-in-out infinite' }}>
                                    {statusContent.icon}
                                </Box>
                                <Box>
                                    <Typography variant="h4" fontWeight={800} gutterBottom color="text.primary">
                                        {statusContent.title}
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '450px', mx: 'auto' }}>
                                        {statusContent.description}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Box>

                        <Box sx={{ p: 4 }}>
                            <Stepper activeStep={activeStep} alternativeLabel>
                                {steps.map((label) => (
                                    <Step key={label}>
                                        <StepLabel 
                                            sx={{ 
                                                '& .MuiStepLabel-label': { fontWeight: 600, color: 'text.secondary' },
                                                '& .MuiStepLabel-label.Mui-active': { color: 'primary.main' },
                                                '& .MuiStepLabel-label.Mui-completed': { color: 'text.primary' }
                                            }}
                                        >
                                            {label}
                                        </StepLabel>
                                    </Step>
                                ))}
                            </Stepper>
                        </Box>
                    </Paper>
                </Grid>

                <Grid item xs={12} lg={4}>
                    <Stack spacing={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: '24px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                            <Typography variant="h6" gutterBottom fontWeight={700} color="text.primary">Status Details</Typography>
                            <Stack spacing={3} mt={2}>
                                {steps.map((label, idx) => {
                                    const isCompleted = activeStep >= idx;
                                    const isCurrent = activeStep === idx;
                                    return (
                                        <Stack key={label} direction="row" spacing={2} alignItems="center">
                                            <Box sx={{ 
                                                width: 24, height: 24, borderRadius: '50%', 
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                bgcolor: isCompleted ? '#2EB29B' : (theme.palette.mode === 'light' ? '#f1f5f9' : 'rgba(255,255,255,0.1)'),
                                                color: 'white'
                                            }}>
                                                {isCompleted ? <CheckCircleIcon sx={{ fontSize: 20 }} /> : <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#cbd5e1' }} />}
                                            </Box>
                                            <Typography color={isCurrent ? 'primary.main' : isCompleted ? 'text.primary' : 'text.disabled'} fontWeight={isCurrent ? 700 : 500}>
                                                {label} {isCurrent && "(Current State)"}
                                            </Typography>
                                        </Stack>
                                    );
                                })}
                            </Stack>
                        </Paper>

                        <Paper elevation={0} sx={{ p: 3, borderRadius: '24px', border: '1px solid', borderColor: 'divider', bgcolor: theme.palette.mode === 'light' ? '#fafafa' : 'rgba(255,255,255,0.02)' }}>
                            <Typography variant="subtitle2" color="text.secondary" fontWeight={700} gutterBottom>CUSTOMER SUPPORT</Typography>
                            <Typography variant="body2" mb={2} color="text.secondary">Have issues with your order? Our team is available 24/7.</Typography>
                            <Button fullWidth variant="outlined" sx={{ borderRadius: '12px', color: 'text.primary', borderColor: 'divider' }}>Contact Support</Button>
                        </Paper>
                    </Stack>
                </Grid>
            </Grid>

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-12px); }
                }
            `}} />
        </Box>
    );
};

export default LiveTracker;
