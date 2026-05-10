const express = require('express');
const User = require('../models/User');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');
const router = express.Router();
const newmailrouter = express.Router();
const { sendMail }  = require('../utils/SendInvoice');

newmailrouter.post('/send/invoice', async (req, res) => {
  const order = req.body;

  try {
    // 1. Send Invoice to Customer
    await sendMail(
      order.email,
      'Order Confirmation - Precripto',
      `
        <h2>Thank you for your order!</h2>
        <p>Order ID: ${order._id || 'New Order'}</p>
        <p>Here are your order details:</p>
        <h3>Shipping Address</h3>
        <ul>
          <li><strong>Street:</strong> ${order.address.street}</li>
          <li><strong>City:</strong> ${order.address.city}</li>
          <li><strong>State:</strong> ${order.address.state}</li>
          <li><strong>Postal Code:</strong> ${order.address.postalCode || order.address.pinCode}</li>
          <li><strong>Country:</strong> ${order.address.country || 'India'}</li>
          <li><strong>Phone:</strong> ${order.address.phoneNumber}</li>
        </ul>
        <h3>Payment Mode</h3>
        <p>${order.paymentMode}</p>
        <h3>Total Amount</h3>
        <p><strong>₹${order.total.toFixed(2)}</strong></p>
        <p>— Precripto Team</p>
      `
    );

    // 2. Notify Sellers
    if (order.item && order.item.length > 0) {
        const productIds = order.item.map(i => i.product?._id || i.product);
        const products = await Product.find({ _id: { $in: productIds } }).populate('sellerId');
        
        // Get unique seller emails
        const sellerEmails = [...new Set(products.map(p => p.sellerId?.email).filter(e => e))];
        
        for (const email of sellerEmails) {
            await sendMail(
                email,
                'New Order Alert - Precripto Seller Portal',
                `
                    <h2>New Order Alert!</h2>
                    <p>You have received a new order for your products at Precripto.</p>
                    <h3>Shipping Details for Pickup:</h3>
                    <ul>
                      <li><strong>Name:</strong> ${order.address.name || 'Customer'}</li>
                      <li><strong>Street:</strong> ${order.address.street}</li>
                      <li><strong>City:</strong> ${order.address.city}</li>
                      <li><strong>Phone:</strong> ${order.address.phoneNumber}</li>
                    </ul>
                    <p>Please log in to your seller dashboard to process the order.</p>
                `
            );
        }
    }

    res.status(200).json({ message: 'Notifications sent' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to send notifications' });
  }
});

newmailrouter.get('/dashboard-summary', async (req, res) => {
  try {
    const { sellerId } = req.query;
    
    if (sellerId) {
      const products = await Product.countDocuments({ sellerId, isDeleted: { $ne: true } });
      return res.status(200).json({
        products,
        users: 0,
        reviews: 0,
        orders: 0, // In future, this could be filtered as well
        prescriptions: 0
      });
    }

    const users = await User.countDocuments();
    const reviews = await Review.countDocuments();
    const orders = await Order.countDocuments();
    const products = await Product.countDocuments({ isDeleted: { $ne: true } });
    const prescriptions = await Order.countDocuments({ prescriptionImage: { $ne: null } });

    res.status(200).json({
      users,
      reviews,
      orders,
      products,
      prescriptions
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});


module.exports = newmailrouter;
