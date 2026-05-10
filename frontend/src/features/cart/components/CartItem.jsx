import { Box, Button, IconButton, Paper, Stack, Typography, useMediaQuery, useTheme } from '@mui/material'
import React from 'react'
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { useDispatch } from 'react-redux';
import { deleteCartItemByIdAsync, updateCartItemByIdAsync } from '../CartSlice';
import { Link } from 'react-router-dom';

export const CartItem = ({id,thumbnail,title,category,brand,price,quantity,stockQuantity,productId}) => {


    const dispatch=useDispatch()
    const theme=useTheme()
    const is900=useMediaQuery(theme.breakpoints.down(900))
    const is480=useMediaQuery(theme.breakpoints.down(480))
    const is552=useMediaQuery(theme.breakpoints.down(552))

    const handleAddQty=()=>{
        const update={_id:id,quantity:quantity+1}
        dispatch(updateCartItemByIdAsync(update))
    }
    const handleRemoveQty=()=>{
        if(quantity===1){
            dispatch(deleteCartItemByIdAsync(id))
        }
        else{
            const update={_id:id,quantity:quantity-1}
            dispatch(updateCartItemByIdAsync(update))
        }
    }

    const handleProductRemove=()=>{
        dispatch(deleteCartItemByIdAsync(id))
    }


  return (
    <Paper 
        elevation={0} 
        sx={{ 
            p: is900 ? 2 : 3, 
            borderRadius: '20px', 
            border: '1px solid #F1F1F1',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            transition: 'all 0.2s ease',
            '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.04)' }
        }}
    >
        {/* image and details */}
        <Stack direction="row" spacing={3} alignItems="center" flex={1}>
            <Box 
                component={Link} 
                to={`/product-details/${productId}`}
                sx={{ 
                    width: is552 ? "100px" : '140px', 
                    height: is552 ? "100px" : '140px',
                    backgroundColor: '#F8F9FA',
                    borderRadius: '16px',
                    p: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                <img style={{ width: "100%", height: "100%", objectFit: "contain" }} src={thumbnail} alt={title} />
            </Box>

            <Stack spacing={0.5}>
                <Typography 
                    component={Link} 
                    to={`/product-details/${productId}`} 
                    sx={{ textDecoration: "none", color: 'text.primary', fontWeight: 700, '&:hover': { color: '#2EB29B' } }} 
                    variant='h6'
                >
                    {title}
                </Typography>
                <Typography variant='body2' color='text.secondary' fontWeight={600}>{brand}</Typography>
                
                <Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 2 }}>
                    <Stack 
                        direction="row" 
                        alignItems="center" 
                        sx={{ 
                            backgroundColor: '#F8F9FA', 
                            borderRadius: '10px', 
                            p: 0.5,
                            border: '1px solid #F1F1F1'
                        }}
                    >
                        <IconButton size="small" onClick={handleRemoveQty} sx={{ color: '#2EB29B' }}>
                            <RemoveIcon fontSize="small" />
                        </IconButton>
                        <Typography sx={{ mx: 1.5, fontWeight: 700 }}>{quantity}</Typography>
                        <IconButton size="small" onClick={handleAddQty} sx={{ color: '#2EB29B' }}>
                            <AddIcon fontSize="small" />
                        </IconButton>
                    </Stack>
                    
                    <Button 
                        size="small" 
                        onClick={handleProductRemove} 
                        sx={{ 
                            color: '#D32F2F', 
                            fontWeight: 700, 
                            textTransform: 'none',
                            '&:hover': { backgroundColor: 'rgba(211, 47, 47, 0.05)' }
                        }}
                    >
                        Remove
                    </Button>
                </Stack>
            </Stack>
        </Stack>

        {/* price display */}
        <Stack alignItems="flex-end">
            <Typography variant='h6' fontWeight={800} color="#2EB29B">
                ₹{price * quantity}
            </Typography>
            <Typography variant='caption' color="text.secondary" fontWeight={500}>
                ₹{price} / item
            </Typography>
        </Stack>
    </Paper>
  )
}
