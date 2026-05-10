import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getOrderByUserIdAsync, resetOrderFetchStatus, selectOrderFetchStatus, selectOrders, updateOrderByIdAsync } from '../OrderSlice'
import { selectLoggedInUser } from '../../auth/AuthSlice'
import { Button, Chip, IconButton, Paper, Stack, Typography, useMediaQuery, useTheme } from '@mui/material'
import { Link } from 'react-router-dom'
import { addToCartAsync, resetCartItemAddStatus, selectCartItemAddStatus, selectCartItems } from '../../cart/CartSlice'
import Lottie from 'lottie-react'
import { loadingAnimation, noOrdersAnimation } from '../../../assets'
import { toast } from 'react-toastify'
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { motion } from 'framer-motion'


export const UserOrders = () => {

    const dispatch = useDispatch()
    const loggedInUser = useSelector(selectLoggedInUser)
    const orders = useSelector(selectOrders)
    const cartItems = useSelector(selectCartItems)
    const orderFetchStatus = useSelector(selectOrderFetchStatus)

    const theme = useTheme()
    const is1200 = useMediaQuery(theme.breakpoints.down("1200"))
    const is768 = useMediaQuery(theme.breakpoints.down("768"))
    const is660 = useMediaQuery(theme.breakpoints.down(660))
    const is480 = useMediaQuery(theme.breakpoints.down("480"))

    const cartItemAddStatus = useSelector(selectCartItemAddStatus)

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "instant"
        })
    }, [])

    useEffect(() => {
        if (loggedInUser?._id) {
            dispatch(getOrderByUserIdAsync(loggedInUser._id))
        }
    }, [dispatch, loggedInUser?._id])


    useEffect(() => {

        if (cartItemAddStatus === 'fulfilled') {
            toast.success("Product added to cart")
        }

        else if (cartItemAddStatus === 'rejected') {
            toast.error('Error adding product to cart, please try again later')
        }
    }, [cartItemAddStatus])

    useEffect(() => {
        if (orderFetchStatus === 'rejected') {
            toast.error("Error fetching orders, please try again later")
        }
    }, [orderFetchStatus])

    useEffect(() => {
        return () => {
            dispatch(resetOrderFetchStatus())
            dispatch(resetCartItemAddStatus())
        }
    }, [])


    const handleAddToCart = (product) => {
        const item = { user: loggedInUser._id, product: product._id, quantity: 1 }
        dispatch(addToCartAsync(item))
    }

    // Razorpay logic for Pay Now
    const handlePayNow = (order) => {
        // Validation: is Razorpay loaded?
        if (!window.Razorpay) {
            toast.error("Razorpay SDK failed to load. Are you online?");
            return;
        }

        const options = {
            key: "rzp_test_wKtJ0ZF5wD5104", 
            amount: order.total * 100, 
            currency: "INR",
            name: "Precripto",
            description: `Payment for Order #${order._id}`,
            image: "/logo.png",
            handler: function (response) {
                const update = {
                    _id: order._id,
                    paymentStatus: 'Paid',
                    paymentId: response.razorpay_payment_id
                };
                dispatch(updateOrderByIdAsync(update)).then(() => {
                    toast.success("Payment successful!");
                    dispatch(getOrderByUserIdAsync(loggedInUser._id))
                });
            },
            prefill: {
                name: loggedInUser.name,
                email: loggedInUser.email,
                contact: loggedInUser.phone
            },
            theme: { color: "#2EB29B" }
        };

        const rzp1 = new window.Razorpay(options);
        rzp1.open();
    };


    return (
        <Stack justifyContent={'center'} alignItems={'center'}>
            {
                orderFetchStatus === 'pending' ?
                    <Stack width={is480 ? 'auto' : '25rem'} height={'calc(100vh - 4rem)'} justifyContent={'center'} alignItems={'center'}>
                        <Lottie animationData={loadingAnimation} />
                    </Stack>
                    :
                    <Stack width={is1200 ? "auto" : "60rem"} p={is480 ? 2 : 4} mb={'5rem'}>

                        {/* heading and navigation */}
                        <Stack flexDirection={'row'} columnGap={2} >
                            {
                                !is480 && <motion.div whileHover={{ x: -5 }} style={{ alignSelf: "center" }}>
                                    <IconButton component={Link} to={"/"}><ArrowBackIcon fontSize='large' /></IconButton>
                                </motion.div>
                            }


                            <Stack rowGap={1} >
                                <Typography variant='h4' fontWeight={500}>Order history</Typography>
                                <Typography sx={{ wordWrap: "break-word" }} color={'text.secondary'}>Check the status of recent orders, manage returns, and discover similar products.</Typography>
                            </Stack>

                        </Stack>

                        {/* orders */}
                        <Stack mt={5} rowGap={5}>

                            {/* orders mapping */}
                            {
                                orders && orders.map((order) => (
                                    <Stack p={is480 ? 0 : 2} component={is480 ? "" : Paper} elevation={1} rowGap={2}>

                                        {/* upper */}
                                        <Stack flexDirection={'row'} rowGap={'1rem'} justifyContent={'space-between'} flexWrap={'wrap'}>
                                            <Stack flexDirection={'row'} columnGap={4} rowGap={'1rem'} flexWrap={'wrap'}>
                                                <Stack>
                                                    <Typography>Order Number</Typography>
                                                    <Typography color={'text.secondary'}>{order._id}</Typography>
                                                </Stack>

                                                <Stack>
                                                    <Typography>Date Placed</Typography>
                                                    <Typography color={'text.secondary'}>
                                                        {new Date(order.createdAt).toLocaleDateString()}
                                                    </Typography>
                                                </Stack>

                                                <Stack>
                                                    <Typography>Total Amount</Typography>
                                                    <Typography>₹{order.total}</Typography>
                                                </Stack>
                                            </Stack>

                                            <Stack>
                                                <Typography>Item: {order.item.length}</Typography>
                                            </Stack>
                                        </Stack>

                                        {/* middle */}
                                        <Stack rowGap={2}>

                                            {
                                                order.item.map((product) => (

                                                    <Stack mt={2} flexDirection={'row'} rowGap={is768 ? '2rem' : ''} columnGap={4} alignItems={'center'} flexWrap={is768 ? "wrap" : "nowrap"}>

                                                        <Stack>
                                                            <img style={{ width: "100%", aspectRatio: is480 ? 3 / 2 : 1 / 1, objectFit: "contain" }} src={product.product?.images?.[0] || ""} alt="" />
                                                        </Stack>

                                                        <Stack rowGap={1} width={'100%'} >

                                                            <Stack flexDirection={'row'} justifyContent={'space-between'}>
                                                                <Stack>
                                                                    <Typography variant='h6' fontSize={'1rem'} fontWeight={500}>{product.product?.title || "Deleted Product"}</Typography>
                                                                    <Typography variant='body1' fontSize={'.9rem'} color={'text.secondary'}>{product.product?.brand?.name || "No Brand"}</Typography>
                                                                    <Typography color={'text.secondary'} fontSize={'.9rem'}>Qty: {product.quantity}</Typography>
                                                                </Stack>
                                                                <Typography>₹{product.product?.price || 0}</Typography>
                                                            </Stack>

                                                            {/* <Typography color={'text.secondary'}>{product.product.description}</Typography> */}

                                                            <Stack mt={2} alignSelf={is480 ? "flex-start" : 'flex-end'} flexDirection={'row'} columnGap={2} >
                                                                <Button size='small' component={Link} to={`/product-details/${product.product?._id}`} variant='outlined' disabled={!product.product?._id}>View Product</Button>
                                                                {
                                                                    cartItems.some((cartItem) => cartItem.product?._id === product.product?._id) ?
                                                                        <Button size='small' variant='contained' component={Link} to={"/cart"}>Already in Cart</Button>
                                                                        : <Button size='small' variant='contained' onClick={() => handleAddToCart(product.product)} disabled={!product.product?._id}>Buy Again</Button>
                                                                }
                                                            </Stack>

                                                            {/* Pay Now Button for Approved Rx Orders */}
                                                            {
                                                                order.paymentStatus === 'Pending' && 
                                                                order.prescriptionStatus === 'Approved' && 
                                                                order.paymentMode === 'CARD' && (
                                                                    <Button 
                                                                        variant="contained" 
                                                                        color="success" 
                                                                        onClick={() => handlePayNow(order)} 
                                                                        sx={{ alignSelf: is480 ? 'flex-start' : 'flex-end', mt: 1, px: 4, py: 1, borderRadius: '12px' }}
                                                                    >
                                                                        Pay Now
                                                                    </Button>
                                                                )
                                                            }

                                                        </Stack>



                                                    </Stack>
                                                ))
                                            }

                                        </Stack>

                                        {/* lower */}
                                        <Stack mt={2} flexDirection={'row'} justifyContent={'space-between'} alignItems={'center'}>
                                            <Stack direction="row" alignItems="center" spacing={2}>
                                                <Typography>Status : {order.status}</Typography>
                                                {(order.status === 'Dispatched' || order.status === 'Out for delivery') && (
                                                    <Button 
                                                        variant="outlined" 
                                                        color="primary" 
                                                        size="small" 
                                                        component={Link} 
                                                        to={`/order-tracking/${order._id}`}
                                                        sx={{ borderRadius: '20px', textTransform: 'none' }}
                                                    >
                                                        Track Order
                                                    </Button>
                                                )}
                                            </Stack>
                                            {order.prescriptionImage && (
                                                <Stack direction="row" alignItems="center" spacing={1}>
                                                    <Typography variant="body2" color="text.secondary">Prescription:</Typography>
                                                    <Chip 
                                                        size="small" 
                                                        label={order.prescriptionStatus} 
                                                        color={order.prescriptionStatus === 'Approved' ? 'success' : order.prescriptionStatus === 'Rejected' ? 'error' : 'warning'} 
                                                        variant="outlined"
                                                    />
                                                </Stack>
                                            )}
                                            {order.paymentMode === 'CARD' && (
                                                <Typography color={order.paymentStatus === 'Paid' ? 'success.main' : 'warning.main'} fontWeight={600}>
                                                    Payment: {order.paymentStatus}
                                                </Typography>
                                            )}
                                        </Stack>

                                    </Stack>
                                ))

                            }

                            {/* no orders animation */}
                            {
                                !orders.length &&
                                <Stack mt={is480 ? '2rem' : 0} mb={'7rem'} alignSelf={'center'} rowGap={2}>

                                    <Stack width={is660 ? "auto" : '30rem'} height={is660 ? "auto" : '30rem'}>
                                        <Lottie animationData={noOrdersAnimation} />
                                    </Stack>

                                    <Typography textAlign={'center'} alignSelf={'center'} variant='h6' >oh! Looks like you haven't been shopping lately</Typography>

                                </Stack>
                            }

                        </Stack>

                    </Stack>

            }

        </Stack>
    )
}
