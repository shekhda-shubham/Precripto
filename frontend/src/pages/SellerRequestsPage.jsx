import React from 'react'
import { SellerRequests } from '../features/admin/components/SellerRequests'
import Navbar from '../features/navigation/components/Navbar';

export const SellerRequestsPage = () => {
  return (
    <>
      <Navbar/>
      <SellerRequests/>
    </>
  )
}
