// frontend/src/pages/AdminReviewsPage.jsx
import React from 'react'
import { AdminReviews } from '../features/admin/components/AdminReviews'
import Navbar from '../features/navigation/components/Navbar';

export const AdminReviewsPage = () => {
  return (
    <>
    <Navbar/>
    <AdminReviews/>
    </>
  )
}
