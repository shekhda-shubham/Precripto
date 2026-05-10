import {
  FormHelperText,
  Stack,
  TextField,
  Typography,
  useTheme,
  useMediaQuery,
  IconButton,
  Box,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import Lottie from "lottie-react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { doctorAnimation } from "../../../assets";
import { useDispatch, useSelector } from "react-redux";
import { LoadingButton } from "@mui/lab";
import {
  selectLoggedInUser,
  signupAsync,
  selectSignupStatus,
  selectSignupError,
  clearSignupError,
  resetSignupStatus,
} from "../AuthSlice";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { Visibility, VisibilityOff } from "@mui/icons-material"; // Import icons for visibility toggle

export const Signup = () => {
  const dispatch = useDispatch();
  const status = useSelector(selectSignupStatus);
  const error = useSelector(selectSignupError);
  const loggedInUser = useSelector(selectLoggedInUser);
  const {
    register,
    handleSubmit,
    reset,
    watch, // Destructure watch here
    formState: { errors },
  } = useForm();
  const navigate = useNavigate();
  const theme = useTheme();
  const is900 = useMediaQuery(theme.breakpoints.down("md"));
  const is480 = useMediaQuery(theme.breakpoints.down("sm"));

  // State to toggle show password
  const [showPassword, setShowPassword] = useState(false);

  // User redirection
  useEffect(() => {
    if (loggedInUser && !loggedInUser?.isVerified) {
      navigate("/verify-otp");
    } else if (loggedInUser) {
      navigate("/");
    }
  }, [loggedInUser, navigate]);

  // Handle signup error and display toast
  useEffect(() => {
    if (error) {
      toast.error(error.message);
    }
  }, [error]);

  // Handle signup success
  useEffect(() => {
    if (status === "fulfilled") {
      toast.success("Welcome! Verify your email to start shopping on Precripto.");
      reset();
    }
    return () => {
      dispatch(clearSignupError());
      dispatch(resetSignupStatus());
    };
  }, [status, dispatch, reset]);

  // Signup handler
  const handleSignup = (data) => {
    const { confirmPassword, ...credentials } = data; // Remove confirmPassword
    dispatch(signupAsync(credentials));
  };

  return (
    <Stack width="100vw" height="100vh" flexDirection="row" sx={{ overflowY: "hidden", backgroundColor: theme.palette.background.default }}>
      {!is900 && (
        <Stack sx={{ backgroundColor: "#2EB29B", flex: 1.2, justifyContent: "center", alignItems: "center", p: 4 }}>
          <Box sx={{ maxWidth: '600px', width: '100%', display: 'flex', justifyContent: 'center' }}>
            <Lottie animationData={doctorAnimation} style={{ maxHeight: '50vh' }} />
          </Box>
          <Typography variant="h4" color="white" fontWeight={800} sx={{ mt: 3, textAlign: 'center' }}>
            Health at Your Fingertips
          </Typography>
          <Typography variant="h6" color="white" sx={{ mt: 2, opacity: 0.8, textAlign: 'center', maxWidth: '400px' }}>
            Join Precripto today and access a world of premium medicines and healthcare products.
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
              onSubmit={handleSubmit(handleSignup)}
            >
              <TextField
                fullWidth
                {...register("name", { required: "Name is required" })}
                label="Full Name"
                variant="outlined"
              />
              {errors.name && <FormHelperText error sx={{ mt: 0 }}>{errors.name.message}</FormHelperText>}

              <TextField
                fullWidth
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/i,
                    message: "Enter a valid email",
                  },
                })}
                label="Email Address"
              />
              {errors.email && <FormHelperText error sx={{ mt: 0 }}>{errors.email.message}</FormHelperText>}

              <TextField
                type={showPassword ? "text" : "password"}
                fullWidth
                {...register("password", {
                  required: "Password is required",
                  pattern: {
                    value: /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
                    message: "8+ characters with uppercase, lowercase, and a number",
                  },
                })}
                label="Password"
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  ),
                }}
              />
              {errors.password && <FormHelperText error sx={{ mt: 0 }}>{errors.password.message}</FormHelperText>}

              <TextField
                type={showPassword ? "text" : "password"}
                fullWidth
                {...register("confirmPassword", {
                  required: "Confirm password is required",
                  validate: (value) => value === watch("password") || "Passwords don't match",
                })}
                label="Confirm Password"
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  ),
                }}
              />
              {errors.confirmPassword && <FormHelperText error sx={{ mt: 0 }}>{errors.confirmPassword.message}</FormHelperText>}

              <LoadingButton
                sx={{ 
                    height: "3.2rem", 
                    borderRadius: "12px", 
                    fontSize: '1rem', 
                    fontWeight: 700,
                    mt: 2
                }}
                fullWidth
                loading={status === "pending"}
                type="submit"
                variant="contained"
              >
                Create Account
              </LoadingButton>

              <Stack
                direction="row"
                justifyContent="center"
                alignItems="center"
                spacing={1}
                sx={{ mt: 2 }}
              >
                <Typography variant="body2" color="text.secondary">
                    Already have an account?
                </Typography>
                <Typography
                    variant="body2"
                    component={Link}
                    to="/login"
                    sx={{ 
                        textDecoration: "none", 
                        color: "#2EB29B", 
                        fontWeight: 700,
                        '&:hover': { textDecoration: 'underline' }
                    }}
                >
                    Login
                </Typography>
              </Stack>
            </Stack>
        </Box>
      </Stack>
    </Stack>

  );
};