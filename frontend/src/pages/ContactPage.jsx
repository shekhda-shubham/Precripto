import React from 'react'
import Navbar from '../features/navigation/components/Navbar';

import { Contact } from '../features/contact/contact'
import {Footer} from '../features/footer/Footer'

export const ContactPage = () => {
  return (
    <>
    <Navbar/>
    <Contact/>
    <Footer/>
    </>
  )
}
export default ContactPage;  // Default export