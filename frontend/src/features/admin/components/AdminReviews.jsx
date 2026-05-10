import React, { useEffect, useState } from 'react';
import { Box, Typography, Stack, CircularProgress, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Rating } from '@mui/material';
import axios from 'axios';

export const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await axios.get('http://localhost:8000/reviews/all');
        setReviews(response.data);
      } catch (error) {
        console.error("Failed to fetch reviews", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  return (
    <Box sx={{ p: 5 }}>
        <Typography variant="h4" mb={3}>All Reviews Data</Typography>
        {loading ? <CircularProgress /> : (
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>User</TableCell>
                            <TableCell>Product</TableCell>
                            <TableCell>Rating</TableCell>
                            <TableCell>Comment</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {reviews.map(review => (
                            <TableRow key={review._id}>
                                <TableCell>{review._id}</TableCell>
                                <TableCell>{review.user?.name || 'Unknown'}</TableCell>
                                <TableCell>{review.product?.title || 'Unknown'}</TableCell>
                                <TableCell><Rating value={review.rating} readOnly size="small" /></TableCell>
                                <TableCell>{review.comment}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        )}
    </Box>
  );
}
