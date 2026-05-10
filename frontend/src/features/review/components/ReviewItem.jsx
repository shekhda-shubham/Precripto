import { Avatar, Button, IconButton, Menu, MenuItem, Paper, Rating, Stack, TextField, Typography, useMediaQuery, useTheme, Box } from '@mui/material'
import React, { useState } from 'react'
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useDispatch, useSelector } from 'react-redux';
import { selectLoggedInUser } from '../../auth/AuthSlice';
import { deleteReviewByIdAsync, updateReviewByIdAsync } from '../ReviewSlice'
import { useForm } from "react-hook-form"
import { LoadingButton } from '@mui/lab'
import { motion } from 'framer-motion'

export const ReviewItem = ({ id, username, userid, comment, rating, createdAt }) => {
  const dispatch = useDispatch()
  const loggedInUser = useSelector(selectLoggedInUser)
  const { register, handleSubmit } = useForm()
  const [edit, setEdit] = useState(false)
  const [editRating, setEditRating] = useState(rating)
  const theme = useTheme()
  const is480 = useMediaQuery(theme.breakpoints.down(480))

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  
  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const deleteReview = () => {
    dispatch(deleteReviewByIdAsync(id))
    handleClose()
  }

  const handleUpdateReview = (data) => {
    const update = { ...data, _id: id, rating: editRating }
    dispatch(updateReviewByIdAsync(update))
    setEdit(false)
  }

  const isOwnReview = userid === loggedInUser?._id

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          borderRadius: '16px', 
          border: '1px solid #F1F1F1',
          backgroundColor: '#FFFFFF',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
            borderColor: theme.palette.primary.light
          }
        }}
      >
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar 
                sx={{ 
                  bgcolor: theme.palette.primary.main, 
                  width: 44, 
                  height: 44,
                  fontSize: '1rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 12px rgba(46, 178, 155, 0.2)'
                }}
              >
                {username?.charAt(0).toUpperCase()}
              </Avatar>
              <Stack>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1A202C', lineHeight: 1.2 }}>
                  {username}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Rating 
                        size="small" 
                        readOnly={!edit} 
                        onChange={(e, val) => setEditRating(val)} 
                        value={edit ? editRating : rating}
                        sx={{ color: '#FFB400' }}
                    />
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                        • {new Date(createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </Typography>
                </Stack>
              </Stack>
            </Stack>

            {isOwnReview && (
              <Box>
                <IconButton size="small" onClick={handleClick} sx={{ color: 'text.secondary' }}>
                  <MoreVertIcon fontSize="small" />
                </IconButton>
                <Menu 
                    anchorEl={anchorEl} 
                    open={open} 
                    onClose={handleClose}
                    PaperProps={{
                        sx: { borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', minWidth: '120px' }
                    }}
                >
                  <MenuItem onClick={() => { setEdit(true); handleClose() }} sx={{ fontSize: '0.9rem', fontWeight: 500 }}>Edit</MenuItem>
                  <MenuItem onClick={deleteReview} sx={{ fontSize: '0.9rem', fontWeight: 500, color: 'error.main' }}>Delete</MenuItem>
                </Menu>
              </Box>
            )}
          </Stack>

          <Box>
            {edit ? (
              <Stack component="form" noValidate onSubmit={handleSubmit(handleUpdateReview)} spacing={2}>
                <TextField 
                    multiline 
                    rows={3} 
                    fullWidth
                    variant="outlined"
                    {...register("comment", { required: true, value: comment })}
                    sx={{ 
                        '& .MuiOutlinedInput-root': { borderRadius: '12px' }
                    }}
                />
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <LoadingButton size="small" type="submit" variant="contained" sx={{ borderRadius: '8px', textTransform: 'none', px: 3 }}>Update</LoadingButton>
                  <Button size="small" variant="text" onClick={() => setEdit(false)} color="inherit" sx={{ borderRadius: '8px', textTransform: 'none' }}>Cancel</Button>
                </Stack>
              </Stack>
            ) : (
              <Typography 
                variant="body1" 
                sx={{ 
                    color: '#4A5568', 
                    lineHeight: 1.6,
                    whiteSpace: 'pre-line',
                    fontSize: '0.95rem'
                }}
              >
                {comment}
              </Typography>
            )}
          </Box>
        </Stack>
      </Paper>
    </motion.div>
  )
}
