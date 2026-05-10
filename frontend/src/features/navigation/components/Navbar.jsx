import React from "react";

import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar, Toolbar, IconButton, Typography, Menu, Avatar, Tooltip, MenuItem,
  Badge, Stack, useMediaQuery, useTheme, Drawer, List, ListItem, ListItemText, Collapse,
  FormControl, InputLabel, Select, MenuItem as MuiMenuItem, Button, Box, InputBase, alpha
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import { ChatBotTrigger } from '../../chatbot/ChatBotTrigger';




import {
  Dashboard as DashboardIcon,
  Add as AddIcon,
  ShoppingCartOutlined as ShoppingCartOutlinedIcon,
  ExitToApp as ExitToAppIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Tune as TuneIcon,
  BrandingWatermark as BrandingWatermarkIcon,
  Category as CategoryIcon,
  MedicalInformation as MedicalInformationIcon,
  ExpandLess, ExpandMore,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon
} from '@mui/icons-material';
import { useColorMode } from '../../../theme/ThemeContext';


import { selectUserInfo } from '../../user/UserSlice';
import { selectCartItems } from '../../cart/CartSlice';
import { selectLoggedInUser } from '../../auth/AuthSlice';
import { selectWishlistItems } from '../../wishlist/WishlistSlice';
import {
  selectProductIsFilterOpen,
  toggleFilters,
  setSelectedBrand,
  setSelectedCategory,
  selectSelectedBrand,
  selectSelectedCategory,
  setSearchTerm,
  selectProductSearchTerm
} from '../../products/ProductSlice';


import { selectBrands } from '../../../features/brands/BrandSlice';
import { selectCategories } from '../../../features/categories/CategoriesSlice';

const Navbar = ({ isProductList = false, children }) => {
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [brandOpen, setBrandOpen] = React.useState(false);
  const [categoryOpen, setCategoryOpen] = React.useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const is480 = useMediaQuery(theme.breakpoints.down(480));
  const location = useLocation();
  const isDashboard = location.pathname === '/admin/dashboard';

  const userInfo = useSelector(selectUserInfo);
  const loggedInUser = useSelector(selectLoggedInUser);
  const cartItems = useSelector(selectCartItems);
  const wishlistItems = useSelector(selectWishlistItems);
  const isProductFilterOpen = useSelector(selectProductIsFilterOpen);

  const brands = useSelector(selectBrands);
  const categories = useSelector(selectCategories);
  const selectedBrand = useSelector(selectSelectedBrand);
  const selectedCategory = useSelector(selectSelectedCategory);
  const searchTerm = useSelector(selectProductSearchTerm);
  const { mode, toggleColorMode } = useColorMode();


  const adminSettings = [
    { name: 'Dashboard', to: '/admin/dashboard', icon: <DashboardIcon /> },
    { name: 'Seller Requests', to: '/admin/seller-requests', icon: <PeopleAltIcon /> },
    { name: 'Brand/Category management', to: '/admin/manage-catalog', icon: <CategoryIcon /> },
    { name: 'Manage Users', to: '/admin/users', icon: <PeopleAltIcon /> },
    { name: 'Logout', to: '/logout', icon: <ExitToAppIcon /> }
  ];

  const sellerSettings = [
    { name: 'Dashboard', to: '/', icon: <DashboardIcon /> },
    { name: 'Manage Products', to: '/admin/manage-products', icon: <TuneIcon /> },
    { name: 'Add new Medicine', to: '/admin/add-product', icon: <AddIcon /> },
    { name: 'Orders', to: '/admin/orders', icon: <ShoppingCartOutlinedIcon /> },
    { name: 'Logout', to: '/logout', icon: <ExitToAppIcon /> }
  ];

  const clientSettings = [
    { name: 'Home', to: '/' },
    { name: 'Profile', to: '/profile' },
    { name: 'My orders', to: '/orders' },
    { name: 'Wishlist', to: '/wishlist' },
    { name: 'About', to: '/about' },
    { name: 'Contact', to: '/contact' },
  ];

  const commonSettings = [{ name: 'Logout', to: '/logout' }];
  
  let settings = clientSettings;
  if (userInfo?.role === 'ADMIN') {
    settings = [...adminSettings];
  } else if (userInfo?.role === 'SELLER') {
    settings = [...sellerSettings];
  } else {
    settings = [...clientSettings, ...commonSettings];
  }

  const handleOpenUserMenu = (event) => setAnchorElUser(event.currentTarget);
  const handleCloseUserMenu = () => setAnchorElUser(null);
  const toggleDrawer = () => setDrawerOpen(!drawerOpen);
  const handleToggleFilters = () => dispatch(toggleFilters());
  const handleBrandToggle = () => setBrandOpen(!brandOpen);
  const handleCategoryToggle = () => setCategoryOpen(!categoryOpen);

  const handleNavigate = (to) => {
    if (to === '/logout') {
      const confirmed = window.confirm("Are you sure you want to logout?");
      if (confirmed) navigate('/logout');
      return;
    }
    navigate(to);
  };

  const handleSearch = (e) => {
    dispatch(setSearchTerm(e.target.value));
    if (!loggedInUser?.isAdmin && userInfo?.role !== 'SELLER' && location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <>
      {(loggedInUser?.isAdmin || userInfo?.role === 'SELLER') && (
        <Drawer
          sx={{
            width: 240,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              backgroundColor: mode === 'light' ? '#FDFDFD' : '#1E293B',
              color: mode === 'light' ? '#1A1A1A' : '#F8F9FA',
              borderRight: mode === 'light' ? '1px solid #F1F1F1' : '1px solid rgba(255,255,255,0.08)',
              boxShadow: mode === 'light' ? '10px 0 30px rgba(0,0,0,0.02)' : 'none',
            },
          }}
          variant="persistent"
          anchor="left"
          open={drawerOpen}

        >
          <Stack sx={{ p: 3, alignItems: 'center', background: 'linear-gradient(135deg, #2EB29B 0%, #00826C 100%)', color: 'white', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '0.05rem', textTransform: 'uppercase' }}>
              {userInfo?.role === 'ADMIN' ? 'Admin Portal' : 'Seller Portal'}
            </Typography>
          </Stack>

          <Stack sx={{ p: 3, alignItems: 'center', mb: 2 }}>
            <Avatar 
                alt={userInfo?.name} 
                src={userInfo?.profilePic ? `http://localhost:8000${userInfo.profilePic}` : ''} 
                sx={{ width: 80, height: 80, mb: 1.5, border: '3px solid #2EB29B', fontWeight: 800, fontSize: '2rem', bgcolor: '#2EB29B' }} 
            >
                {!userInfo?.profilePic && userInfo?.name?.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h6" fontWeight={700}>{userInfo?.name}</Typography>
            <Typography variant="body2">{userInfo?.role === 'ADMIN' ? 'Pharmacy Administrator' : 'Medicine Provider'}</Typography>
          </Stack>

          <List sx={{ px: 2 }}>
            {settings.map((setting) => (
              <ListItem
                key={setting.name}
                button
                selected={location.pathname === setting.to}
                onClick={() => {
                  handleNavigate(setting.to);
                  setDrawerOpen(false); // Close drawer on navigation
                }}
                sx={{
                  mb: 1,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(46, 178, 155, 0.1)',
                    color: '#2EB29B',
                    '&:hover': { backgroundColor: 'rgba(46, 178, 155, 0.15)' },
                    '& .MuiIconButton-root': { color: '#2EB29B' }
                  },
                  '&:hover': { backgroundColor: '#F8F9FA', transform: 'translateX(4px)' },
                }}
              >
                <IconButton sx={{ color: 'text.secondary', mr: 1, transition: 'color 0.3s' }}>{setting.icon}</IconButton>
                <ListItemText primary={setting.name} primaryTypographyProps={{ fontWeight: location.pathname === setting.to ? 700 : 500 }} />
              </ListItem>
            ))}
          </List>
        </Drawer>
      )}

      <AppBar position="sticky" sx={{ 
        backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(15, 23, 42, 0.8)', 
        backdropFilter: 'blur(20px)', 
        boxShadow: mode === 'light' ? '0 10px 40px rgba(0, 0, 0, 0.04)' : 'none', 
        borderBottom: '1px solid',
        borderColor: mode === 'light' ? 'rgba(241, 245, 249, 0.5)' : 'rgba(255, 255, 255, 0.08)',
        color: 'text.primary' 
      }}>
        <Toolbar sx={{ px: {xs: 2, md: 4}, height: '5rem', justifyContent: 'space-between' }}>
          <Stack direction="row" alignItems="center" spacing={1}>
              {(loggedInUser?.isAdmin || userInfo?.role === 'SELLER') && (
                <IconButton onClick={toggleDrawer} sx={{ 
                    backgroundColor: mode === 'light' ? '#F8F9FA' : 'rgba(255,255,255,0.05)', 
                    color: 'inherit',
                    borderRadius: '12px',
                    mr: 2
                }}>
                  <Typography variant="h6" sx={{ fontSize: '1.2rem' }}>{drawerOpen ? '✕' : '☰'}</Typography>
                </IconButton>
              )}


              <Typography
                variant="h5"
                noWrap
                component="a"
                href="/"
                sx={{
                  display: 'flex',
                  fontWeight: 800,
                  letterSpacing: '-0.02rem',
                  color: '#2EB29B',
                  textDecoration: 'none',
                  alignItems: 'center',
                  gap: 1
                }}
              >
                <span style={{ backgroundColor: '#2EB29B', color: 'white', padding: '4px 10px', borderRadius: '8px' }}>P+</span>
                Precripto
              </Typography>
          </Stack>

          <Box
            sx={{
              position: 'relative',
              borderRadius: '12px',
              backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.05)',
              '&:hover': { backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)' },
              mx: { xs: 1, sm: 3 },
              flexGrow: 0.5,
              display: 'block'
            }}
          >
            <Box sx={{ padding: '0 12px', height: '100%', position: 'absolute', pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <SearchIcon sx={{ color: 'text.secondary' }} fontSize="small" />
            </Box>
            <InputBase
              placeholder="Search..."
              value={searchTerm}
              onChange={handleSearch}
              sx={{
                color: 'text.primary',
                width: '100%',
                '& .MuiInputBase-input': {
                  padding: '8px 8px 8px 0',
                  paddingLeft: `calc(1em + 20px)`,
                  width: '100%',
                },
              }}
            />
          </Box>

          <Stack flexDirection="row" alignItems="center" columnGap={3}>
            {!loggedInUser ? (
              <Stack direction="row" spacing={2}>
                <Button component={Link} to="/login" variant="outlined" sx={{ color: '#2EB29B', borderColor: '#2EB29B', '&:hover': { borderColor: '#00826C', backgroundColor: 'rgba(46, 178, 155, 0.04)' } }}>
                  Login
                </Button>
                <Button component={Link} to="/signup" variant="contained" sx={{ backgroundColor: '#2EB29B', '&:hover': { backgroundColor: '#00826C' } }}>
                  Signup
                </Button>
              </Stack>
            ) : !loggedInUser?.isAdmin && (
              <>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ display: { xs: 'none', sm: 'flex' } }}>
                    <Typography variant="body1" fontWeight={600} sx={{ color: 'text.secondary' }}>
                       {userInfo?.name}
                    </Typography>
                    <Tooltip title="View Profile">
                        <IconButton onClick={handleOpenUserMenu} sx={{ p: 0.5, border: '2px solid #2EB29B', borderRadius: '50%' }}>
                            <Avatar 
                                alt={userInfo?.name} 
                                src={userInfo?.profilePic ? `http://localhost:8000${userInfo.profilePic}` : ''} 
                                sx={{ width: 36, height: 36, bgcolor: '#2EB29B', fontWeight: 700, fontSize: '1rem' }}
                            >
                                {!userInfo?.profilePic && userInfo?.name?.charAt(0).toUpperCase()}
                            </Avatar>
                        </IconButton>
                    </Tooltip>
                </Stack>

                <Menu
                  sx={{ mt: '45px', '& .MuiPaper-root': { backgroundColor: mode === 'light' ? '#FFF' : '#1E293B', borderRadius: 3, boxShadow: '0 10px 40px rgba(0,0,0,0.1)', border: mode === 'light' ? '1px solid #F1F1F1' : '1px solid rgba(255,255,255,0.1)' } }}
                  anchorEl={anchorElUser}
                  open={Boolean(anchorElUser)}
                  onClose={handleCloseUserMenu}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                  {settings.map((setting) => (
                    <MenuItem 
                      key={setting.name} 
                      onClick={() => {
                        handleCloseUserMenu();
                        handleNavigate(setting.to);
                      }} 
                      sx={{ py: 1.5, px: 3, minWidth: 180 }}
                    >
                      <Typography color="text.primary" sx={{ textDecoration: 'none', fontWeight: 500, width: '100%' }}>
                        {setting.name}
                      </Typography>
                    </MenuItem>
                  ))}
                </Menu>
              </>
            )}

            <Stack direction="row" spacing={1}>
              {(!loggedInUser?.isAdmin && userInfo?.role !== 'SELLER') && (
                <Badge badgeContent={cartItems?.length} color="primary" overlap="circular">
                  <IconButton onClick={() => navigate('/cart')} sx={{ backgroundColor: mode === 'light' ? '#F8F9FA' : 'rgba(255,255,255,0.05)', borderRadius: '12px', color: 'text.primary' }}>
                    <ShoppingCartOutlinedIcon fontSize="small" />
                  </IconButton>
                </Badge>
              )}

              {(!loggedInUser?.isAdmin && userInfo?.role !== 'SELLER') && (
                <Badge badgeContent={wishlistItems?.length} color="primary" overlap="circular">
                  <IconButton component={Link} to="/wishlist" sx={{ backgroundColor: mode === 'light' ? '#F8F9FA' : 'rgba(255,255,255,0.05)', borderRadius: '12px', color: 'text.primary' }}>
                    <FavoriteBorderIcon fontSize="small" />
                  </IconButton>
                </Badge>
              )}

              {isProductList && !loggedInUser?.isAdmin && (
                <IconButton onClick={handleToggleFilters} sx={{ 
                    backgroundColor: isProductFilterOpen ? '#2EB29B' : (mode === 'light' ? '#F8F9FA' : 'rgba(255,255,255,0.05)'), 
                    color: isProductFilterOpen ? 'white' : 'text.primary',
                    borderRadius: '12px',
                    '&:hover': { backgroundColor: isProductFilterOpen ? '#00826C' : (mode === 'light' ? '#F1F1F1' : 'rgba(255,255,255,0.1)') }
                }}>
                  <TuneIcon fontSize="small" />
                </IconButton>
              )}

              <IconButton onClick={toggleColorMode} sx={{ 
                  backgroundColor: mode === 'light' ? '#F8F9FA' : 'rgba(255,255,255,0.05)', 
                  color: mode === 'light' ? '#F39C12' : '#F1C40F',
                  borderRadius: '12px' 
              }}>
                {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
              </IconButton>
            </Stack>

          </Stack>
        </Toolbar>
      </AppBar>

      <Box
        style={{
          marginLeft: ((loggedInUser?.isAdmin || userInfo?.role === 'SELLER') && drawerOpen && !is480) ? '280px' : '0',
          padding: '1rem',
          transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
      {children}
      </Box>
      {(!loggedInUser?.isAdmin && loggedInUser?.role !== 'SELLER') && <ChatBotTrigger />}
    </>
  );
};

export default Navbar;
