import React, { useEffect, useState } from 'react';
import {
  Button, FormControl, Grid, IconButton, InputLabel, MenuItem,
  Pagination, Select, Stack, Typography, useMediaQuery, useTheme,
  FormGroup, FormControlLabel, Checkbox, Accordion, AccordionSummary, AccordionDetails,
  Card, CardContent, Box, CircularProgress
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { selectBrands, fetchAllBrandsAsync } from '../../brands/BrandSlice';
import { selectCategories, fetchAllCategoriesAsync } from '../../categories/CategoriesSlice';
import { ProductCard } from '../../products/components/ProductCard';
import {
  deleteProductByIdAsync, fetchProductsAsync, selectProducts,
  selectProductIsFilterOpen, selectProductTotalResults,
  toggleFilters, undeleteProductByIdAsync, selectProductSearchTerm
} from '../../products/ProductSlice';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import { People, ShoppingCart, RateReview, Inventory2 } from '@mui/icons-material';
import './Dashboard.css';
import axios from 'axios';
import { toast } from 'react-toastify';

const sortOptions = [
  { name: "Price: low to high", value: "price_asc" },
  { name: "Price: high to low", value: "price_desc" },
];

// Updated Summary Component (charts removed)
const DashboardSummary = ({ summaryData, role }) => {
  const theme = useTheme();
  if (!summaryData) {
    return (
      <Stack alignItems="center" py={5}>
        <CircularProgress />
        <Typography mt={2}>Loading summary...</Typography>
      </Stack>
    );
  }

  const allCategories = [
    { label: 'Users', count: summaryData.users, icon: <People color="primary" />, bg: '#e3f2fd', linkPath: '/admin/users', permission: 'ADMIN' },
    { label: 'Reviews', count: summaryData.reviews, icon: <RateReview color="secondary" />, bg: '#fce4ec', linkPath: '/admin/reviews', permission: 'ADMIN' },
    { label: 'Orders', count: summaryData.orders, icon: <ShoppingCart color="success" />, bg: '#e8f5e9', linkPath: '/admin/orders', permission: 'SELLER' },
    { label: 'Prescriptions', count: summaryData.prescriptions || 0, icon: <RateReview color="error" />, bg: '#fbe9e7', linkPath: '/admin/orders', permission: 'SELLER' },
    { label: 'Medicines', count: summaryData.products, icon: <Inventory2 color="warning" />, bg: '#fff8e1', permission: 'ADMIN' }
  ];

  const summary = allCategories.filter(item => item.permission === 'ANY' || item.permission === role);

  return (
    <Box>
      <Grid container spacing={3} mb={4}>
        {summary.map((item, index) => {
          const cardContent = (
            <Card sx={{ 
                backgroundColor: theme.palette.mode === 'light' ? item.bg : 'rgba(255,255,255,0.05)', 
                '&:hover': item.linkPath ? { transform: 'scale(1.02)', transition: 'transform 0.2s' } : {}, 
                cursor: item.linkPath ? 'pointer' : 'default',
                border: theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.1)' : 'none'
            }}>
              <CardContent>
                  <Box display="flex" alignItems="center" gap={2}>
                  {item.icon}
                  <Box>
                      <Typography variant="h6" color="text.primary">{item.count}</Typography>
                      <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                  </Box>
                  </Box>
              </CardContent>
            </Card>
          );
          
          return (
            <Grid item xs={12} sm={6} md={3} key={index}>
              {item.linkPath ? (
                <Link to={item.linkPath} style={{ textDecoration: 'none' }}>
                  {cardContent}
                </Link>
              ) : cardContent}
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export const AdminDashBoard = ({isManage}) => {
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);
  const [summaryData, setSummaryData] = useState(null);

  const dispatch = useDispatch();
  const brands = useSelector(selectBrands);
  const categories = useSelector(selectCategories);
  const products = useSelector(selectProducts);
  const totalResults = useSelector(selectProductTotalResults);
  const isProductFilterOpen = useSelector(selectProductIsFilterOpen);
  const searchTerm = useSelector(selectProductSearchTerm);
  
  const authLoggedInUser = useSelector(state => state.AuthSlice?.loggedInUser);
  const userSliceInfo = useSelector(state => state.UserSlice?.userInfo);
  const userInfo = userSliceInfo || authLoggedInUser;

  const theme = useTheme();
  const is500 = useMediaQuery(theme.breakpoints.down(500));
  const ITEMS_PER_PAGE = 50;

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const url = userInfo?.role === 'SELLER' 
          ? `http://localhost:8000/mail/service/dashboard-summary?sellerId=${userInfo._id}`
          : 'http://localhost:8000/mail/service/dashboard-summary';
        const response = await axios.get(url);
        setSummaryData(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard summary", error);
      }
    };

    if(userInfo) fetchSummary();
  }, [userInfo]);

  useEffect(() => {
    setPage(1);
  }, [totalResults]);

  useEffect(() => {
    dispatch(fetchAllBrandsAsync());
    dispatch(fetchAllCategoriesAsync());
  }, [dispatch]);

  useEffect(() => {
    const finalFilters = {
      ...filters,
      pagination: { page, limit: ITEMS_PER_PAGE },
    };

    if (userInfo?.role === 'SELLER') {
      finalFilters.sellerId = userInfo._id;
    }

    if (sort) {
      const [sortField, sortOrder] = sort.split('_');
      finalFilters.sort = { sort: sortField, order: sortOrder };
    }

    if (searchTerm) {
      finalFilters.search = searchTerm;
    }

    dispatch(fetchProductsAsync(finalFilters));
  }, [filters, sort, page, userInfo, searchTerm]);

  const handleBrandFilters = (e) => {
    const filterSet = new Set(filters.brand || []);
    e.target.checked ? filterSet.add(e.target.value) : filterSet.delete(e.target.value);
    setFilters({ ...filters, brand: Array.from(filterSet) });
  };

  const handleCategoryFilters = (e) => {
    const filterSet = new Set(filters.category || []);
    e.target.checked ? filterSet.add(e.target.value) : filterSet.delete(e.target.value);
    setFilters({ ...filters, category: Array.from(filterSet) });
  };

  const handleProductDelete = async (id) => {
    try {
      await dispatch(deleteProductByIdAsync(id)).unwrap();
      toast.success("Medicine marked as deleted");
    } catch (error) {
      toast.error(error?.message || "Error deleting medicine");
    }
  };

  const handleProductUnDelete = async (id) => {
    try {
      await dispatch(undeleteProductByIdAsync(id)).unwrap();
      toast.success("Medicine restored");
    } catch (error) {
      toast.error(error?.message || "Error restoring medicine");
    }
  };
  const handleFilterClose = () => dispatch(toggleFilters());

  return (
    <Box sx={{ display: 'flex', flexDirection: 'row' }}>
      {/* Sidebar */}
      <motion.div
        style={{
          position: "fixed", backgroundColor: "white", height: "100vh",
          padding: '1rem', overflowY: "scroll", width: is500 ? "100vw" : "20rem",
          zIndex: 9999, top: 0, left: 0
        }}
        variants={{ show: { left: 0 }, hide: { left: -500 } }}
        initial={'hide'}
        animate={isProductFilterOpen ? "show" : "hide"}
        transition={{ ease: "easeInOut", duration: .7, type: "spring" }}
      >
        <Stack mb={'5rem'}>
          <Typography variant='h4'>New Arrivals</Typography>
          <IconButton onClick={handleFilterClose} style={{ position: "absolute", top: 15, right: 15 }}>
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <ClearIcon fontSize='medium' />
            </motion.div>
          </IconButton>

          <Stack mt={2}>
            <Accordion>
              <AccordionSummary expandIcon={<AddIcon />}>
                <Typography>Brands</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 0 }}>
                <FormGroup onChange={handleBrandFilters}>
                  {brands?.map((brand) => (
                    <motion.div key={brand._id} whileHover={{ x: 5 }} whileTap={{ scale: 0.9 }}>
                      <FormControlLabel control={<Checkbox />} label={brand.name} value={brand._id} />
                    </motion.div>
                  ))}
                </FormGroup>
              </AccordionDetails>
            </Accordion>
          </Stack>

          <Stack mt={2}>
            <Accordion>
              <AccordionSummary expandIcon={<AddIcon />}>
                <Typography>Category</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 0 }}>
                <FormGroup onChange={handleCategoryFilters}>
                  {categories?.map((cat) => (
                    <motion.div key={cat._id} whileHover={{ x: 5 }} whileTap={{ scale: 0.9 }}>
                      <FormControlLabel control={<Checkbox />} label={cat.name} value={cat._id} />
                    </motion.div>
                  ))}
                </FormGroup>
              </AccordionDetails>
            </Accordion>
          </Stack>
        </Stack>
      </motion.div>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: is500 ? 1 : 3,
          ml: isProductFilterOpen && !is500 ? '20rem' : 0,
          transition: 'margin 0.3s ease-in-out',
          width: '100%',
        }}
      >
        <Stack rowGap={5} mt={is500 ? 2 : 5} mb={'3rem'}>
          {/* Summary Cards */}
          {!isManage && <DashboardSummary summaryData={summaryData} role={userInfo?.role} />}

          {/* Catalog Management Section (Now accessible to Admin for cleanup) */}
          {(userInfo?.role === 'ADMIN' || userInfo?.role === 'SELLER') && (
            <>
            <Typography variant="h4" fontWeight={800} color="text.primary">Manage Medicines</Typography>
            {/* Sort Dropdown */}
          <Stack flexDirection={'row'} justifyContent={'flex-end'}>
            <FormControl fullWidth sx={{ maxWidth: '12rem' }}>
              <InputLabel id="sort-dropdown">Sort</InputLabel>
              <Select
                variant='standard'
                labelId="sort-dropdown"
                value={sort || ''}
                onChange={(e) => setSort(e.target.value || null)}
              >
                <MenuItem value="">Reset</MenuItem>
                {sortOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>{option.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          {/* Products */}
          <Grid gap={2} container justifyContent={'center'}>
            {products.map((product) => {
             
              return (
                <Stack key={product._id} position="relative">
                  <ProductCard {...product} brand={product?.brand?.name || 'Brand'} isAdminCard id={product._id} isPrescriptionRequired={product.isPrescriptionRequired} />
                  <Stack px={2} direction="row" justifyContent="flex-end" spacing={is500 ? 1 : 2}>
                    <Button component={Link} to={`/admin/product-update/${product._id}`} variant='contained'>Update</Button>
                    {product.isDeleted ? (
                      <Button onClick={() => handleProductUnDelete(product._id)} color='error' variant='outlined'>Un-delete</Button>
                    ) : (
                      <Button onClick={() => handleProductDelete(product._id)} color='error' variant='outlined'>Delete</Button>
                    )}
                  </Stack>
                </Stack>
              )
            })}
          </Grid>

          {/* Pagination */}
          <Stack alignSelf={is500 ? 'center' : 'flex-end'} rowGap={2} p={is500 ? 1 : 0}>
            <Pagination
              size={is500 ? 'medium' : 'large'}
              page={page}
              onChange={(e, val) => setPage(val)}
              count={Math.ceil(totalResults / ITEMS_PER_PAGE)}
              variant="outlined"
              shape="rounded"
            />
            <Typography textAlign={'center'}>
              Showing {(page - 1) * ITEMS_PER_PAGE + 1} to {Math.min(page * ITEMS_PER_PAGE, totalResults)} of {totalResults} results
            </Typography>
          </Stack>
            </>
          )}
        </Stack>
      </Box>
    </Box>
  );
};

export default AdminDashBoard;
