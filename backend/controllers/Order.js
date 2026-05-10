const Order = require("../models/Order");
const Product = require("../models/Product");
const { simulateDelivery } = require("../utils/DeliverySimulator");

exports.create = async (req, res, next) => {
    try {
        // Step 1: Check and Update Stock & Regulatory Requirements
        // Regulatory & Chronic Refill Logic
        let isPrescriptionRequiredForOrder = false;
        let earliestRefillDate = null;

        for (const item of req.body.item) {
            const product = await Product.findById(item.product);
            if (!product) {
                const error = new Error(`Product ${item.product} not found`);
                error.statusCode = 404;
                throw error;
            }
            if (product.stockQuantity < item.quantity) {
                const error = new Error(`Insufficient stock for ${product.title}`);
                error.statusCode = 400;
                throw error;
            }

            if (product.isPrescriptionRequired) {
                isPrescriptionRequiredForOrder = true;
            }
            
            // AUTOMATIC REFILL REMINDER: Handle Chronic Medication
            if (product.isChronic) {
                const daysUntilEmpty = product.refillIntervalDays;
                const calculatedRefillDate = new Date();
                calculatedRefillDate.setDate(calculatedRefillDate.getDate() + (daysUntilEmpty - 7)); // Remind 7 days before empty
                
                if (!earliestRefillDate || calculatedRefillDate < earliestRefillDate) {
                    earliestRefillDate = calculatedRefillDate;
                }
            }

            // Decrement stock
            await Product.findByIdAndUpdate(item.product, { $inc: { stockQuantity: -item.quantity } });
        }

        if (isPrescriptionRequiredForOrder && !req.body.prescriptionImage) {
            const error = new Error("Prescription Required");
            error.statusCode = 400;
            throw error;
        }

        // Set the reminder date and save order
        req.body.reminderDate = earliestRefillDate || req.body.reminderDate;
        const created = new Order(req.body);

        await created.save();
        
        // Auto-simulate
        const io = req.app.get('io');
        if (created.paymentMode === 'COD' || created.paymentStatus === 'Paid') {
            simulateDelivery(created._id, io);
        }
        
        res.status(201).json(created);
    } catch (error) {
        next(error);
    }
};

exports.getByUserId = async (req, res, next) => {
    try {
        const { id } = req.params;
        const results = await Order.find({ user: id }).sort({ createdAt: -1 }).populate('item.product');
        res.status(200).json(results);
    } catch (error) {
        next(error);
    }
};


exports.getById=async(req,res)=>{
    try {
        const {id}=req.params
        const result=await Order.findById(id).populate('user').populate('item.product')
        res.status(200).json(result)
    } catch (error) {
        console.log(error);
        return res.status(500).json({message:'Error fetching order details, please try again later'})
    }
}

exports.getAll = async (req, res) => {
    try {
        let skip=0
        let limit=0

        if(req.query.page && req.query.limit){
            const pageSize=req.query.limit
            const page=req.query.page
            skip=pageSize*(page-1)
            limit=pageSize
        }

        let query = {};
        if (req.query.sellerId) {
            const sellerProducts = await Product.find({ sellerId: req.query.sellerId }).select('_id');
            const productIds = sellerProducts.map(p => p._id);
            query = { "item.product": { $in: productIds } };
        }

        const totalDocs=await Order.find(query).countDocuments().exec()
        const results=await Order.find(query).sort({createdAt:-1}).skip(skip).limit(limit).populate('user').populate('item.product').exec()

        res.header("X-Total-Count",totalDocs)
        res.status(200).json(results)

    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Error fetching orders, please try again later'})
    }
};

exports.updateById=async(req,res)=>{
    try {
        const {id}=req.params
        const updated=await Order.findByIdAndUpdate(id,req.body,{new:true})
        
        // Trigger simulation if status updated to 'Out for delivery'
        if (req.body.status === 'Out for delivery') {
            const io = req.app.get('io');
            simulateDelivery(id, io);
        }

        res.status(200).json(updated)
    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Error updating order, please try again later'})
    }
}
