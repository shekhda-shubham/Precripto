import { Avatar, Button, Paper, Stack, Typography, useTheme ,TextField, useMediaQuery, Box, Chip} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { selectUserInfo, applyToBecomeSellerAsync, updateProfilePicAsync } from '../UserSlice'
import { sendTestEmail } from '../UserApi'
import { addAddressAsync, resetAddressAddStatus, resetAddressDeleteStatus, resetAddressUpdateStatus, selectAddressAddStatus, selectAddressDeleteStatus, selectAddressErrors, selectAddressStatus, selectAddressUpdateStatus, selectAddresses } from '../../address/AddressSlice'
import { Address } from '../../address/components/Address'
import { UserReminders } from './UserReminders'
import { useForm } from 'react-hook-form'
import { LoadingButton } from '@mui/lab'
import {toast} from 'react-toastify'
import { getOrderByUserIdAsync, selectOrders } from '../../order/OrderSlice'
import { Link } from 'react-router-dom'

export const UserProfile = () => {

    const dispatch=useDispatch()
    const {register,handleSubmit,watch,reset,formState: { errors }} = useForm()
    const status=useSelector(selectAddressStatus)
    const userInfo=useSelector(selectUserInfo)
    const addresses=useSelector(selectAddresses)
    const theme=useTheme()
    const [addAddress,setAddAddress]=useState(false)

    
    const addressAddStatus=useSelector(selectAddressAddStatus)
    const addressUpdateStatus=useSelector(selectAddressUpdateStatus)
    const addressDeleteStatus=useSelector(selectAddressDeleteStatus)

    const is900=useMediaQuery(theme.breakpoints.down(900))
    const is480=useMediaQuery(theme.breakpoints.down(480))

    useEffect(()=>{
        window.scrollTo({
            top:0,
            behavior:"instant"
        })
    },[])


    useEffect(()=>{
        if(addressAddStatus==='fulfilled'){
            toast.success("Address added")
            reset()
        }
        else if(addressAddStatus==='rejected'){
            toast.error("Error adding address, please try again later")
        }
    },[addressAddStatus, reset])

    useEffect(()=>{

        if(addressUpdateStatus==='fulfilled'){
            toast.success("Address updated")
        }
        else if(addressUpdateStatus==='rejected'){
            toast.error("Error updating address, please try again later")
        }
    },[addressUpdateStatus])

    useEffect(()=>{

        if(addressDeleteStatus==='fulfilled'){
            toast.success("Address deleted")
        }
        else if(addressDeleteStatus==='rejected'){
            toast.error("Error deleting address, please try again later")
        }
    },[addressDeleteStatus])

    useEffect(()=>{
        return ()=>{
            dispatch(resetAddressAddStatus())
            dispatch(resetAddressUpdateStatus())
            dispatch(resetAddressDeleteStatus())
        }
    },[])

    const handleAddAddress=(data)=>{
        const address={...data,user:userInfo._id}
        dispatch(addAddressAsync(address))
        setAddAddress(false)
        reset()
    }

    const [manufacturerName, setManufacturerName] = useState('')
    const [files, setFiles] = useState([])
    const handleFileChange = (e) => {
        setFiles(e.target.files)
    }

    const handleSellerApplication = () => {
        if (!manufacturerName.trim()) {
            toast.error("Please provide a manufacturer name")
            return
        }
        if (files.length === 0) {
            toast.error("Please upload at least one document")
            return
        }
        const formData = new FormData()
        formData.append('id', userInfo._id)
        formData.append('manufacturerName', manufacturerName)
        Array.from(files).forEach(file => {
            formData.append('documents', file)
        })
        dispatch(applyToBecomeSellerAsync(formData))
    }

    useEffect(() => {
        if (userInfo?._id) {
            dispatch(getOrderByUserIdAsync(userInfo._id))
        }
    }, [dispatch, userInfo?._id])

    const recentOrders = useSelector(selectOrders).slice(-3).reverse()

    const handleProfilePicChange = (e) => {
        if (e.target.files[0]) {
            const formData = new FormData();
            formData.append('id', userInfo._id);
            formData.append('profilePic', e.target.files[0]);
            dispatch(updateProfilePicAsync(formData));
        }
    }

    const [testEmailLoading, setTestEmailLoading] = useState(false);
    const handleTestEmail = async () => {
        try {
            setTestEmailLoading(true);
            const res = await sendTestEmail(userInfo._id);
            toast.success(res.message || "Test email sent! Check your inbox.");
        } catch (error) {
            toast.error(error.message || "Failed to send test email. Check server console.");
        } finally {
            setTestEmailLoading(false);
        }
    }

    return (
    <Stack minHeight={'calc(100vh - 4rem)'} mt={4} mb={10} justifyContent={'flex-start'} alignItems={'center'}>

            <Stack component={is480?'':Paper} elevation={1} width={is900?'100%':"50rem"} p={2} mt={is480?0:5} rowGap={2}>

                    {/* user details - [name ,email ] */}
                    <Stack bgcolor={theme.palette.primary.light} color={theme.palette.primary.main} p={3} rowGap={1} borderRadius={'.6rem'} justifyContent={'center'} alignItems={'center'}>
                        <Box sx={{ position: 'relative', cursor: 'pointer' }} component="label">
                            <input
                                type="file"
                                hidden
                                accept="image/*"
                                onChange={handleProfilePicChange}
                            />
                            <Avatar 
                                src={userInfo?.profilePic ? `http://localhost:8000${userInfo.profilePic}` : ''} 
                                alt={userInfo?.name} 
                                sx={{ 
                                    width: 100, 
                                    height: 100, 
                                    fontSize: '2.5rem', 
                                    fontWeight: 800, 
                                    bgcolor: theme.palette.primary.main,
                                    border: '4px solid white',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                                }}
                            >
                                {!userInfo?.profilePic && userInfo?.name?.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box sx={{ 
                                position: 'absolute', 
                                bottom: 5, 
                                right: 5, 
                                bgcolor: 'white', 
                                borderRadius: '50%', 
                                p: 0.5, 
                                display: 'flex', 
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #F1F1F1'
                            }}>
                                <Typography sx={{ fontSize: '0.8rem' }}>📷</Typography>
                            </Box>
                        </Box>
                        <Stack alignItems="center">
                            <Typography variant="h5" fontWeight={800}>{userInfo?.name}</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>{userInfo?.email}</Typography>
                            <LoadingButton 
                                size="small" 
                                loading={testEmailLoading} 
                                onClick={handleTestEmail} 
                                sx={{ mt: 1, textTransform: 'none', fontWeight: 700 }}
                            >
                                Verify Email Setup
                            </LoadingButton>
                        </Stack>
                    </Stack>
                    
                    {/* Seller Section */}
                    <Stack border={`1px solid ${theme.palette.divider}`} p={2} borderRadius={'.6rem'} rowGap={2}>
                        <Typography variant="h6">Seller Account</Typography>
                        {userInfo?.role === 'SELLER' ? (
                            <Typography color="success.main">You are a confirmed seller!</Typography>
                        ) : userInfo?.sellerStatus === 'PENDING' ? (
                            <Typography color="warning.main">Your application is being reviewed by admin.</Typography>
                        ) : userInfo?.sellerStatus === 'REJECTED' ? (
                            <Stack rowGap={1}>
                                <Typography color="error.main" fontWeight={700}>Your previous application was rejected. Please re-upload corrected documents:</Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                    Required: <b>Pharmacy License</b>, <b>GST Registration</b>, and <b>Identity Proof (Aadhar/PAN)</b>
                                </Typography>
                                <TextField 
                                    label="Manufacturer Name" 
                                    variant="outlined" 
                                size="small" 
                                    value={manufacturerName}
                                    onChange={(e) => setManufacturerName(e.target.value)}
                                    fullWidth
                                />
                                <input type="file" multiple onChange={handleFileChange} />
                                <Button variant="contained" onClick={handleSellerApplication}>Re-apply as Seller</Button>
                            </Stack>
                        ) : (
                            <Stack rowGap={1}>
                                <Typography variant="body2" fontWeight={600}>Apply to partner as a pharmaceutical manufacturer:</Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, lineHeight: 1.5 }}>
                                    To be verified, please upload a single package containing your <b>Pharmacy License</b>, <b>GST Registration</b> certificate, and <b>Identity Proof (Aadhar/PAN)</b>.
                                </Typography>
                                <TextField 
                                    label="Manufacturer Name" 
                                    variant="outlined" 
                                    size="small" 
                                    value={manufacturerName}
                                    onChange={(e) => setManufacturerName(e.target.value)}
                                    fullWidth
                                />
                                <input type="file" multiple onChange={handleFileChange} />
                                <Button variant="contained" onClick={handleSellerApplication}>Apply to be a Seller</Button>
                            </Stack>
                        )}
                    </Stack>
                    
                    {/* Recent Orders Section */}
                    <Stack border={`1px solid ${theme.palette.divider}`} p={2} borderRadius={'.6rem'} rowGap={2}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6">Recent Orders</Typography>
                            <Button component={Link} to="/orders" size="small" variant="text">View All</Button>
                        </Stack>
                        
                        {recentOrders.length > 0 ? (
                            <Stack spacing={2}>
                                {recentOrders.map((order) => (
                                    <Paper key={order._id} elevation={0} sx={{ p: 1.5, bgcolor: '#F8F9FA', borderRadius: '10px', border: '1px solid #F1F1F1' }}>
                                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                                            <Box>
                                                <Typography variant="subtitle2" fontWeight={700}>Order #{order._id.slice(-8).toUpperCase()}</Typography>
                                                <Typography variant="caption" color="text.secondary">{new Date(order.createdAt).toLocaleDateString()}</Typography>
                                            </Box>
                                            <Chip 
                                                label={order.status} 
                                                size="small" 
                                                variant="outlined"
                                                color={order.status === 'Delivered' ? 'success' : 'primary'}
                                            />
                                        </Stack>
                                    </Paper>
                                ))}
                            </Stack>
                        ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 1 }}>
                                No recent orders found.
                            </Typography>
                        )}
                    </Stack>


                    {/* address section */}
                    <Stack justifyContent={'center'} alignItems={'center'} rowGap={3}>


                        {/* heading and add button */}
                        <Stack flexDirection={'row'} alignItems={'center'} justifyContent={'center'} columnGap={1}>
                            <Typography variant='h6' fontWeight={400}>Manage addresses</Typography>
                            <Button onClick={()=>setAddAddress(true)} size={is480?'small':""} variant='contained'>Add</Button>
                        </Stack>
                        
                        {/* add address form - state dependent*/}
                        {
                            addAddress?(
                                <Stack width={'100%'} component={'form'} noValidate onSubmit={handleSubmit(handleAddAddress)} rowGap={2}>
                    
                                        <Stack>
                                            <Typography  gutterBottom>Type</Typography>
                                            <TextField placeholder='Eg. Home, Buisness' {...register("type",{required:true})}/>
                                        </Stack>
                    
                    
                                        <Stack>
                                            <Typography gutterBottom>Street</Typography>
                                            <TextField {...register("street",{required:true})}/>
                                        </Stack>
                    
                                        <Stack>
                                            <Typography gutterBottom>Postal Code</Typography>
                                            <TextField type='number' {...register("postalCode",{required:true})}/>
                                        </Stack>
                    
                                        <Stack>
                                            <Typography gutterBottom>Country</Typography>
                                            <TextField {...register("country",{required:true})}/>
                                        </Stack>
                    
                                        <Stack>
                                            <Typography  gutterBottom>Phone Number</Typography>
                                            <TextField type='number' {...register("phoneNumber",{required:true})}/>
                                        </Stack>
                    
                                        <Stack>
                                            <Typography gutterBottom>State</Typography>
                                            <TextField {...register("state",{required:true})}/>
                                        </Stack>
                    
                                        <Stack>
                                            <Typography gutterBottom>City</Typography>
                                            <TextField {...register("city",{required:true})}/>
                                        </Stack>

                                        <Stack flexDirection={'row'} alignSelf={'flex-end'} columnGap={is480?1:2}>
                                            <LoadingButton loading={status==='pending'} type='submit' size={is480?"small":""} variant='contained'>add</LoadingButton>
                                            <Button color='error' onClick={()=>setAddAddress(false)} variant={is480?"outlined":"text"} size={is480?"small":""} >cancel</Button>
                                        </Stack>
                                </Stack>
                            ):('')
                        }

                        {/* mapping on addresses here  */}
                        <Stack width={'100%'} rowGap={2}>
                            {
                                addresses.length>0?(
                                    addresses.map((address)=>(
                                        <Address key={address._id} id={address._id} city={address.city} country={address.country} phoneNumber={address.phoneNumber} postalCode={address.postalCode} state={address.state} street={address.street} type={address.type}/>
                                    ))
                                ):(
                                    <Typography textAlign={'center'} mt={2} variant='body2'>You have no added addresses</Typography>
                                )
                            }      
                        </Stack>

                    </Stack>
                    
                    {/* Medicine Reminders Section */}
                    <UserReminders />


            </Stack>



    </Stack>
  )
}
