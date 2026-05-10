import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { clearSelectedProduct, fetchProductByIdAsync, resetProductFetchStatus, selectProductFetchStatus, selectSelectedProduct } from '../ProductSlice'
import { Box,Checkbox,Rating, Stack,Typography, useMediaQuery,Button,Paper, IconButton} from '@mui/material'
import { LoadingButton } from '@mui/lab'
import { addToCartAsync, resetCartItemAddStatus, selectCartItemAddStatus, selectCartItems, addToGuestCart, selectGuestCartItems } from '../../cart/CartSlice'
import { selectLoggedInUser } from '../../auth/AuthSlice'
import { fetchReviewsByProductIdAsync,resetReviewFetchStatus,selectReviewFetchStatus,selectReviews,} from '../../review/ReviewSlice'
import { Reviews } from '../../review/components/Reviews'
import {toast} from 'react-toastify'
import {MotionConfig, motion} from 'framer-motion'
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import CachedOutlinedIcon from '@mui/icons-material/CachedOutlined';
import Favorite from '@mui/icons-material/Favorite'
import { createWishlistItemAsync, deleteWishlistItemByIdAsync, resetWishlistItemAddStatus, resetWishlistItemDeleteStatus, selectWishlistItemAddStatus, selectWishlistItemDeleteStatus, selectWishlistItems, addToGuestWishlist, removeFromGuestWishlist, selectGuestWishlistItems } from '../../wishlist/WishlistSlice'
import { useTheme } from '@mui/material'
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import SwipeableViews from 'react-swipeable-views';
import { autoPlay } from 'react-swipeable-views-utils';
import MobileStepper from '@mui/material/MobileStepper';
import Lottie from 'lottie-react'
import {loadingAnimation} from '../../../assets'


const SIZES=['XS','S','M','L','XL']
const COLORS=['#020202','#F6F6F6','#B82222','#BEA9A9','#E2BB8D']
const AutoPlaySwipeableViews = autoPlay(SwipeableViews);


export const ProductDetails = () => {
    const {id}=useParams()
    const product=useSelector(selectSelectedProduct)
    const loggedInUser=useSelector(selectLoggedInUser)
    const dispatch=useDispatch()
    const cartItems=useSelector(selectCartItems)
    const guestCartItems = useSelector(selectGuestCartItems)
    const cartItemAddStatus=useSelector(selectCartItemAddStatus)
    const [quantity,setQuantity]=useState(1)
    const [selectedSize,setSelectedSize]=useState('')
    const [selectedColorIndex,setSelectedColorIndex]=useState(-1)
    const reviews=useSelector(selectReviews)
    const [selectedImageIndex,setSelectedImageIndex]=useState(0)
    const theme=useTheme()
    const is1420=useMediaQuery(theme.breakpoints.down(1420))
    const is990=useMediaQuery(theme.breakpoints.down(990))
    const is840=useMediaQuery(theme.breakpoints.down(840))
    const is500=useMediaQuery(theme.breakpoints.down(500))
    const is480=useMediaQuery(theme.breakpoints.down(480))
    const is387=useMediaQuery(theme.breakpoints.down(387))
    const is340=useMediaQuery(theme.breakpoints.down(340))

    const wishlistItems=useSelector(selectWishlistItems)
    const guestWishlistItems = useSelector(selectGuestWishlistItems)



    const isProductAlreadyInCart = loggedInUser 
        ? cartItems.some((item)=>item.product._id===id)
        : guestCartItems.some((item)=>item.product._id===id)

    const isProductAlreadyinWishlist = loggedInUser
        ? wishlistItems.some((item)=>item.product._id===id)
        : guestWishlistItems.some((item)=>item.product._id===id)

    const productFetchStatus=useSelector(selectProductFetchStatus)
    const reviewFetchStatus=useSelector(selectReviewFetchStatus)

    const totalReviewRating=reviews.reduce((acc,review)=>acc+review.rating,0)
    const totalReviews=reviews.length
    const averageRating=parseInt(Math.ceil(totalReviewRating/totalReviews))

    const wishlistItemAddStatus=useSelector(selectWishlistItemAddStatus)
    const wishlistItemDeleteStatus=useSelector(selectWishlistItemDeleteStatus)
    
    const navigate=useNavigate()
    useEffect(()=>{
        window.scrollTo({
            top:0,
            behavior:"instant"
        })
    },[])
    
    useEffect(()=>{
        if(id){
            dispatch(fetchProductByIdAsync(id))
            dispatch(fetchReviewsByProductIdAsync(id))
        }
    },[id])

    useEffect(()=>{

        if(cartItemAddStatus==='fulfilled'){
            toast.success("Product added to cart")
        }

        else if(cartItemAddStatus==='rejected'){
            toast.error('Error adding product to cart, please try again later')
        }
    },[cartItemAddStatus])

    useEffect(()=>{
        if(wishlistItemAddStatus==='fulfilled'){
            toast.success("Product added to wishlist")
        }
        else if(wishlistItemAddStatus==='rejected'){
            toast.error("Error adding product to wishlist, please try again later")
        }
    },[wishlistItemAddStatus])

    useEffect(()=>{
        if(wishlistItemDeleteStatus==='fulfilled'){
            toast.success("Product removed from wishlist")
        }
        else if(wishlistItemDeleteStatus==='rejected'){
            toast.error("Error removing product from wishlist, please try again later")
        }
    },[wishlistItemDeleteStatus])

    useEffect(()=>{
        if(productFetchStatus==='rejected'){
            toast.error("Error fetching product details, please try again later")
        }
    },[productFetchStatus])

    useEffect(()=>{
        if(reviewFetchStatus==='rejected'){
            toast.error("Error fetching product reviews, please try again later")
        }
    },[reviewFetchStatus])

    useEffect(()=>{
        return ()=>{
            dispatch(clearSelectedProduct())
            dispatch(resetProductFetchStatus())
            dispatch(resetReviewFetchStatus())
            dispatch(resetWishlistItemDeleteStatus())
            dispatch(resetWishlistItemAddStatus())
            dispatch(resetCartItemAddStatus())
        }
    },[])

    const handleAddToCart=()=>{
        if(loggedInUser){
            const item={user:loggedInUser._id,product:id,quantity}
            dispatch(addToCartAsync(item))
        } else {
            // GUEST
            dispatch(addToGuestCart({ 
                product: { _id: id, title: product.title, price: product.price, thumbnail: product.images[0], brand: product.brand, packSize: product.packSize }, 
                quantity 
            }));
            toast.success("Added to guest cart!")
        }
        setQuantity(1)
    }

    const handleDecreaseQty=()=>{
        if(quantity!==1){
            setQuantity(quantity-1)
        }
    }
    
    const handleIncreaseQty=()=>{
        if(quantity<20 && quantity<product.stockQuantity){
            setQuantity(quantity+1)
        }
    }

    const handleSizeSelect=(size)=>{
        setSelectedSize(size)
    }

    const handleAddRemoveFromWishlist=(e)=>{
        if (loggedInUser) {
            if(e.target.checked){
                const data={user:loggedInUser?._id,product:id}
                dispatch(createWishlistItemAsync(data))
            } else {
                const index=wishlistItems.findIndex((item)=>item.product._id===id)
                dispatch(deleteWishlistItemByIdAsync(wishlistItems[index]._id));
            }
        } else {
            // GUEST
            if (e.target.checked) {
                dispatch(addToGuestWishlist({ product: { _id: id, title: product.title, price: product.price, thumbnail: product.images[0], brand: product.brand, packSize: product.packSize } }));
                toast.success("Added to wishlist!");
            } else {
                dispatch(removeFromGuestWishlist(id));
                toast.info("Removed from wishlist");
            }
        }
    }

    const [activeStep, setActiveStep] = React.useState(0);
    const maxSteps = product?.images?.length || 0;

    const handleNext = () => {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    const handleStepChange = (step) => {
        setActiveStep(step);
    };
    

  return (
    <>
    {!(productFetchStatus==='rejected' && reviewFetchStatus==='rejected') && <Stack sx={{justifyContent:'center',alignItems:'center',mb:'2rem',rowGap:"2rem"}}>
        {
            (productFetchStatus || reviewFetchStatus) === 'pending'?
            <Stack width={is500?"35vh":'25rem'} height={'calc(100vh - 4rem)'} justifyContent={'center'} alignItems={'center'}>
                <Lottie animationData={loadingAnimation}/>
            </Stack>
            :
            <Stack>
                
                {/* product details */}
                <Stack 
                    width={is480 ? "100%" : is1420 ? "95%" : '88rem'} 
                    direction={is840 ? "column" : "row"} 
                    spacing={is990 ? 4 : 8}
                    sx={{ mt: is840 ? 2 : 8, mb: 8 }}
                >
                    {/* left stack (images) */}
                    <Stack flex={1.2} direction="row" spacing={3} sx={{ height: is840 ? "auto" : "600px" }}>
                        {/* image thumbnails */}
                        {!is1420 && (
                            <Stack spacing={2} sx={{ overflowY: "auto", pr: 1, minWidth: "120px" }}>
                                {product?.images?.map((image, index) => (
                                    <Box
                                        key={index}
                                        onClick={() => setSelectedImageIndex(index)}
                                        sx={{
                                            cursor: "pointer",
                                            borderRadius: "12px",
                                            overflow: "hidden",
                                            border: selectedImageIndex === index ? "2px solid #2EB29B" : "1px solid #F1F1F1",
                                            transition: "all 0.2s ease",
                                            "&:hover": { transform: "translateY(-2px)", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }
                                        }}
                                    >
                                        <img 
                                            src={image} 
                                            alt={`Thumb ${index}`} 
                                            onError={(e) => {
                                                e.target.onerror = null; 
                                                e.target.src = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80';
                                            }}
                                            style={{ width: "100%", height: "100px", objectFit: "contain", padding: '8px' }} 
                                        />
                                    </Box>
                                ))}
                            </Stack>
                        )}
                        
                        {/* main image */}
                        <Box flex={1}>
                            {is1420 ? (
                                <Box sx={{ width: "100%", borderRadius: "24px", overflow: "hidden", backgroundColor: "#F8F9FA", p: 2 }}>
                                    {product?.images?.length > 1 ? (
                                        <>
                                        <AutoPlaySwipeableViews index={activeStep} onChangeIndex={handleStepChange} enableMouseEvents>
                                            {product.images.map((image, index) => (
                                                <Box 
                                                    key={index} 
                                                    component="img" 
                                                    src={image} 
                                                    sx={{ width: '100%', height: is480 ? "300px" : "450px", objectFit: "contain" }} 
                                                />
                                            ))}
                                        </AutoPlaySwipeableViews>
                                        <MobileStepper 
                                            steps={maxSteps} 
                                            position="static" 
                                            activeStep={activeStep} 
                                            nextButton={<Button size="small" onClick={handleNext} disabled={activeStep === maxSteps - 1}>Next</Button>}
                                            backButton={<Button size="small" onClick={handleBack} disabled={activeStep === 0}>Back</Button>}
                                            sx={{ backgroundColor: 'transparent' }}
                                        />
                                        </>
                                    ) : (
                                        product?.images?.length === 1 && (
                                            <Box 
                                                component="img" 
                                                src={product.images[0]} 
                                                sx={{ width: '100%', height: is480 ? "300px" : "450px", objectFit: "contain" }} 
                                            />
                                        )
                                    )}
                                </Box>
                            ) : (
                                <Box sx={{ 
                                    width: "100%", 
                                    height: "100%", 
                                    borderRadius: "24px", 
                                    backgroundColor: "#F8F9FA", 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    p: 4,
                                    border: '1px solid #F1F1F1',
                                    boxShadow: '0 8px 30px rgba(0,0,0,0.02)'
                                }}>
                                    {product?.images?.[selectedImageIndex] && (
                                        <img 
                                            src={product?.images?.[selectedImageIndex]} 
                                            alt={product?.title} 
                                            onError={(e) => {
                                                e.target.onerror = null; 
                                                e.target.src = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80';
                                            }}
                                            style={{ width: "100%", height: "100%", objectFit: "contain" }} 
                                        />
                                    )}
                                </Box>
                            )}
                        </Box>
                    </Stack>

                    {/* right stack - about product */}
                    <Stack flex={1} spacing={4}>
                        <Box>
                            <Typography variant="overline" color="#2EB29B" fontWeight={800} sx={{ letterSpacing: '0.1rem' }}>
                                Medicines & Pharmacy
                            </Typography>
                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 1, mb: 1.5 }}>
                                <Typography variant={is480 ? "h4" : "h3"} fontWeight={800} sx={{ color: 'text.primary' }}>
                                    {product?.title}
                                </Typography>
                                {product?.isPrescriptionRequired && (
                                    <Box 
                                        sx={{ 
                                            bgcolor: '#E53935', 
                                            color: 'white', 
                                            px: 1.5, 
                                            py: 0.5, 
                                            borderRadius: '8px', 
                                            fontSize: '0.85rem', 
                                            fontWeight: 800,
                                            boxShadow: '0 4px 15px rgba(229, 57, 53, 0.3)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 0.5
                                        }}
                                    >
                                        Rx Required
                                    </Box>
                                )}
                            </Stack>
                            
                            {product?.isPrescriptionRequired && (
                                <Paper elevation={0} sx={{ bgcolor: theme.palette.mode === 'light' ? 'rgba(229, 57, 53, 0.05)' : 'rgba(229, 57, 53, 0.1)', p: 1.5, borderRadius: '12px', border: '1px solid', borderColor: theme.palette.mode === 'light' ? 'rgba(229, 57, 53, 0.1)' : 'rgba(229, 57, 53, 0.2)', mb: 2 }}>
                                    <Typography variant="caption" sx={{ color: '#E53935', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                        ⚠️ This medicine requires a valid doctor's prescription for verification before fulfillment.
                                    </Typography>
                                </Paper>
                            )}
                            
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <Rating value={averageRating} readOnly size="small" />
                                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                                    ({totalReviews} Reviews)
                                </Typography>
                                <Typography 
                                    variant="caption"
                                    sx={{ 
                                        px: 1.5, 
                                        py: 0.5, 
                                        borderRadius: '6px', 
                                        fontWeight: 700,
                                        backgroundColor: product?.stockQuantity <= 10 ? 'rgba(211, 47, 47, 0.1)' : 'rgba(46, 178, 155, 0.1)',
                                        color: product?.stockQuantity <= 10 ? '#FF5252' : '#2EB29B'
                                    }}
                                >
                                    {product?.stockQuantity <= 10 ? `Only ${product?.stockQuantity} Left` : "In Stock"}
                                </Typography>
                            </Stack>
                        </Box>

                        <Box>
                            <Typography variant="h4" fontWeight={800} color="primary.main">
                                ₹{product?.price}
                                <Typography component="span" variant="body1" color="text.secondary" sx={{ ml: 1, fontWeight: 500, fontSize: '1rem' }}>
                                    per pack
                                </Typography>
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, mt: 0.5 }}>
                                [{product?.packSize ? (product.packSize.includes('Pack') ? product.packSize.replace('Pack of', '').trim() + ' pec' : product.packSize.replace('pcs', 'pec')) : '10 pec'} per pack]
                            </Typography>
                        </Box>

                        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7, fontSize: '1.05rem' }}>
                            {product?.description}
                        </Typography>

                        {(!loggedInUser?.isAdmin && loggedInUser?.role !== 'SELLER') && (
                            <Stack spacing={3}>
                                <Stack direction="row" alignItems="center" spacing={3}>
                                    {/* Quantity Toggle */}
                                    <Stack 
                                        direction="row" 
                                        alignItems="center" 
                                        sx={{ 
                                            backgroundColor: theme.palette.mode === 'light' ? '#F8F9FA' : 'rgba(255,255,255,0.03)', 
                                            borderRadius: '15px', 
                                            p: 0.5,
                                            border: '1px solid',
                                            borderColor: 'divider'
                                        }}
                                    >
                                        <IconButton size="small" onClick={handleDecreaseQty} sx={{ color: '#2EB29B' }}>
                                            <Typography variant="h5" fontWeight={700}>-</Typography>
                                        </IconButton>
                                        <Typography sx={{ mx: 2.5, fontWeight: 800, fontSize: '1.2rem', color: 'text.primary' }}>{quantity}</Typography>
                                        <IconButton size="small" onClick={handleIncreaseQty} sx={{ color: '#2EB29B' }}>
                                            <Typography variant="h5" fontWeight={700}>+</Typography>
                                        </IconButton>
                                    </Stack>

                                    {/* Wishlist Button */}
                                    <Box sx={{ 
                                        backgroundColor: theme.palette.mode === 'light' ? '#FDFDFD' : 'rgba(255,255,255,0.03)', 
                                        border: '1px solid',
                                        borderColor: 'divider', 
                                        borderRadius: '15px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        p: 0.5
                                    }}>
                                        <Checkbox 
                                            checked={isProductAlreadyinWishlist} 
                                            onChange={handleAddRemoveFromWishlist} 
                                            icon={<FavoriteBorder sx={{ color: 'text.secondary' }} />} 
                                            checkedIcon={<Favorite sx={{ color: '#E53935' }} />} 
                                        />
                                    </Box>
                                </Stack>

                                <LoadingButton 
                                    fullWidth
                                    variant="contained" 
                                    onClick={isProductAlreadyInCart ? () => navigate("/cart") : handleAddToCart}
                                    sx={{ 
                                        height: '3.8rem', 
                                        borderRadius: '18px', 
                                        fontSize: '1.1rem', 
                                        fontWeight: 800,
                                        boxShadow: theme.palette.mode === 'light' ? '0 10px 30px rgba(46, 178, 155, 0.2)' : 'none'
                                    }}
                                >
                                    {isProductAlreadyInCart ? "View in Shopping Cart" : "Add to Shopping Cart"}
                                </LoadingButton>
                            </Stack>
                        )}

                        <Stack spacing={2} sx={{ pt: 2 }}>
                            <Paper elevation={0} sx={{ p: 2, borderRadius: '16px', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2, backgroundColor: 'background.paper' }}>
                                <Box sx={{ backgroundColor: 'rgba(46, 178, 155, 0.1)', p: 1.5, borderRadius: '12px' }}>
                                    <LocalShippingOutlinedIcon sx={{ color: '#2EB29B' }} />
                                </Box>
                                <Box>
                                    <Typography variant="subtitle2" fontWeight={700} color="text.primary">Free & Fast Delivery</Typography>
                                    <Typography variant="caption" color="text.secondary">Free delivery available on orders over ₹499</Typography>
                                </Box>
                            </Paper>
                            
                            <Paper elevation={0} sx={{ p: 2, borderRadius: '16px', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2, backgroundColor: 'background.paper' }}>
                                <Box sx={{ backgroundColor: 'rgba(245, 124, 0, 0.1)', p: 1.5, borderRadius: '12px' }}>
                                    <CachedOutlinedIcon sx={{ color: '#F57C00' }} />
                                </Box>
                                <Box>
                                    <Typography variant="subtitle2" fontWeight={700} color="text.primary">Reliable Return Policy</Typography>
                                    <Typography variant="caption" color="text.secondary">Easy 7-day returns for peace of mind</Typography>
                                </Box>
                            </Paper>
                        </Stack>
                    </Stack>
                </Stack>


                {/* reviews */}
                <Stack width={is1420?"auto":'88rem'} p={is480?2:0}>
                    <Reviews productId={id} averageRating={averageRating}/>       
                </Stack>
            
            </Stack>
        }
                
    </Stack>
    }
    </>

  )
}
