import { Box, Button, Paper, Stack, Typography, useMediaQuery, useTheme } from '@mui/material'
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { resetCurrentOrder, selectCurrentOrder } from '../features/order/OrderSlice'
import { selectUserInfo } from '../features/user/UserSlice'
import { orderSuccessAnimation } from '../assets'
import Lottie from 'lottie-react'

export const OrderSuccessPage = () => {


    const navigate=useNavigate()
    const dispatch=useDispatch()
    const currentOrder=useSelector(selectCurrentOrder)
    const userDetails=useSelector(selectUserInfo)
    const {id}=useParams()

    const theme=useTheme()
    const is480=useMediaQuery(theme.breakpoints.down(480))

    useEffect(()=>{
        if(!currentOrder){
            navigate("/")
        }
    },[currentOrder])

  return (
    <Stack width={'100vw'} height={'100vh'} justifyContent={'center'} alignItems={'center'}>

        <Stack component={Paper} boxShadow={is480?'none':""} rowGap={3} elevation={1} p={is480?1:4} justifyContent={'center'} alignItems={'center'}>

            <Box width={'10rem'} height={'7rem'}>
                <Lottie animationData={orderSuccessAnimation}></Lottie>
            </Box>

            <Stack mt={2} textAlign={'center'} justifyContent={'center'} alignItems={'center'} rowGap={1}>
                {
                    currentOrder?.prescriptionImage && currentOrder?.prescriptionStatus === 'Pending' ?
                    <>
                        <Typography variant='h6' fontWeight={400}>Hey {userDetails?.name}</Typography>
                        <Typography variant='h5' color="primary.main">Order Received & Awaiting Verification</Typography>
                        <Typography variant='body1' fontWeight={500}>Your Order #{currentOrder?._id} is in safe hands!</Typography>
                        <Typography variant='body2' color='text.secondary' sx={{ maxWidth: '300px' }}>
                            We've received your prescription. Once our team verifies it, you'll be able to complete your payment and we'll ship your medicine! ❤️
                        </Typography>
                    </>
                    :
                    <>
                        <Typography variant='h6' fontWeight={400}>Hey {userDetails?.name}</Typography>
                        <Typography variant='h5' >Your Order #{currentOrder?._id} is confirmed</Typography>
                        <Typography variant='body2' color='text.secondary'>Thankyou for shopping with us❤️</Typography>
                    </>
                }
            </Stack>

            <Stack direction="row" spacing={2}>
                <Button component={Link} to={'/orders'} size={is480?"small":""} variant='outlined'>My Orders</Button>
                <Button component={Link} to={`/order-tracking/${id}`} size={is480?"small":""} variant='contained'>Track Order Now</Button>
            </Stack>
        </Stack>

    </Stack>
  )
}
