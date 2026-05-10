import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getAllOrdersAsync, resetOrderUpdateStatus, selectOrderUpdateStatus, selectOrders, updateOrderByIdAsync } from '../../order/OrderSlice'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { Avatar, Button, Chip, FormControl, IconButton, InputLabel, MenuItem, Select, Stack, TextField, Typography, useMediaQuery, useTheme, Box } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import { useForm } from "react-hook-form"
import { toast } from 'react-toastify';
import {noOrdersAnimation} from '../../../assets/index'
import Lottie from 'lottie-react'
import { selectUserInfo } from '../../user/UserSlice'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import KeyboardReturnOutlinedIcon from '@mui/icons-material/KeyboardReturnOutlined';

export const AdminOrders = () => {

  const dispatch=useDispatch()
  const orders=useSelector(selectOrders)
  const [editIndex,setEditIndex]=useState(-1)
  const [filterUserId, setFilterUserId] = useState(new URLSearchParams(window.location.search).get('user') || '')
  const orderUpdateStatus=useSelector(selectOrderUpdateStatus)
  const authLoggedInUser = useSelector(state => state.AuthSlice?.loggedInUser);
  const userSliceInfo = useSelector(state => state.UserSlice?.userInfo);
  const userInfo = userSliceInfo || authLoggedInUser;
  
  const theme=useTheme()
  const is1620=useMediaQuery(theme.breakpoints.down(1620))
  const is1200=useMediaQuery(theme.breakpoints.down(1200))
  const is820=useMediaQuery(theme.breakpoints.down(820))
  const is480=useMediaQuery(theme.breakpoints.down(480))

  const {register,handleSubmit,formState: { errors },} = useForm()

  useEffect(()=>{
    if(userInfo?._id && userInfo?.role === 'SELLER'){
        dispatch(getAllOrdersAsync(userInfo._id))
    } else {
        dispatch(getAllOrdersAsync())
    }
  },[dispatch, userInfo])

  // Summary Calculations
  const stats = {
    total: orders.length,
    revenue: orders.reduce((acc, order) => {
        // If it's a seller, they only care about their items' price
        if(userInfo?.role==='SELLER'){
            const sellerItems = order.item.filter(i => i.product?.sellerId === userInfo._id);
            return acc + sellerItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
        }
        return acc + order.total;
    }, 0),
    returns: orders.filter(o => o.status === 'Cancelled').length
  }


  useEffect(()=>{
    if(orderUpdateStatus==='fulfilled'){
      toast.success("Status udpated")
    }
    else if(orderUpdateStatus==='rejected'){
      toast.error("Error updating order status")
    }
  },[orderUpdateStatus])

  useEffect(()=>{
    return ()=>{
      dispatch(resetOrderUpdateStatus())
    }
  },[])


  const handleUpdateOrder=(data)=>{
    const update={...data,_id:orders[editIndex]._id}
    setEditIndex(-1)
    dispatch(updateOrderByIdAsync(update))
  }


  const editOptions=['Pending','Dispatched','Out for delivery','Delivered','Cancelled']

  const isStatusDisabled = (order, option) => {
    if ((option === 'Dispatched' || option === 'Delivered') && order.prescriptionImage && order.prescriptionStatus !== 'Approved') {
        return true;
    }
    return false;
  };

  const filteredOrders = filterUserId ? orders.filter(o => o.user === filterUserId) : orders;

  const getStatusColor=(status)=>{
    if(status==='Pending'){
      return {bgcolor:'#dfc9f7',color:'#7c59a4'}
    }
    else if(status==='Dispatched'){
      return {bgcolor:'#feed80',color:'#927b1e'}
    }
    else if(status==='Out for delivery'){
      return {bgcolor:'#AACCFF',color:'#4793AA'}
    }
    else if(status==='Delivered'){
      return {bgcolor:"#b3f5ca",color:"#548c6a"}
    }
    else if(status==='Cancelled'){
      return {bgcolor:"#fac0c0",color:'#cc6d72'}
    }
  }


  return (

    <Stack justifyContent={'center'} alignItems={'center'} sx={{ mb: 10 }}>
      
      {/* Dashboard Summary Cards */}
      <Stack 
        direction={is820 ? "column" : "row"} 
        spacing={3} 
        sx={{ mt: 4, width: is1620 ? "95vw" : "100%", justifyContent: 'center' }}
      >
        {[
            { label: 'Total Orders', value: stats.total, icon: <ShoppingBagOutlinedIcon sx={{ color: '#2EB29B' }} />, color: '#E0F2F1' },
            { label: 'Total Profit', value: `₹${stats.revenue.toLocaleString()}`, icon: <MonetizationOnOutlinedIcon sx={{ color: '#1A73E8' }} />, color: '#E8F0FE' },
            { label: 'Total Returns', value: stats.returns, icon: <KeyboardReturnOutlinedIcon sx={{ color: '#D81B60' }} />, color: '#FCE4EC' }
        ].map((card, i) => (
            <Paper 
                key={i} 
                elevation={0} 
                sx={{ 
                    flex: 1, 
                    p: 4, 
                    borderRadius: '24px', 
                    border: '1px solid #F1F1F1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                    transition: '0.3s',
                    '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }
                }}
            >
                <Box sx={{ width: 60, height: 60, borderRadius: '18px', backgroundColor: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {card.icon}
                </Box>
                <Box>
                    <Typography color="text.secondary" variant="body2" fontWeight={600}>{card.label}</Typography>
                    <Typography variant="h5" fontWeight={900}>{card.value}</Typography>
                </Box>
            </Paper>
        ))}
      </Stack>

      <Stack direction="row" spacing={2} sx={{ mt: 5, width: is1620 ? "95vw" : "100%" }}>
          <TextField 
            label="Search Customer Orders" 
            variant="outlined" 
            size="small" 
            fullWidth
            value={filterUserId}
            onChange={(e) => setFilterUserId(e.target.value)}
            placeholder="Search by customer ID..."
          />
          {filterUserId && <Button variant="text" onClick={() => setFilterUserId('')}>Clear</Button>}
      </Stack>

      <Stack mt={2} mb={3} component={'form'} noValidate onSubmit={handleSubmit(handleUpdateOrder)}>

        {
          orders.length?
          <TableContainer sx={{width:is1620?"95vw":"auto",overflowX:'auto'}} component={Paper} elevation={2}>
            <Table aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell align="left">Id</TableCell>
                  <TableCell align="left">Item</TableCell>
                  <TableCell align="right">Total Amount</TableCell>
                  <TableCell align="right">Shipping Address</TableCell>
                  <TableCell align="right">Payment Method</TableCell>
                  <TableCell align="right">Order Date</TableCell>
                  <TableCell align="right">Status</TableCell>
                  <TableCell align="right">Prescription</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>

                {
                filteredOrders.length && filteredOrders.map((order,index) => (

                  <TableRow key={order._id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>

                    <TableCell component="th" scope="row">{index}</TableCell>
                    <TableCell align="right">{order._id}</TableCell>
                    <TableCell align="right">
                      {
                        order.item.map((product)=>(
                          <Stack mt={2} key={product.product?._id} flexDirection={'row'} alignItems={'center'} columnGap={2}>
                            <Avatar src={product.product?.thumbnail}></Avatar>
                            <Typography>{product.product?.title || "Deleted Product"}</Typography>
                          </Stack>
                        ))
                      }
                    </TableCell>
                    <TableCell align="right">{order.total}</TableCell>
                    <TableCell align="right">
                      <Stack>
                        <Typography>{order.address?.[0]?.street || "No Address"}</Typography>
                        <Typography>{order.address?.[0]?.city || ""}</Typography>
                        <Typography>{order.address?.[0]?.state || ""}</Typography>
                        <Typography>{order.address?.[0]?.postalCode || ""}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{order.paymentMode}</TableCell>
                    <TableCell align="right">{new Date(order.createdAt).toDateString()}</TableCell>

                    {/* order status */}
                    <TableCell align="right">

                        {
                          editIndex===index?(

                        <FormControl fullWidth size="small">
                          <InputLabel id="status-select-label">Status</InputLabel>
                          <Select
                            labelId="status-select-label"
                            id="status-select"
                            label="Status"
                            defaultValue={order.status}
                            {...register('status',{required:'Status is required'})}
                            >
                            {
                              editOptions.map((option)=>(
                                <MenuItem disabled={isStatusDisabled(order, option)} key={option} value={option}>
                                  {option} {isStatusDisabled(order, option) ? "(Pending Rx)" : ""}
                                </MenuItem>
                              ))
                            }
                          </Select>
                        </FormControl>
                        ):<Chip label={order.status} sx={getStatusColor(order.status)}/>
                        }
                      
                    </TableCell>

                    {/* Prescription verification */}
                    <TableCell align="right" sx={{ minWidth: 150 }}>
                        {order.prescriptionImage ? (
                          <Stack alignItems={'center'} spacing={1}>
                            <Avatar 
                              src={order.prescriptionImage} 
                              variant="rounded" 
                              sx={{ width: 60, height: 60, cursor: 'pointer', border: '1px solid #E5E7EB', '&:hover': { opacity: 0.8 } }}
                              onClick={() => window.open(order.prescriptionImage, '_blank')}
                            />
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>UID: {order.user?._id || order.user}</Typography>
                            <Chip 
                              size="small" 
                              label={order.prescriptionStatus} 
                              color={order.prescriptionStatus === 'Approved' ? 'success' : order.prescriptionStatus === 'Rejected' ? 'error' : 'warning'} 
                              variant="filled"
                              sx={{ fontWeight: 600 }}
                            />
                            <Stack direction="row" spacing={1} mt={1}>
                                <IconButton 
                                  size="small" 
                                  sx={{ color: order.prescriptionStatus === 'Approved' ? '#2EB29B' : '#ccc', bgcolor: 'rgba(46, 178, 155, 0.1)' }}
                                  onClick={() => dispatch(updateOrderByIdAsync({ ...order, prescriptionStatus: 'Approved' }))}
                                  title="Approve Certificate"
                                >
                                  <CheckCircleOutlinedIcon fontSize="small" />
                                </IconButton>
                                <IconButton 
                                  size="small" 
                                  sx={{ color: order.prescriptionStatus === 'Rejected' ? '#E53935' : '#ccc', bgcolor: 'rgba(229, 57, 53, 0.1)' }}
                                  onClick={() => dispatch(updateOrderByIdAsync({ ...order, prescriptionStatus: 'Rejected' }))}
                                  title="Reject Certificate"
                                >
                                  <BlockOutlinedIcon fontSize="small" />
                                </IconButton>
                            </Stack>
                          </Stack>
                        ) : (
                          <Typography variant="caption" color="text.secondary">No Rx Required</Typography>
                        )}
                    </TableCell>

                    {/* actions */}
                    <TableCell align="right">

                      {
                        editIndex===index?(
                          <Button>

                            <IconButton type='submit'><CheckCircleOutlinedIcon/></IconButton>
                          </Button>
                        )
                        :
                        <IconButton onClick={()=>setEditIndex(index)}><EditOutlinedIcon/></IconButton>
                      }

                    </TableCell>

                  </TableRow>
                ))}

              </TableBody>
            </Table>
          </TableContainer>
          :
          <Stack width={is480?"auto":'30rem'} justifyContent={'center'}>

            <Stack rowGap={'1rem'}>
                <Lottie animationData={noOrdersAnimation}/>
                <Typography textAlign={'center'} alignSelf={'center'} variant='h6' fontWeight={400}>There are no orders currently</Typography>
            </Stack>
              

          </Stack>  
        }
    
    </Stack>
    
    </Stack>
  )
}
