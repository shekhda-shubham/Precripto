import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Outlet, Navigate, Route, RouterProvider, createBrowserRouter, createRoutesFromElements } from "react-router-dom";
import { Stack } from '@mui/material';

// Feature Slices
import { selectIsAuthChecked, selectLoggedInUser } from './features/auth/AuthSlice';
import { selectUserInfo } from './features/user/UserSlice';

// Auth Components
import { Logout } from './features/auth/components/Logout';
import { Protected } from './features/auth/components/Protected';

// Hooks
import { useAuthCheck } from "./hooks/useAuth/useAuthCheck";
import { useFetchLoggedInUserDetails } from "./hooks/useAuth/useFetchLoggedInUserDetails";

// All Pages
import { 
  AddProductPage, AdminOrdersPage, CartPage, CheckoutPage, ForgotPasswordPage, 
  HomePage, LoginPage, ManageCatalogPage, OrderSuccessPage, OtpVerificationPage, 
  ProductDetailsPage, ProductUpdatePage, ResetPasswordPage, SignupPage, 
  UserOrdersPage, UserProfilePage, WishlistPage, ContactPage, AdminUsersPage, 
  AdminReviewsPage, SellerRequestsPage 
} from './pages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import AboutPage from './pages/AboutPage'; 
import LiveTracker from './features/order/components/LiveTracker';

import { selectCartItems, selectGuestCartItems, syncGuestCartAsync } from './features/cart/CartSlice';
import { selectGuestWishlistItems, syncGuestWishlistAsync } from './features/wishlist/WishlistSlice';
import { useDispatch } from 'react-redux';
import ScrollToTop from './ScrollToTop';

/**
 * Universal Layout Wrapper
 * Ensures Scroll-to-Top and consistent page structure
 */
const Layout = () => {
    return (
        <Stack sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <ScrollToTop />
            <Outlet />
        </Stack>
    );
};

function App() {
  const isAuthChecked = useSelector(selectIsAuthChecked);
  const loggedInUser = useSelector(selectLoggedInUser);
  const userInfo = useSelector(selectUserInfo);
  const guestCartItems = useSelector(selectGuestCartItems);
  const guestWishlistItems = useSelector(selectGuestWishlistItems);
  const dispatch = useDispatch();

  useAuthCheck();
  useFetchLoggedInUserDetails(loggedInUser);

  // GUEST SYNC LOGIC
  useEffect(() => {
    if (loggedInUser && guestCartItems.length > 0) {
        dispatch(syncGuestCartAsync({ userId: loggedInUser._id, guestItems: guestCartItems }));
    }
  }, [loggedInUser, guestCartItems.length, dispatch]);

  useEffect(() => {
    if (loggedInUser && guestWishlistItems.length > 0) {
        dispatch(syncGuestWishlistAsync({ userId: loggedInUser._id, guestItems: guestWishlistItems }));
    }
  }, [loggedInUser, guestWishlistItems.length, dispatch]);

  const routes = createBrowserRouter(
    createRoutesFromElements(
      <Route element={<Layout />}>
        {/* Public Routes */}
        <Route path='/signup' element={<SignupPage/>}/>
        <Route path='/login' element={<LoginPage/>}/>
        <Route path='/verify-otp' element={<OtpVerificationPage/>}/>
        <Route path='/forgot-password' element={<ForgotPasswordPage/>}/>
        <Route path='/reset-password/:userId/:passwordResetToken' element={<ResetPasswordPage/>}/>
        <Route exact path='/logout' element={<Protected><Logout/></Protected>}/>
        <Route path='/' element={<HomePage/>}/>
        <Route path='/product-details/:id' element={<ProductDetailsPage/>}/>
        <Route path='/contact' element={<ContactPage/>}/>
        <Route path='/about' element={<AboutPage/>}/>

        {/* Protected Customer Routes (Available to ALL verified roles) */}
        <Route>
          <Route path='/cart' element={<Protected allowedRoles={['ADMIN','SELLER','USER']}><CartPage/></Protected>}/>
          <Route path='/profile' element={<Protected allowedRoles={['ADMIN','SELLER','USER']}><UserProfilePage/></Protected>}/>
          <Route path='/checkout' element={<Protected allowedRoles={['ADMIN','SELLER','USER']}><CheckoutPage/></Protected>}/>
          <Route path='/order-success/:id' element={<Protected allowedRoles={['ADMIN','SELLER','USER']}><OrderSuccessPage/></Protected>}/>
          <Route path='/orders' element={<Protected allowedRoles={['ADMIN','SELLER','USER']}><UserOrdersPage/></Protected>}/>
          <Route path='/order-tracking/:id' element={<Protected allowedRoles={['ADMIN','SELLER','USER']}><LiveTracker/></Protected>}/>
          <Route path='/wishlist' element={<Protected allowedRoles={['ADMIN','SELLER','USER']}><WishlistPage/></Protected>}/>
        </Route>

        {/* Admin/Seller Only Routes */}
        <Route>
            <Route path='/admin/dashboard' element={<Protected allowedRoles={['ADMIN','SELLER']}><AdminDashboardPage/></Protected>}/>
            <Route path='/admin/manage-products' element={<Protected allowedRoles={['ADMIN','SELLER']}><AdminDashboardPage isManage={true}/></Protected>}/>
            <Route path='/admin/product-update/:id' element={<Protected allowedRoles={['ADMIN','SELLER']}><ProductUpdatePage/></Protected>}/>
            <Route path='/admin/add-product' element={<Protected allowedRoles={['ADMIN','SELLER']}><AddProductPage/></Protected>}/>
            <Route path='/admin/orders'  element={<Protected allowedRoles={['ADMIN','SELLER']}><AdminOrdersPage/></Protected>}/>
            
            {/* Admin-Only Routes */}
            <Route path='/admin/manage-catalog' element={<Protected allowedRoles={['ADMIN']}><ManageCatalogPage/></Protected>}/>
            <Route path='/admin/users'  element={<Protected allowedRoles={['ADMIN']}><AdminUsersPage/></Protected>}/>
            <Route path='/admin/reviews'  element={<Protected allowedRoles={['ADMIN']}><AdminReviewsPage/></Protected>}/>
            <Route path='/admin/seller-requests' element={<Protected allowedRoles={['ADMIN']}><SellerRequestsPage/></Protected>}/>
        </Route>

        <Route path='*' element={<NotFoundPage/>} />
      </Route>
    )
  );
  
  return isAuthChecked ? <RouterProvider router={routes}/> : null;
}

export default App;
