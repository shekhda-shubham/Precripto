import {
    Box, Stack, TextField, Typography, Button, Radio, Paper, IconButton, useTheme, useMediaQuery
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { toast } from 'react-toastify';
import Lottie from 'lottie-react';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { loadingAnimation } from '../../../assets';
import React, { useEffect, useState } from 'react';
import { Cart } from '../../cart/components/Cart';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { addAddressAsync, selectAddressAddStatus, selectAddresses, resetAddressAddStatus } from '../../address/AddressSlice';
import { selectLoggedInUser } from '../../auth/AuthSlice';
import { Link, useNavigate } from 'react-router-dom';
import { createOrderAsync, selectCurrentOrder, selectOrderStatus } from '../../order/OrderSlice';
import { uploadPrescription } from '../../order/OrderApi';
import { resetCartByUserIdAsync, selectCartItems } from '../../cart/CartSlice';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PaymentOutlinedIcon from '@mui/icons-material/PaymentOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import AddHomeOutlinedIcon from '@mui/icons-material/AddHomeOutlined';
import { SHIPPING, TAXES } from '../../../constants';
import { motion, AnimatePresence } from 'framer-motion';
export const Checkout = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const loggedInUser = useSelector(selectLoggedInUser);
    const cartItems = useSelector(selectCartItems);
    const orderStatus = useSelector(selectOrderStatus);
    const currentOrder = useSelector(selectCurrentOrder);
    const addressAddStatus = useSelector(selectAddressAddStatus);

    // Fix: Ensure addresses exist before using
    const addresses = useSelector(selectAddresses) || [];
    const [selectedAddress, setSelectedAddress] = useState(addresses.length ? addresses[0] : null);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('COD');
    const [isEmergencyDelivery, setIsEmergencyDelivery] = useState(false);
    const [setReminder, setSetReminder] = useState(false);
    const [reminderDate, setReminderDate] = useState('');
    const [prescriptionFile, setPrescriptionFile] = useState(null);
    
    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    const subtotal = cartItems.reduce((acc, item) => (item.product.price * item.quantity) + acc, 0);
    const emergencyCharge = isEmergencyDelivery ? Math.round(subtotal * 0.05) : 0;
    const orderTotal = subtotal + SHIPPING + TAXES + emergencyCharge;

    const theme = useTheme();
    const is900 = useMediaQuery(theme.breakpoints.down(900));
    const is480 = useMediaQuery(theme.breakpoints.down(480));

    // Ensure selectedAddress updates when addresses change
    useEffect(() => {
        if (addresses.length > 0) {
            setSelectedAddress(addresses[0]);
        }
    }, [addresses]);

    useEffect(() => {
        if (addressAddStatus === 'fulfilled') {
            reset();
            dispatch(resetAddressAddStatus())
        } else if (addressAddStatus === 'rejected') {
            toast.error('Error adding your address');
        }
    }, [addressAddStatus, reset, dispatch]);

    useEffect(() => {
        if (currentOrder && currentOrder?._id) {
            dispatch(resetCartByUserIdAsync(loggedInUser?._id));
            navigate(`/order-success/${currentOrder?._id}`);
        }
    }, [currentOrder]);

    const handleAddAddress = (data) => {
        const address = { ...data, user: loggedInUser._id };
        dispatch(addAddressAsync(address));
    };

    const isPrescriptionRequired = cartItems.some(item => item.product.isPrescriptionRequired);

    const handleCreateOrder = async () => {
        if (isPrescriptionRequired && !prescriptionFile) {
            toast.error("This order contains medicines that require a doctor's prescription. Please upload your certificate.");
            return;
        }

        let prescriptionPath = null;
        if (prescriptionFile) {
            try {
                const formData = new FormData();
                formData.append('prescription', prescriptionFile);
                const data = await uploadPrescription(formData);
                if (data.fileUrl) {
                    prescriptionPath = data.fileUrl;
                }
            } catch (err) {
                toast.error("Failed to upload prescription. Please try again.");
                return;
            }
        }

        const items = cartItems.map(item => ({ product: item.product._id, quantity: item.quantity, price: item.product.price }));

        const order = {
            user: loggedInUser._id,
            email: loggedInUser.email,
            item: items,
            address: selectedAddress,
            paymentMode: selectedPaymentMethod,
            total: orderTotal,
            isEmergencyDelivery,
            prescriptionImage: prescriptionPath, // Now storing the URL path
            prescriptionStatus: isPrescriptionRequired ? 'Pending' : 'Approved', 
            reminderDate: setReminder && reminderDate ? reminderDate : null
        };


        if (selectedPaymentMethod === 'CARD' && !isPrescriptionRequired) {
            handleRazorpayPayment(order);
        } else {
            if (isPrescriptionRequired) {
                toast.info("Prescription received! High-priority verification started. You can pay after admin approval.");
            }
            sendInvoiceEmail(order);
            dispatch(createOrderAsync(order));
        }
    };

    // ✅ Razorpay Integration
    const handleRazorpayPayment = (order) => {
        const options = {
            key: "rzp_test_wKtJ0ZF5wD5104", // Replace with your Razorpay Key
            amount: order.total * 100, // Convert to paise
            currency: "INR",
            name: "My Shop",
            description: "Order Payment",
            image: "/logo.png",
            // handler: function (response) {
            //     console.log(response);
            //     dispatch(createOrderAsync({ ...order, paymentId: response.razorpay_payment_id }));
                
            // },
            handler: function (response) {
                console.log(response);
                const items = cartItems.map(item => ({ product: item.product._id, quantity: item.quantity, price: item.product.price }));
                const finalOrder = {
                    user: loggedInUser._id,
                    email: loggedInUser.email,
                    item: items,
                    address: selectedAddress,
                    paymentMode: selectedPaymentMethod,
                    total: orderTotal,
                    paymentId: response.razorpay_payment_id,
                    paymentStatus: 'Paid',
                    prescriptionImage: order.prescriptionImage,
                    prescriptionStatus: order.prescriptionStatus,
                    isEmergencyDelivery,
                    reminderDate: setReminder && reminderDate ? reminderDate : null
                };
                dispatch(createOrderAsync(finalOrder)).then(() => {
                    sendInvoiceEmail(finalOrder); // ✅ Send invoice after successful payment
                });
            },
            prefill: {
                name: loggedInUser.name,
                email: loggedInUser.email,
                contact: loggedInUser.phone
            },
            theme: {
                color: "#3399cc"
            }
        };

        if (!window.Razorpay) {
            alert("Razorpay SDK failed to load. Are you online?");
            return;
        }

        const rzp1 = new window.Razorpay(options);
        rzp1.open();
    };

    const sendInvoiceEmail = async (finalOrder) => {
        try {
          const res = await fetch('http://localhost:8000/mail/service/send/invoice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(finalOrder)
          });
      
          if (res.ok) {
            console.log("✅ Invoice email sent");
          } else {
            console.error("❌ Email failed");
          }
        } catch (error) {
          console.error("❌ Error sending invoice:", error);
        }
      };
      

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration: 0.6, staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0 }
    };

    return (
        <Stack 
            component={motion.div}
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            direction={is900 ? "column" : "row"} 
            spacing={is900 ? 5 : 8} 
            sx={{ 
                p: is480 ? 2 : 4, 
                maxWidth: '1300px', 
                mx: 'auto', 
                mb: 10, 
                mt: 4, 
                alignItems: 'flex-start' 
            }}
        >
            {/* Left Section - Shipping Info */}
            <Stack spacing={4} flex={1}>
                {/* Heading */}
                <Stack direction="row" spacing={2} alignItems="center" component={motion.div} variants={itemVariants}>
                    <IconButton 
                        component={Link} 
                        to="/cart" 
                        sx={{ 
                            backgroundColor: '#FFF', 
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                            '&:hover': { backgroundColor: '#F8F9FA' }
                        }}
                    >
                        <ArrowBackIcon fontSize="small" sx={{ color: '#2EB29B' }} />
                    </IconButton>
                    <Box>
                        <Typography variant='h4' fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>Checkout</Typography>
                        <Typography variant="body2" color="text.secondary">Complete your order in few easy steps</Typography>
                    </Box>
                </Stack>

                {/* Address Form */}
                <Paper 
                    component={motion.div}
                    variants={itemVariants}
                    elevation={0} 
                    sx={{ 
                        p: is480 ? 3 : 5, 
                        borderRadius: '32px', 
                        border: '1px solid #F1F1F1', 
                        backgroundColor: '#FFF',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <Box sx={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', backgroundColor: '#2EB29B' }} />
                    
                    <Stack component='form' noValidate spacing={3} onSubmit={handleSubmit(handleAddAddress)}>
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                            <AddHomeOutlinedIcon sx={{ color: '#2EB29B' }} />
                            <Typography variant="h6" fontWeight={800}>Add New Address</Typography>
                        </Stack>
                        
                        <TextField 
                            fullWidth 
                            label="Address Title" 
                            placeholder="Home, Office, etc."
                            variant="outlined"
                            {...register("type", { required: "Type is required" })} 
                            error={!!errors.type}
                            helperText={errors.type?.message}
                        />
                        <TextField 
                            fullWidth 
                            label="Street Address" 
                            variant="outlined"
                            {...register("street", { required: "Street is required" })} 
                            error={!!errors.street}
                            helperText={errors.street?.message}
                        />
                        
                        <Stack direction={is480 ? "column" : "row"} spacing={2}>
                            <TextField fullWidth label="City" {...register("city", { required: true })} />
                            <TextField fullWidth label="State" {...register("state", { required: true })} />
                        </Stack>
                        
                        <Stack direction={is480 ? "column" : "row"} spacing={2}>
                            <TextField fullWidth label="Country" {...register("country", { required: true })} />
                            <TextField fullWidth label="Postal Code" type='number' {...register("postalCode", { required: true })} />
                        </Stack>
                        
                        <TextField 
                            fullWidth 
                            label="Phone Number" 
                            type='tel' 
                            {...register("phoneNumber", { required: true })} 
                        />

                        <Stack direction="row" justifyContent="flex-end" spacing={2} sx={{ mt: 2 }}>
                            <Button 
                                variant="text" 
                                onClick={() => reset()} 
                                sx={{ borderRadius: '14px', px: 3, color: 'text.secondary' }}
                            >
                                Reset Form
                            </Button>
                            <LoadingButton 
                                loading={addressAddStatus === 'pending'} 
                                type='submit' 
                                variant='contained'
                                sx={{ 
                                    borderRadius: '14px', 
                                    px: 5, 
                                    height: '3.2rem',
                                    boxShadow: '0 8px 20px rgba(46, 178, 155, 0.25)'
                                }}
                            >
                                Save Address
                            </LoadingButton>
                        </Stack>
                    </Stack>
                </Paper>

                {/* Select Address */}
                <Box component={motion.div} variants={itemVariants}>
                    <Typography variant='h6' fontWeight={800} sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#2EB29B' }} />
                        Shipping Destination
                    </Typography>
                    <Stack spacing={2}>
                        <AnimatePresence mode="popLayout">
                        {addresses.map((address, index) => (
                            <Paper 
                                key={address._id} 
                                component={motion.div}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                whileHover={{ y: -2 }}
                                elevation={0}
                                sx={{ 
                                    p: 3, 
                                    borderRadius: '20px', 
                                    border: selectedAddress?._id === address._id ? '2px solid #2EB29B' : '1px solid #F1F1F1',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: 2.5,
                                    cursor: 'pointer',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    backgroundColor: selectedAddress?._id === address._id ? 'rgba(46, 178, 155, 0.03)' : '#FFF',
                                    boxShadow: selectedAddress?._id === address._id ? '0 10px 25px rgba(46, 178, 155, 0.1)' : '0 4px 12px rgba(0,0,0,0.02)',
                                    '&:hover': {
                                        borderColor: selectedAddress?._id === address._id ? '#2EB29B' : '#E0E0E0',
                                        boxShadow: '0 8px 20px rgba(0,0,0,0.05)'
                                    }
                                }}
                                onClick={() => setSelectedAddress(addresses[index])}
                            >
                                <Radio 
                                    checked={selectedAddress?._id === address._id} 
                                    sx={{ 
                                        mt: -0.5,
                                        color: '#E0E0E0', 
                                        '&.Mui-checked': { color: '#2EB29B' } 
                                    }}
                                />
                                <Box sx={{ flex: 1 }}>
                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                        <Typography variant="subtitle1" fontWeight={800} sx={{ color: selectedAddress?._id === address._id ? '#2EB29B' : 'inherit' }}>
                                            {address.type}
                                        </Typography>
                                        {selectedAddress?._id === address._id && (
                                            <Box sx={{ px: 1.5, py: 0.5, backgroundColor: '#2EB29B', borderRadius: '8px' }}>
                                                <Typography variant="caption" sx={{ color: '#FFF', fontWeight: 700 }}>Selected</Typography>
                                            </Box>
                                        )}
                                    </Stack>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.7 }}>
                                        {address.street}, {address.city}, {address.state}<br />
                                        {address.country} - {address.postalCode}
                                    </Typography>
                                    <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                                            Contact:
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: '#1A1A1A', fontWeight: 700 }}>
                                            {address.phoneNumber}
                                        </Typography>
                                    </Stack>
                                </Box>
                            </Paper>
                        ))}
                        </AnimatePresence>
                    </Stack>
                </Box>

                {/* Delivery Option */}
                <Box component={motion.div} variants={itemVariants}>
                    <Typography variant='h6' fontWeight={800} sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#2EB29B' }} />
                        Delivery Method
                    </Typography>
                    <Paper elevation={0} sx={{ borderRadius: '24px', border: '1px solid #F1F1F1', overflow: 'hidden', backgroundColor: '#FFF' }}>
                        <Stack 
                            direction="row" 
                            alignItems="center" 
                            sx={{ 
                                p: 3, 
                                borderBottom: '1px solid #F8F9FA', 
                                cursor: 'pointer', 
                                transition: '0.2s',
                                '&:hover': { backgroundColor: 'rgba(46, 178, 155, 0.02)' },
                                backgroundColor: !isEmergencyDelivery ? 'rgba(46, 178, 155, 0.02)' : 'transparent'
                            }} 
                            onClick={() => setIsEmergencyDelivery(false)}
                        >
                            <Radio checked={!isEmergencyDelivery} sx={{ color: '#2EB29B', '&.Mui-checked': { color: '#2EB29B' } }} />
                            <Box sx={{ ml: 1 }}>
                                <Typography fontWeight={800}>Standard Delivery</Typography>
                                <Typography variant="caption" color="text.secondary">Arrives in 3-5 business days • Free Shipping</Typography>
                            </Box>
                        </Stack>
                        <Stack 
                            direction="row" 
                            alignItems="center" 
                            sx={{ 
                                p: 3, 
                                cursor: 'pointer', 
                                transition: '0.2s',
                                '&:hover': { backgroundColor: 'rgba(255, 171, 0, 0.02)' },
                                backgroundColor: isEmergencyDelivery ? 'rgba(255, 171, 0, 0.03)' : 'transparent'
                            }} 
                            onClick={() => setIsEmergencyDelivery(true)}
                        >
                            <Radio checked={isEmergencyDelivery} sx={{ color: '#FFA000', '&.Mui-checked': { color: '#FFA000' } }} />
                            <Box sx={{ ml: 1 }}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography fontWeight={800} color={isEmergencyDelivery ? "#D87D00" : "inherit"}>Emergency Delivery</Typography>
                                    <Box sx={{ px: 1, py: 0.2, backgroundColor: '#FFF4E5', borderRadius: '4px' }}>
                                        <Typography variant="caption" sx={{ color: '#B76E00', fontWeight: 800 }}>FASTEST</Typography>
                                    </Box>
                                </Stack>
                                <Typography variant="caption" color="text.secondary">Arrives within 24 hours • 5% Emergency surcharge applies</Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Box>

                {/* Payment Methods */}
                <Box component={motion.div} variants={itemVariants}>
                    <Typography variant='h6' fontWeight={800} sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#2EB29B' }} />
                        Payment Approach
                    </Typography>
                    <Stack direction={is480 ? "column" : "row"} spacing={2}>
                        <Paper 
                            elevation={0} 
                            onClick={() => setSelectedPaymentMethod('COD')}
                            sx={{ 
                                flex: 1,
                                p: 3,
                                borderRadius: '24px',
                                border: selectedPaymentMethod === 'COD' ? '2px solid #2EB29B' : '1px solid #F1F1F1',
                                cursor: 'pointer',
                                transition: '0.3s',
                                backgroundColor: selectedPaymentMethod === 'COD' ? 'rgba(46, 178, 155, 0.03)' : '#FFF',
                                '&:hover': { borderColor: '#2EB29B', boxShadow: '0 8px 20px rgba(0,0,0,0.05)' }
                            }}
                        >
                            <Radio checked={selectedPaymentMethod === 'COD'} sx={{ color: '#2EB29B', mb: 1, p: 0 }} />
                            <Typography fontWeight={800} sx={{ mt: 1 }}>Cash on Delivery</Typography>
                            <Typography variant="caption" color="text.secondary">Pay when you receive</Typography>
                        </Paper>
                        
                        <Paper 
                            elevation={0} 
                            onClick={() => setSelectedPaymentMethod('CARD')}
                            sx={{ 
                                flex: 1,
                                p: 3,
                                borderRadius: '24px',
                                border: selectedPaymentMethod === 'CARD' ? '2px solid #2EB29B' : '1px solid #F1F1F1',
                                cursor: 'pointer',
                                transition: '0.3s',
                                backgroundColor: selectedPaymentMethod === 'CARD' ? 'rgba(46, 178, 155, 0.03)' : '#FFF',
                                '&:hover': { borderColor: '#2EB29B', boxShadow: '0 8px 20px rgba(0,0,0,0.05)' }
                            }}
                        >
                            <Radio checked={selectedPaymentMethod === 'CARD'} sx={{ color: '#2EB29B', mb: 1, p: 0 }} />
                            <Typography fontWeight={800} sx={{ mt: 1 }}>Online Payment</Typography>
                            <Typography variant="caption" color="text.secondary">Card, UPI, Netbanking</Typography>
                        </Paper>
                    </Stack>
                </Box>

                {/* Email Reminder Box */}
                <Box component={motion.div} variants={itemVariants}>
                    <Paper 
                        elevation={0} 
                        sx={{ 
                            p: 3, 
                            borderRadius: '24px', 
                            border: '1px solid #F1F1F1', 
                            backgroundColor: '#FDFDFD',
                            boxShadow: 'inset 0 0 20px rgba(0,0,0,0.01)'
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: setReminder ? 2.5 : 0 }}>
                            <Box 
                                sx={{ 
                                    width: 24, 
                                    height: 24, 
                                    borderRadius: '6px', 
                                    backgroundColor: setReminder ? '#2EB29B' : '#F1F1F1',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    transition: '0.2s'
                                }}
                                onClick={() => setSetReminder(!setReminder)}
                            >
                                {setReminder && <CheckCircleOutlinedIcon sx={{ fontSize: 16, color: '#FFF' }} />}
                            </Box>
                            <Typography 
                                variant="body1" 
                                fontWeight={700} 
                                sx={{ cursor: 'pointer', userSelect: 'none' }}
                                onClick={() => setSetReminder(!setReminder)}
                            >
                                Get Re-order Reminders
                            </Typography>
                        </Stack>
                        
                        {setReminder && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                                <TextField 
                                    type="datetime-local" 
                                    fullWidth 
                                    value={reminderDate}
                                    onChange={(e) => setReminderDate(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    label="Next Purchase Date"
                                    sx={{ mt: 1 }}
                                />
                                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                    We'll send you an automated reminder so you never run out of supplies.
                                </Typography>
                            </motion.div>
                        )}
                    </Paper>
                </Box>

                {/* Prescription Upload */}
                {isPrescriptionRequired && (
                    <Box component={motion.div} variants={itemVariants}>
                        <Paper 
                            elevation={0} 
                            sx={{ 
                                p: 4, 
                                borderRadius: '32px', 
                                border: '2px dashed #B2DFD6', 
                                backgroundColor: '#F4FAF9',
                                textAlign: 'center'
                            }}
                        >
                            <Stack spacing={2.5} alignItems="center">
                                <Box sx={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: '#E0F2EF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <ReceiptLongOutlinedIcon sx={{ color: '#2EB29B', fontSize: 32 }} />
                                </Box>
                                <Box>
                                    <Typography variant='h6' fontWeight={800} color="#00695C">Medical Prescription Required</Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: '400px', mx: 'auto', mt: 0.5 }}>
                                        Regulatory laws require a valid doctor's certificate for the prescription items in your cart.
                                    </Typography>
                                </Box>
                                
                                <Button 
                                    variant="contained" 
                                    component="label"
                                    startIcon={prescriptionFile ? <CheckCircleOutlinedIcon /> : null}
                                    sx={{ 
                                        backgroundColor: '#2EB29B', 
                                        borderRadius: '16px',
                                        px: 4,
                                        py: 1.5,
                                        fontWeight: 800,
                                        '&:hover': { backgroundColor: '#238E7B' } 
                                    }}
                                >
                                    {prescriptionFile ? "Change Certificate" : "Upload Certificate"}
                                    <input 
                                        type="file" 
                                        hidden 
                                        accept="image/*"
                                        onChange={(e) => setPrescriptionFile(e.target.files[0])}
                                    />
                                </Button>
                                {prescriptionFile && (
                                    <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
                                        <Typography variant="caption" sx={{ color: '#2EB29B', fontWeight: 800, backgroundColor: '#FFF', px: 2, py: 1, borderRadius: '10px', border: '1px solid #B2DFD6' }}>
                                            Selected: {prescriptionFile.name}
                                        </Typography>
                                    </motion.div>
                                )}
                            </Stack>
                        </Paper>
                    </Box>
                )}
            </Stack>

            {/* Right Section - Order Summary */}
            <Stack 
                component={motion.div}
                variants={itemVariants}
                spacing={3} 
                sx={{ 
                    width: is900 ? '100%' : '420px', 
                    pt: is900 ? 0 : 9,
                    position: is900 ? 'relative' : 'sticky',
                    top: is900 ? 0 : '20px'
                }}
            >
                <Paper 
                    elevation={0} 
                    sx={{ 
                        p: 4, 
                        borderRadius: '35px', 
                        backgroundColor: '#1E293B', 
                        color: '#FFF',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    {/* Decorative Elements */}
                    <Box sx={{ position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px', backgroundColor: 'rgba(46, 178, 155, 0.1)', borderRadius: '50%' }} />
                    <Box sx={{ position: 'absolute', bottom: '-20px', left: '-20px', width: '100px', height: '100px', backgroundColor: 'rgba(255, 255, 255, 0.03)', borderRadius: '50%' }} />

                    <Typography variant='h5' fontWeight={800} sx={{ mb: 4, zIndex: 1, position: 'relative' }}>Summary</Typography>
                    
                    <Box sx={{ mb: 4, maxHeight: is900 ? 'none' : '350px', overflowY: 'auto', pr: 1, '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '10px' } }}>
                        {cartItems.map((item) => (
                           <Stack key={item._id} direction="row" spacing={2.5} sx={{ mb: 3 }}>
                               <Box sx={{ width: 65, height: 65, borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.05)', p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                   <img src={item.product.thumbnail} alt={item.product.title} style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.15))' }} />
                               </Box>
                               <Box flex={1}>
                                   <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.3 }}>{item.product.title}</Typography>
                                   <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mt: 0.5, display: 'block' }}>Qty: {item.quantity}</Typography>
                               </Box>
                               <Typography variant="body2" fontWeight={800}>₹{item.product.price * item.quantity}</Typography>
                           </Stack>
                        ))}
                    </Box>

                    <Stack spacing={2} sx={{ borderTop: '1px solid rgba(255,255,255,0.08)', pt: 3, mb: 4 }}>
                        <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Cart Items Total</Typography>
                            <Typography variant="body2" fontWeight={700}>₹{orderTotal - SHIPPING - TAXES - emergencyCharge}</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Shipping Fee</Typography>
                            <Typography variant="body2" fontWeight={700}>{SHIPPING === 0 ? "FREE" : `₹${SHIPPING}`}</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Gst & Platform Taxes</Typography>
                            <Typography variant="body2" fontWeight={700}>₹{TAXES}</Typography>
                        </Stack>
                        {isEmergencyDelivery && (
                            <Stack direction="row" justifyContent="space-between">
                                <Typography variant="body2" sx={{ color: '#FFD700', fontWeight: 600 }}>Emergency Handling</Typography>
                                <Typography variant="body2" fontWeight={700} sx={{ color: '#FFD700' }}>₹{emergencyCharge}</Typography>
                            </Stack>
                        )}
                        <Stack direction="row" justifyContent="space-between" sx={{ pt: 2, borderTop: '1px dashed rgba(255,255,255,0.1)' }}>
                            <Typography variant="h6" fontWeight={900}>Net Payable</Typography>
                            <Typography variant="h5" fontWeight={900} color="#4ADE80">₹{orderTotal}</Typography>
                        </Stack>
                    </Stack>

                    <LoadingButton 
                        fullWidth 
                        loading={orderStatus === 'pending'} 
                        variant='contained' 
                        onClick={handleCreateOrder}
                        sx={{ 
                            height: '4.2rem', 
                            borderRadius: '20px', 
                            fontSize: '1.2rem', 
                            fontWeight: 900,
                            backgroundColor: '#4ADE80',
                            color: '#1E293B',
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            '&:hover': { backgroundColor: '#34D399' },
                            boxShadow: '0 15px 35px rgba(74, 222, 128, 0.25)'
                        }}
                    >
                        Secure Payment
                    </LoadingButton>
                    
                    <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 3, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                        🔒 Encrypted & Secure Checkout
                    </Typography>
                </Paper>
                
                {/* Additional Trust Badge or Info */}
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: '24px', border: '1px solid #F1F1F1', backgroundColor: '#FFF', display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LocalShippingOutlinedIcon sx={{ color: '#2EB29B' }} />
                    <Box>
                        <Typography variant="caption" fontWeight={800}>Fast Pharmacy Network</Typography>
                        <Typography variant="caption" color="text.secondary" display="block">Your medicines are sourced from certified partners only.</Typography>
                    </Box>
                </Paper>
            </Stack>
        </Stack>
    );
};
