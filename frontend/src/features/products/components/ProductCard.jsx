import { FormHelperText, Paper, Stack, Typography, useMediaQuery, useTheme, Box, Checkbox, IconButton } from '@mui/material'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import Favorite from '@mui/icons-material/Favorite';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { useDispatch, useSelector } from 'react-redux';
import { selectLoggedInUser } from '../../auth/AuthSlice';
import { addToCartAsync, selectCartItems, addToGuestCart, selectGuestCartItems } from '../../cart/CartSlice';
import { createWishlistItemAsync, deleteWishlistItemByIdAsync, selectWishlistItems, addToGuestWishlist, removeFromGuestWishlist, selectGuestWishlistItems } from '../../wishlist/WishlistSlice';
import { toast } from 'react-toastify'

export const ProductCard = ({ id, title, price, thumbnail, brand, stockQuantity, packSize, isPrescriptionRequired, handleAddRemoveFromWishlist, isWishlistCard, isAdminCard }) => {
    const navigate = useNavigate()
    const wishlistItems = useSelector(selectWishlistItems)
    const guestWishlistItems = useSelector(selectGuestWishlistItems)
    const loggedInUser = useSelector(selectLoggedInUser)
    const cartItems = useSelector(selectCartItems)
    const guestCartItems = useSelector(selectGuestCartItems)
    const dispatch = useDispatch()

    const theme = useTheme()
    // ... breakpoints ...
    const is1410 = useMediaQuery(theme.breakpoints.down(1410))
    const is932 = useMediaQuery(theme.breakpoints.down(932))
    const is752 = useMediaQuery(theme.breakpoints.down(752))
    const is608 = useMediaQuery(theme.breakpoints.down(608))
    const is488 = useMediaQuery(theme.breakpoints.down(488))
    const is408 = useMediaQuery(theme.breakpoints.down(408))

    const isProductAlreadyinWishlist = loggedInUser 
        ? wishlistItems.some((item) => item.product._id === id)
        : guestWishlistItems.some((item) => item.product._id === id)

    const isProductAlreadyInCart = loggedInUser
        ? cartItems.some((item) => item.product._id === id)
        : guestCartItems.some((item) => item.product._id === id)

    const handleAddToCart = async (e) => {
        e.stopPropagation()
        
        if(loggedInUser){
            const data = { user: loggedInUser?._id, product: id }
            dispatch(addToCartAsync(data))
        } else {
            // GUEST ADD
            const guestItem = { product: { _id: id, title, price, thumbnail, brand, packSize }, quantity: 1 };
            dispatch(addToGuestCart(guestItem));
            toast.success("Added to guest cart!")
        }
    }

    const handleWishlistToggle = (e) => {
        e.stopPropagation();
        if (loggedInUser) {
            handleAddRemoveFromWishlist(e, id);
        } else {
            // GUEST WISHLIST
            if (isProductAlreadyinWishlist) {
                dispatch(removeFromGuestWishlist(id));
                toast.info("Removed from wishlist");
            } else {
                dispatch(addToGuestWishlist({ product: { _id: id, title, price, thumbnail, brand, packSize } }));
                toast.success("Added to wishlist!");
            }
        }
    }

    if (!isProductAlreadyinWishlist && isWishlistCard) return null;

    return (
        <Stack
            component={isAdminCard ? "div" : isWishlistCard ? "div" : is408 ? "div" : Paper}
            elevation={0}
            sx={{
                cursor: "pointer",
                width: is408 ? '100%' : is488 ? "200px" : is608 ? "240px" : is752 ? "300px" : is932 ? '240px' : is1410 ? '300px' : '340px',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: "background.paper",
                borderRadius: "20px",
                border: "1px solid",
                borderColor: "divider",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                overflow: "hidden",
                position: "relative",
                "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: theme.palette.mode === 'light' ? "0 12px 30px rgba(0,0,0,0.08)" : "0 12px 30px rgba(0,0,0,0.3)",
                    "& .product-image": {
                        transform: "scale(1.08)",
                    },
                },
                margin: '10px',
            }}
            onClick={() => navigate(`/product-details/${id}`)}
        >
            {/* Prescription Requirement Badge */}
            {isPrescriptionRequired && (
                <Box
                    sx={{
                        position: "absolute",
                        top: 15,
                        left: 15,
                        zIndex: 10,
                        backgroundColor: "#E53935",
                        color: "white",
                        padding: "4px 10px",
                        borderRadius: "8px",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        boxShadow: "0 4px 15px rgba(229, 57, 53, 0.3)",
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5
                    }}
                >
                    Rx Required
                </Box>
            )}

            {/* Wishlist Icon Overlay */}
            {!isAdminCard && (
                <Box
                    sx={{
                        position: "absolute",
                        top: 15,
                        right: 15,
                        zIndex: 10,
                        backgroundColor: theme.palette.mode === 'light' ? "rgba(255, 255, 255, 0.9)" : "rgba(30, 41, 59, 0.9)",
                        borderRadius: "50%",
                        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: theme.palette.mode === 'dark' ? "1px solid rgba(255,255,255,0.1)" : "none"
                    }}
                >
                    <Checkbox
                        onClick={(e) => e.stopPropagation()}
                        checked={isProductAlreadyinWishlist}
                        onChange={handleWishlistToggle}
                        icon={<FavoriteBorder fontSize="small" sx={{ color: 'text.secondary' }} />}
                        checkedIcon={<Favorite fontSize="small" sx={{ color: '#E53935' }} />}
                    />
                </Box>
            )}

            {/* Image display */}
            <Box
                sx={{
                    width: "100%",
                    height: 200,
                    overflow: "hidden",
                    backgroundColor: theme.palette.mode === 'light' ? "#F8F9FA" : "rgba(255,255,255,0.03)",
                }}
            >
                <Box
                    component="img"
                    className="product-image"
                    src={thumbnail}
                    alt={title}
                    onError={(e) => {
                        e.target.onerror = null; 
                        e.target.src = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80';
                    }}
                    sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        p: 2,
                        transition: "transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                />
            </Box>

            {/* lower section */}
            <Stack p={2} spacing={1} sx={{ flexGrow: 1 }}>
                <Stack spacing={0.3}>
                    <Typography
                        variant='h6'
                        sx={{
                            fontWeight: 700,
                            fontSize: '1.1rem',
                            lineHeight: 1.3,
                            mb: 0.5,
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: 'vertical',
                            color: 'text.primary'
                        }}
                    >
                        {title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                        {brand}
                    </Typography>
                     {isPrescriptionRequired ? (
                        <Typography variant="caption" sx={{ color: '#FF5252', fontWeight: 700, mt: 0.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                           🛡️ Certified Medicine
                        </Typography>
                     ) : (
                        <Box sx={{ height: '24px', mt: 0.5 }} />
                     )}
                </Stack>

                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack>
                        <Typography
                            sx={{
                                fontSize: '1.25rem',
                                fontWeight: 800,
                                color: '#2EB29B'
                            }}
                        >
                            ₹{price} <Box component="span" sx={{ fontSize: '0.85rem', fontWeight: 600, color: 'text.secondary' }}>per pack</Box>
                        </Typography>
                        <Typography
                            variant="caption"
                            sx={{ color: 'text.secondary', fontWeight: 500 }}
                        >
                            [{packSize ? (packSize.includes('Pack') ? packSize.replace('Pack of', '').trim() + ' pcs' : packSize) : '10 pcs'} per pack]
                        </Typography>
                    </Stack>

                    {!isWishlistCard && (
                        isProductAlreadyInCart ? (
                            <Typography
                                variant="caption"
                                sx={{
                                    color: '#2EB29B',
                                    fontWeight: 700,
                                    backgroundColor: 'rgba(46, 178, 155, 0.1)',
                                    px: 1.5,
                                    py: 0.5,
                                    borderRadius: '6px'
                                }}
                            >
                                IN CART
                            </Typography>
                        ) : (
                            (!isAdminCard && loggedInUser?.role !== 'SELLER' && !loggedInUser?.isAdmin) && (
                                <IconButton
                                    onClick={(e) => handleAddToCart(e)}
                                    sx={{
                                        backgroundColor: '#2EB29B',
                                        color: 'white',
                                        '&:hover': { backgroundColor: '#00826C' },
                                        borderRadius: '10px',
                                        width: '40px',
                                        height: '40px'
                                    }}
                                >
                                    <ShoppingCartOutlinedIcon fontSize="small" />
                                </IconButton>
                            )
                        )
                    )}
                </Stack>

                {stockQuantity <= 20 && (
                    <Typography
                        sx={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: stockQuantity < 5 ? '#FF5252' : '#FFA726',
                            backgroundColor: theme.palette.mode === 'light' 
                                ? (stockQuantity < 5 ? 'rgba(211, 47, 47, 0.05)' : 'rgba(245, 124, 0, 0.05)')
                                : (stockQuantity < 5 ? 'rgba(255, 82, 82, 0.1)' : 'rgba(255, 167, 38, 0.1)'),
                            textAlign: 'center',
                            py: 0.5,
                            borderRadius: '4px'
                        }}
                    >
                        {stockQuantity === 1 ? "Only 1 left in stock!" : `Limited Stock: ${stockQuantity} left`}
                    </Typography>
                )}
            </Stack>
        </Stack>
    )
}
