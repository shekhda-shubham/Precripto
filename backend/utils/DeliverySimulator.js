const Order = require('../models/Order');

const simulateDelivery = (orderId, io) => {
    let step = 0;
    const totalSteps = 20;
    
    // Delhi coordinates for simulation
    // Pharmacy: 28.6139, 77.2090
    // User: 28.7041, 77.1025 (approx)
    
    const startLat = 28.6139;
    const startLng = 77.2090;
    const endLat = 28.7041;
    const endLng = 77.1025;
    
    const interval = setInterval(async () => {
        if (step > totalSteps) {
            clearInterval(interval);
            return;
        }
        
        const currentLat = startLat + (endLat - startLat) * (step / totalSteps);
        const currentLng = startLng + (endLng - startLng) * (step / totalSteps);
        
        const deliveryLocation = { lat: currentLat, lng: currentLng };
        const estimatedDeliveryTime = `${Math.max(0, 30 - step * 1.5)} mins`;
        
        try {
            await Order.findByIdAndUpdate(orderId, { deliveryLocation, estimatedDeliveryTime });
            
            // Emit to socket room for this order
            io.to(orderId.toString()).emit('locationUpdate', {
                orderId,
                deliveryLocation,
                estimatedDeliveryTime,
                status: 'Out for delivery'
            });
            
            console.log(`Simulation step ${step} for order ${orderId}`);
            step++;
        } catch (err) {
            console.error('Error in delivery simulation:', err);
            clearInterval(interval);
        }
    }, 5000); // Update every 5 seconds
};

module.exports = { simulateDelivery };
