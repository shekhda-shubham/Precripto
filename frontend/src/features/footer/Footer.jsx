import { Box, IconButton, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { Stack } from '@mui/material'
import React from 'react'
import { QRCodePng, appStorePng, googlePlayPng, facebookPng, instagramPng, twitterPng, linkedinPng } from '../../assets'
import SendIcon from '@mui/icons-material/Send';
import { MotionConfig, motion } from 'framer-motion';
import { Link } from 'react-router-dom';



export const Footer = () => {

    const theme = useTheme()
    const is700 = useMediaQuery(theme.breakpoints.down(700))


    const labelStyles = {
        fontWeight: 300,
        cursor: 'pointer',
        textDecoration: "none",
        color: "inherit",
    }

    return (
        <Stack sx={{ backgroundColor: theme.palette.primary.main, paddingTop: "3rem", paddingLeft: is700 ? "1rem" : "3rem", paddingRight: is700 ? "1rem" : "3rem", paddingBottom: "1.5rem", rowGap: "5rem", color: "white", justifyContent: "space-around" }}>

            {/* upper */}
            <Stack flexDirection={'row'} rowGap={'1rem'} justifyContent={is700 ? "" : 'space-around'} flexWrap={'wrap'}>

                <Stack rowGap={'1rem'} padding={'1rem'}>
                    <Typography variant='h6' fontSize={'1.5rem'}>Exclusive</Typography>
                    <Typography variant='h6'>Subscribe</Typography>
                    <Typography sx={labelStyles}>Get 10% off your first order</Typography>
                    <TextField placeholder='Enter your email' sx={{ border: '1px solid white', borderRadius: "6px" }} InputProps={{ endAdornment: <IconButton><SendIcon sx={{ color: "white" }} /></IconButton>, style: { color: "whitesmoke" } }} />
                </Stack>

                <Stack rowGap={'1rem'} padding={'1rem'}>
                    <Typography variant='h6'>Support</Typography>
                    <Typography sx={labelStyles}>1, GokulDham SOc.,Mota Varachha,Surat.</Typography>
                    <Typography sx={labelStyles}>Precripto@gmail.com</Typography>
                    <Typography sx={labelStyles}>
                        <a href="tel:+88015888889999" style={{ textDecoration: "none", color: "inherit" }}>
                            +88015-88888-9999
                        </a>
                    </Typography>
                </Stack>

                <Stack rowGap={"1rem"} padding={"1rem"} >
                    <Typography variant="h6">Account</Typography>

                    <Link to="/profile" style={labelStyles}>
                        <Typography sx={labelStyles}>My Account</Typography>
                    </Link>

                    <Link to="/Signup" style={labelStyles}>
                        <Typography sx={labelStyles}>Register</Typography>
                    </Link>

                    <Link to="/cart" style={labelStyles}>
                        <Typography sx={labelStyles}>Cart</Typography>
                    </Link>

                    <Link to="/wishlist" style={labelStyles}>
                        <Typography sx={labelStyles}>Wishlist</Typography>
                    </Link>

                    <Link to="/orders" style={labelStyles}>
                        <Typography sx={labelStyles}>Shop</Typography>
                    </Link>
                </Stack>

                {/* <Stack rowGap={'1rem'} padding={'1rem'}>
                    <Typography variant='h6'>Quick Links</Typography>
                    <Typography sx={labelStyles}>Privacy Policy</Typography>
                    <Typography sx={labelStyles}>Terms Of Use</Typography>
                    <Typography sx={labelStyles}>FAQ</Typography>
                    <Typography sx={labelStyles}>Contact</Typography>
                </Stack> */}

                <Stack rowGap={'1rem'} padding={'1rem'}>
                    <Typography variant='h6'>Download App</Typography>
                    {/* <Typography sx={{ ...labelStyles, color: "graytext", fontWeight: 500 }}>Save $3 with App New User Only</Typography> */}
                    <Stack flexDirection={'row'} columnGap={'.5rem'}>

                        <Box width={'100px'} height={"100px"}>
                            <img src={QRCodePng} height={'100%'} width={'100%'} style={{ objectFit: 'contain' }} alt="QR Code" />
                        </Box>

                        <Stack justifyContent={'space-around'}>
                            <Stack>
                                <a href="https://play.google.com/store" target="_blank" rel="noopener noreferrer">
                                    <img style={{ width: "100%", height: "100%", cursor: "pointer" }} src={googlePlayPng} alt="Google Play" />
                                </a>
                            </Stack>
                            <Stack>
                                <a href="https://www.apple.com/app-store/" target="_blank" rel="noopener noreferrer">
                                    <img style={{ width: "100%", height: "100%", cursor: "pointer" }} src={appStorePng} alt="App Store" />
                                </a>
                            </Stack>
                        </Stack>
                    </Stack>

                    <Stack mt={0.6} flexDirection={"row"} columnGap={"2rem"}>
                        <motion.a
                            href="https://www.facebook.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 1 }}
                        >
                            <motion.img style={{ cursor: "pointer" }} src={facebookPng} alt="Facebook" />
                        </motion.a>

                        <motion.a
                            href="https://www.twitter.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 1 }}
                        >
                            <motion.img style={{ cursor: "pointer" }} src={twitterPng} alt="Twitter" />
                        </motion.a>

                        <motion.a
                            href="https://www.instagram.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 1 }}
                        >
                            <motion.img style={{ cursor: "pointer" }} src={instagramPng} alt="Instagram" />
                        </motion.a>

                        <motion.a
                            href="https://www.linkedin.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 1 }}
                        >
                            <motion.img style={{ cursor: "pointer" }} src={linkedinPng} alt="LinkedIn" />
                        </motion.a>
                    </Stack>
                </Stack>

            </Stack>

            {/* lower */}
            <Stack alignSelf={"center"}>
                <Typography color={'#E0E0E0'}>&copy; Precripto {new Date().getFullYear()}. All right reserved</Typography>
            </Stack>

        </Stack>
    )
}
