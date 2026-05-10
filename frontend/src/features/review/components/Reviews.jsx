import { Box, Button, IconButton, LinearProgress, Paper, Pagination, Rating, Stack, TextField, Typography, useMediaQuery } from '@mui/material'
import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createReviewAsync, resetReviewAddStatus, resetReviewDeleteStatus, resetReviewUpdateStatus, selectReviewAddStatus, selectReviewDeleteStatus, selectReviewStatus, selectReviewUpdateStatus, selectReviews } from '../ReviewSlice'
import { ReviewItem } from './ReviewItem'
import { LoadingButton } from '@mui/lab'
import { useForm } from 'react-hook-form'
import { selectLoggedInUser } from '../../auth/AuthSlice'
import {toast} from 'react-toastify'
import CreateIcon from '@mui/icons-material/Create';
import {MotionConfig, motion} from 'framer-motion'
import { useTheme } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close';

export const Reviews = ({productId,averageRating}) => {

    const dispatch=useDispatch()
    const reviews=useSelector(selectReviews)
    const [value,setValue]=useState(1)
    const {register,handleSubmit,reset,formState: { errors }} = useForm()
    const loggedInUser=useSelector(selectLoggedInUser)
    const reviewStatus=useSelector(selectReviewStatus)
    const ref=useRef(null)
    


    const reviewAddStatus=useSelector(selectReviewAddStatus)
    const reviewDeleteStatus=useSelector(selectReviewDeleteStatus)
    const reviewUpdateStatus=useSelector(selectReviewUpdateStatus)

    const [writeReview,setWriteReview]=useState(false)
    const theme=useTheme()

    const is840=useMediaQuery(theme.breakpoints.down(840))
    const is480=useMediaQuery(theme.breakpoints.down(480))

    useEffect(()=>{

        if(reviewAddStatus==='fulfilled'){
            toast.success("Review added")
        }
        else if(reviewAddStatus==='rejected'){
            toast.error("Error posting review, please try again later")
        }

        reset()
        setValue(1)
        
    },[reviewAddStatus])

    useEffect(()=>{

        if(reviewDeleteStatus==='fulfilled'){
            toast.success("Review deleted")
        }
        else if(reviewDeleteStatus==='rejected'){
            toast.error("Error deleting review, please try again later")
        }
    },[reviewDeleteStatus])

    useEffect(()=>{

        if(reviewUpdateStatus==='fulfilled'){
            toast.success("Review updated")
        }
        else if(reviewUpdateStatus==='rejected'){
            toast.error("Error updating review, please try again later")
        }
    },[reviewUpdateStatus])

    useEffect(()=>{
        return ()=>{
            dispatch(resetReviewAddStatus())
            dispatch(resetReviewDeleteStatus())
            dispatch(resetReviewUpdateStatus())
        }
    },[])

    const ratingCounts={
        5:0,
        4:0,
        3:0,
        2:0,
        1:0
    }

    reviews.map((review)=>{
        ratingCounts[review.rating]=ratingCounts[review.rating]+1
    })


    const handleAddReview=(data)=>{
        const review={...data,rating:value,user:loggedInUser._id,product:productId}
        dispatch(createReviewAsync(review))
        setWriteReview(false)
    }

    

  return (
    <Stack rowGap={6} alignSelf={"flex-start"} width={is480 ? "90vw" : is840 ? "100%" : '100%'} sx={{ mt: 4 }}>
        
        {/* Header and Summary */}
        <Stack spacing={4}>
            <Stack direction="row" justifyContent="center" width="100%" alignItems="center" position="relative" sx={{ mb: 2.5 }}>
                {!writeReview && !loggedInUser?.isAdmin && loggedInUser?.role !== 'SELLER' && (
                    <Button 
                        onClick={() => setWriteReview(true)}
                        size="small" 
                        variant="contained" 
                        startIcon={<CreateIcon />} 
                        sx={{ 
                            borderRadius: '10px', 
                            textTransform: 'none', 
                            fontWeight: 700, 
                            position: is480 ? 'static' : 'absolute', 
                            right: is480 ? 'auto' : 32,
                            mb: is480 ? 2 : 0
                        }}
                    >
                        Write Review
                    </Button>
                )}
                <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', textAlign: 'center' }}>Customer Reviews</Typography>
            </Stack>

            {reviews?.length ? (
                <Stack 
                    direction={is840 ? "column" : "row"} 
                    spacing={is840 ? 4 : 8} 
                    sx={{ p: 4, bgcolor: theme.palette.mode === 'light' ? '#F9FAFB' : 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid', borderColor: 'divider' }}
                >
                    {/* Average Score */}
                    <Stack spacing={1} justifyContent="center" alignItems="center" sx={{ minWidth: is840 ? '100%' : '140px' }}>
                        <Typography variant='h1' sx={{ fontWeight: 800, fontSize: '4rem', color: 'primary.main', lineHeight: 1 }}>{averageRating}</Typography>
                        <Rating readOnly value={averageRating} precision={0.5} sx={{ color: '#FFB400' }} />
                        <Typography variant='body2' sx={{ color: 'text.secondary', fontWeight: 600 }}>{reviews.length} total reviews</Typography>
                    </Stack>

                    {/* Progress Bars */}
                    <Stack spacing={1.5} flexGrow={1}>
                        {[5, 4, 3, 2, 1].map((number) => (
                            <Stack key={number} direction="row" alignItems="center" spacing={2}>
                                <Typography variant="body2" sx={{ fontWeight: 700, minWidth: '45px', color: 'text.secondary' }}>{number} star</Typography>
                                <LinearProgress 
                                    variant='determinate' 
                                    value={(ratingCounts[number] / reviews?.length) * 100} 
                                    sx={{ 
                                        flexGrow: 1, 
                                        height: 8, 
                                        borderRadius: 4, 
                                        bgcolor: theme.palette.mode === 'light' ? '#E2E8F0' : 'rgba(255,255,255,0.1)',
                                        '& .MuiLinearProgress-bar': { bgcolor: 'primary.main', borderRadius: 4 }
                                    }} 
                                />
                                <Typography variant="body2" sx={{ minWidth: '35px', fontWeight: 600, color: 'text.secondary' }}>
                                    {Math.round((ratingCounts[number] / (reviews?.length || 1)) * 100)}%
                                </Typography>
                            </Stack>
                        ))}
                    </Stack>
                </Stack>
            ) : (
                <Box sx={{ textAlign: 'center', py: 6, bgcolor: theme.palette.mode === 'light' ? '#F9FAFB' : 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px dashed', borderColor: 'divider' }}>
                    <Typography variant='h6' color={'text.secondary'} fontWeight={600}>
                        {loggedInUser?.isAdmin ? "No reviews yet for this product" : "Be the first to share your experience!"}
                    </Typography>
                </Box>
            )}
        </Stack>

        {/* Add Review Form */}
        {writeReview && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <Paper elevation={0} sx={{ p: 4, borderRadius: '20px', border: '1px solid', borderColor: 'primary.main', bgcolor: theme.palette.mode === 'light' ? '#F0FFF4' : 'rgba(46, 178, 155, 0.05)' }}>
                    <Stack spacing={3} component="form" noValidate onSubmit={handleSubmit(handleAddReview)}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6" fontWeight={800} color="primary.main">Your Feedback</Typography>
                            <IconButton onClick={() => setWriteReview(false)} size="small" sx={{ color: 'text.secondary' }}><CloseIcon /></IconButton>
                        </Stack>

                        <Stack spacing={1}>
                            <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>Overall Rating</Typography>
                            <Rating size='large' value={value} onChange={(e, val) => setValue(val)} sx={{ color: '#FFB400' }} />
                        </Stack>

                        <TextField 
                            {...register("comment", { required: true })} 
                            multiline 
                            rows={4} 
                            fullWidth 
                            placeholder='What did you like or dislike? How did it help you?'
                            sx={{ 
                                bgcolor: 'background.paper',
                                '& .MuiOutlinedInput-root': { borderRadius: '12px', color: 'text.primary' }
                            }}
                        />

                        <Stack direction="row" spacing={2} justifyContent="flex-end">
                            <LoadingButton 
                                loading={reviewStatus === 'pending'} 
                                type='submit' 
                                variant='contained' 
                                sx={{ borderRadius: '10px', px: 4, py: 1.2, fontWeight: 700 }}
                            >
                                Submit Review
                            </LoadingButton>
                            <Button 
                                onClick={() => setWriteReview(false)} 
                                color='inherit' 
                                sx={{ fontWeight: 600, color: 'text.secondary' }}
                            >
                                Cancel
                            </Button>
                        </Stack>
                    </Stack>
                </Paper>
            </motion.div>
        )}

        {/* Reviews List */}
        <Stack spacing={3}>
            {reviews?.map((review) => (
                <ReviewItem 
                    key={review._id} 
                    id={review._id} 
                    userid={review.user._id} 
                    comment={review.comment} 
                    createdAt={review.createdAt} 
                    rating={review.rating} 
                    username={review.user.name} 
                />
            ))}
        </Stack>
    </Stack>
  )
}
