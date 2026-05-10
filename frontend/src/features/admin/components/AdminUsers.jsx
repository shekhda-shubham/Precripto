import React, { useState, useEffect } from 'react';
import { 
    Box, Typography, Stack, CircularProgress, Paper, Table, TableBody, 
    TableCell, TableContainer, TableHead, TableRow, Link, FormControl, 
    InputLabel, Select, MenuItem 
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';

export const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const url = role ? `http://localhost:8000/users?role=${role}` : 'http://localhost:8000/users';
        const response = await axios.get(url, { withCredentials: true });
        setUsers(response.data);
      } catch (error) {
        console.error("Failed to fetch users", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [role]);

  return (
    <Box sx={{ p: { xs: 2, md: 5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
            <Typography variant="h4" fontWeight={900}>Pharmacy Platform Users</Typography>
            <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Filter by Role</InputLabel>
                <Select
                    value={role}
                    label="Filter by Role"
                    onChange={(e) => setRole(e.target.value)}
                    sx={{ borderRadius: 3 }}
                >
                    <MenuItem value="">All Members</MenuItem>
                    <MenuItem value="USER">Patients (Users)</MenuItem>
                    <MenuItem value="SELLER">Pharmacists (Sellers)</MenuItem>
                    <MenuItem value="ADMIN">Administrators</MenuItem>
                </Select>
            </FormControl>
        </Stack>

        {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                <CircularProgress sx={{ color: '#2EB29B' }} />
            </Box>
        ) : (
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'rgba(46, 178, 155, 0.05)' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 800 }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 800 }}>Name</TableCell>
                            <TableCell sx={{ fontWeight: 800 }}>Email Address</TableCell>
                            <TableCell sx={{ fontWeight: 800 }}>Designated Role</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map(user => (
                            <TableRow key={user._id} hover>
                                <TableCell>
                                    <Typography sx={{ fontWeight: 600, color: 'text.secondary' }}>
                                        #{user._id.slice(-6).toUpperCase()}
                                    </Typography>
                                </TableCell>
                                <TableCell fontWeight={600}>{user.name}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>
                                    <Typography 
                                        variant="caption" 
                                        sx={{ 
                                            px: 1, py: 0.5, borderRadius: 1, fontWeight: 700,
                                            bgcolor: user.role === 'ADMIN' ? '#e1f5fe' : user.role === 'SELLER' ? '#e8f5e9' : '#f5f5f5',
                                            color: user.role === 'ADMIN' ? '#0288d1' : user.role === 'SELLER' ? '#2e7d32' : '#757575'
                                        }}
                                    >
                                        {user.role}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        )}
    </Box>
  );
}
