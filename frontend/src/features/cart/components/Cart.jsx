import React, { useEffect } from 'react'
import { CartItem } from './CartItem'
import { Box, Button, Chip, Paper, Stack, Typography, useMediaQuery, useTheme } from '@mui/material'
import { resetCartItemRemoveStatus, selectCartItemRemoveStatus, selectCartItems } from '../CartSlice'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { SHIPPING, TAXES } from '../../../constants'
import { toast } from 'react-toastify'
import {motion} from 'framer-motion'

export const Cart = ({checkout}) => {
    const items=useSelector(selectCartItems)
    const subtotal=items.reduce((acc,item)=>item.product.price*item.quantity+acc,0)
    const totalItems=items.reduce((acc,item)=>acc+item.quantity,0)
    const navigate=useNavigate()
    const theme=useTheme()
    const is900=useMediaQuery(theme.breakpoints.down(900))

    const cartItemRemoveStatus=useSelector(selectCartItemRemoveStatus)
    const dispatch=useDispatch()

    const is480 = useMediaQuery(theme.breakpoints.down(480))
    const { shoppingBagAnimation } = require('../../../assets')
    const Lottie = require('lottie-react').default

    useEffect(()=>{
        window.scrollTo({
            top:0,
            behavior:"instant"
        })
    },[])

    useEffect(()=>{
        if(cartItemRemoveStatus==='fulfilled'){
            toast.success("Product removed from cart")
        }
        else if(cartItemRemoveStatus==='rejected'){
            toast.error("Error removing product from cart, please try again later")
        }
    },[cartItemRemoveStatus])

    useEffect(()=>{
        return ()=>{
            dispatch(resetCartItemRemoveStatus())
        }
    },[])

  return (
    <Stack justifyContent={'flex-start'} alignItems={'center'} mb={'5rem'} sx={{ backgroundColor: '#FDFDFD', minHeight: '100vh', pb: 10 }}>

        {items.length === 0 ? (
            <Stack 
                sx={{ 
                    height: 'calc(100vh - 10rem)', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    textAlign: 'center',
                    spacing: 3
                }}
            >
                <Box sx={{ width: is480 ? '250px' : '400px' }}>
                    <Lottie animationData={shoppingBagAnimation} />
                </Box>
                <Typography variant={is480 ? "h5" : "h4"} fontWeight={800} color="text.secondary">
                    Your shopping bag is empty
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1, mb: 4, maxWidth: '400px', mx: 'auto' }}>
                    Looks like you haven't added any medicines yet. Let's start shopping for your healthcare needs!
                </Typography>
                <Button 
                    variant='contained' 
                    component={Link} 
                    to='/'
                    sx={{ 
                        height: '3.5rem', 
                        px: 6,
                        borderRadius: '15px', 
                        fontSize: '1.1rem', 
                        fontWeight: 700,
                        boxShadow: '0 10px 25px rgba(46, 178, 155, 0.25)'
                    }}
                >
                    Start Shopping
                </Button>
            </Stack>
        ) : (
            <Stack width={is900 ? '95%' : '60rem'} mt={'4rem'} spacing={6}>
                <Box>
                    <Typography variant="h3" fontWeight={800} sx={{ color: '#1A1A1A', mb: 1 }}>
                        Shopping Cart
                    </Typography>
                    <Typography variant="body1" color="text.secondary" fontWeight={500}>
                        You have {totalItems} items in your pharmacy cart
                    </Typography>
                </Box>

                {/* cart items */}
                <Stack spacing={3}>
                    {items && items.map((item) => (
                        <CartItem 
                            key={item._id} 
                            id={item._id} 
                            title={item.product.title} 
                            brand={item.product.brand.name} 
                            category={item.product.category.name} 
                            price={item.product.price} 
                            quantity={item.quantity} 
                            thumbnail={item.product.thumbnail} 
                            stockQuantity={item.product.stockQuantity} 
                            productId={item.product._id} 
                        />
                    ))}
                </Stack>
                
                {/* summary */}
                <Stack 
                    direction={is900 ? "column" : "row"} 
                    justifyContent="space-between" 
                    alignItems="flex-start"
                    spacing={4}
                    sx={{ 
                        pt: 4, 
                        borderTop: '2px dashed #F1F1F1'
                    }}
                >
                    {!checkout && (
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>Healthcare Summary</Typography>
                            <p style={{ color: '#666', fontSize: '0.9rem', maxWidth: '350px' }}>
                                All items are subject to professional medical standards. Shipping and final taxes will be applied at the final stage.
                            </p>
                        </Box>
                    )}

                    <Box sx={{ width: is900 ? '100%' : '350px' }}>
                        {checkout ? (
                            <Stack spacing={1.5} sx={{ p: 3, backgroundColor: '#F8F9FA', borderRadius: '20px' }}>
                                <Stack direction="row" justifyContent="space-between">
                                    <Typography fontWeight={500}>Subtotal</Typography>
                                    <Typography fontWeight={700}>₹{subtotal}</Typography>
                                </Stack>
                                <Stack direction="row" justifyContent="space-between">
                                    <Typography fontWeight={500}>Delivery Fee</Typography>
                                    <Typography fontWeight={700}>₹{SHIPPING}</Typography>
                                </Stack>
                                <Stack direction="row" justifyContent="space-between">
                                    <Typography fontWeight={500}>Pharmacy Taxes</Typography>
                                    <Typography fontWeight={700}>₹{TAXES}</Typography>
                                </Stack>
                                <Box sx={{ my: 1, borderTop: '1px solid #EDEDED' }} />
                                <Stack direction="row" justifyContent="space-between">
                                    <Typography variant="h6" fontWeight={800}>Total Amount</Typography>
                                    <Typography variant="h6" fontWeight={800} color="#2EB29B">₹{subtotal + SHIPPING + TAXES}</Typography>
                                </Stack>
                            </Stack>
                        ) : (
                            <Stack spacing={3} alignItems="flex-end">
                                <Stack direction="row" spacing={6} alignItems="center">
                                    <Typography variant="h5" fontWeight={600}>Subtotal</Typography>
                                    <Typography variant="h4" fontWeight={800} color="#2EB29B">₹{subtotal}</Typography>
                                </Stack>
                                
                                <Stack spacing={2} sx={{ width: '100%' }}>
                                    <Button 
                                        variant='contained' 
                                        component={Link} 
                                        to='/checkout'
                                        sx={{ 
                                            height: '3.5rem', 
                                            borderRadius: '15px', 
                                            fontSize: '1.1rem', 
                                            fontWeight: 700 
                                        }}
                                    >
                                        Proceed to Checkout
                                    </Button>
                                    <Button 
                                        variant='outlined' 
                                        component={Link} 
                                        to='/'
                                        sx={{ 
                                            height: '3rem', 
                                            borderRadius: '15px', 
                                            textTransform: 'none',
                                            fontWeight: 600
                                        }}
                                    >
                                        Continue Shopping
                                    </Button>
                                </Stack>
                            </Stack>
                        )}
                    </Box>
                </Stack>
            </Stack>
        )}
    </Stack>
  )
}
