import { Box, FormHelperText, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import React, { useEffect } from 'react'
import Lottie from 'lottie-react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from "react-hook-form"
import { doctorAnimation } from '../../../assets'
import { useDispatch, useSelector } from 'react-redux'
import { LoadingButton } from '@mui/lab';
import { selectLoggedInUser, loginAsync, selectLoginStatus, selectLoginError, clearLoginError, resetLoginStatus } from '../AuthSlice'
import { toast } from 'react-toastify'
import { MotionConfig, motion } from 'framer-motion'
import { Visibility, VisibilityOff } from '@mui/icons-material';
import IconButton from '@mui/material/IconButton';



export const Login = () => {
  const dispatch = useDispatch()
  const status = useSelector(selectLoginStatus)
  const error = useSelector(selectLoginError)
  const loggedInUser = useSelector(selectLoggedInUser)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = React.useState(false);
  const theme = useTheme()
  const is900 = useMediaQuery(theme.breakpoints.down(900))
  const is480 = useMediaQuery(theme.breakpoints.down(480))

  // handles user redirection
  useEffect(() => {
    if (loggedInUser && loggedInUser?.isVerified) {
      // Check if there was a previous path to redirect back to
      const searchParams = new URLSearchParams(window.location.search);
      const redirectTo = searchParams.get('redirectTo') || "/";
      navigate(redirectTo);
    }
    else if (loggedInUser && !loggedInUser?.isVerified) {
      navigate("/verify-otp")
    }
  }, [loggedInUser])

  // handles login error and toast them
  useEffect(() => {
    if (error) {
      toast.error(error.message)
    }
  }, [error])

  // handles login status and dispatches reset actions to relevant states in cleanup
  useEffect(() => {
    if (status === 'fullfilled' && loggedInUser?.isVerified === true) {
      toast.success(`Login successful`)
      reset()
    }
    return () => {
      dispatch(clearLoginError())
      dispatch(resetLoginStatus())
    }
  }, [status])

  const handleLogin = (data) => {
    const cred = { ...data }
    delete cred.confirmPassword
    dispatch(loginAsync(cred))
  }

  return (
    <Stack width="100vw" height="100vh" flexDirection="row" sx={{ overflowY: "hidden", backgroundColor: theme.palette.background.default }}>

      {!is900 && (
        <Stack sx={{ backgroundColor: "#2EB29B", flex: 1.2, justifyContent: "center", alignItems: "center", p: 4 }}>
          <Box sx={{ maxWidth: '600px', width: '100%', display: 'flex', justifyContent: 'center' }}>
            <Lottie animationData={doctorAnimation} style={{ maxHeight: '50vh' }} />
          </Box>
          <Typography variant="h4" color="white" fontWeight={800} sx={{ mt: 3, textAlign: 'center' }}>
            Welcome Back to Precripto
          </Typography>
          <Typography variant="h6" color="white" sx={{ mt: 2, opacity: 0.8, textAlign: 'center', maxWidth: '400px' }}>
            Your health, our priority. Login to access your prescriptions and healthcare essentials.
          </Typography>
        </Stack>
      )}

      <Stack flex={1} justifyContent="center" alignItems="center" sx={{ p: 3 }}>
        <Box sx={{ width: '100%', maxWidth: '400px' }}>
            <Stack alignItems="center" spacing={1} mb={5}>
                <Typography variant="h4" sx={{ color: '#2EB29B', fontWeight: 800, letterSpacing: '-0.02rem', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                 <span style={{ backgroundColor: '#2EB29B', color: 'white', padding: '4px 12px', borderRadius: '10px' }}>P+</span>
                  Precripto
                </Typography>
                <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                   Your Trusted Pharmacy
                </Typography>
            </Stack>

            <Stack
              spacing={2.5}
              component="form"
              noValidate
              onSubmit={handleSubmit(handleLogin)}
            >
              <TextField 
                fullWidth 
                {...register("email", { 
                    required: "Email is required", 
                    pattern: { 
                        value: /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/g, 
                        message: "Enter a valid email" 
                    } 
                })} 
                label='Email Address'
              />
              {errors.email && <FormHelperText error sx={{ mt: 0 }}>{errors.email.message}</FormHelperText>}

              <Box>
                <TextField
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  label='Password'
                  {...register("password", { required: "Password is required" })}
                  InputProps={{
                    endAdornment: (
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    )
                  }}
                />
                {errors.password && (
                  <FormHelperText error sx={{ mt: 0.5 }}>
                    {errors.password.message}
                  </FormHelperText>
                )}
                <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1 }}>
                    <Typography 
                        component={Link} 
                        to="/forgot-password" 
                        variant="body2" 
                        sx={{ color: '#2EB29B', textDecoration: 'none', fontWeight: 600 }}
                    >
                        Forgot password?
                    </Typography>
                </Stack>
              </Box>

              <LoadingButton 
                fullWidth 
                sx={{ 
                    height: '3.2rem', 
                    borderRadius: '12px', 
                    fontSize: '1rem', 
                    fontWeight: 700,
                    mt: 1 
                }} 
                loading={status === 'pending'} 
                type='submit' 
                variant='contained'
              >
                Login
              </LoadingButton>

              <Stack
                direction="row"
                justifyContent="center"
                alignItems="center"
                spacing={1}
                sx={{ mt: 2 }}
              >
                <Typography variant="body2" color="text.secondary">
                    Don't have an account?
                </Typography>
                <Typography
                    variant="body2"
                    component={Link}
                    to="/signup"
                    sx={{ 
                        textDecoration: "none", 
                        color: "#2EB29B", 
                        fontWeight: 700,
                        '&:hover': { textDecoration: 'underline' }
                    }}
                >
                    Register Now
                </Typography>
              </Stack>
            </Stack>
        </Box>
      </Stack>
    </Stack>

  )
}
