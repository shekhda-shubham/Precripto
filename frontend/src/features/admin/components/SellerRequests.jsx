import React, { useEffect, useState } from 'react';
import { Box, Typography, Stack, CircularProgress, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Modal, IconButton } from '@mui/material';
import { Close as CloseIcon, Visibility as VisibilityIcon } from '@mui/icons-material';
import { fetchSellerRequests, approveSeller, rejectSeller } from '../AdminApi';
import { toast } from 'react-toastify';

export const SellerRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocs, setSelectedDocs] = useState(null);

  const getRequests = async () => {
    try {
      setLoading(true);
      const data = await fetchSellerRequests();
      setRequests(data);
    } catch (error) {
      toast.error("Failed to fetch seller requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getRequests();
  }, []);

  const handleApprove = async (id) => {
    try {
      await approveSeller(id);
      toast.success("Seller approved successfully");
      getRequests();
    } catch (error) {
      toast.error("Failed to approve seller");
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectSeller(id);
      toast.success("Seller rejected");
      getRequests();
    } catch (error) {
      toast.error("Failed to reject seller");
    }
  };

  return (
    <Box sx={{ p: 5 }}>
      <Typography variant="h4" mb={3}>Seller Applications</Typography>
      {loading ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Manufacturer/Brand</TableCell>
                <TableCell>Documents</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {requests.map(user => (
                <TableRow key={user._id}>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell fontWeight={700} sx={{color:'#2EB29B'}}>{user.manufacturerName}</TableCell>
                  <TableCell>
                    <Button 
                      startIcon={<VisibilityIcon />}
                      onClick={() => setSelectedDocs(user.sellerDocuments)}
                    >
                      View Docs ({user.sellerDocuments.length})
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1}>
                      <Button variant="contained" color="success" onClick={() => handleApprove(user._id)}>Approve</Button>
                      <Button variant="outlined" color="error" onClick={() => handleReject(user._id)}>Reject</Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {requests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center">No pending requests</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Modal open={!!selectedDocs} onClose={() => setSelectedDocs(null)}>
        <Box sx={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '80%', bgcolor: 'background.paper', boxShadow: 24, p: 4, borderRadius: 2,
          maxHeight: '90vh', overflowY: 'auto'
        }}>
           <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Application Documents</Typography>
              <IconButton onClick={() => setSelectedDocs(null)}><CloseIcon /></IconButton>
           </Stack>
           <Stack spacing={2}>
              {selectedDocs?.map((doc, index) => (
                <img key={index} src={`http://localhost:8000${doc}`} alt={`doc-${index}`} style={{ width: '100%', marginBottom: '10px' }} />
              ))}
           </Stack>
        </Box>
      </Modal>
    </Box>
  );
}
