const mongoose=require("mongoose")
const {Schema}=mongoose

const itemSchema = new Schema({
    product: {
        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    }
}, { _id: false });

const orderSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    item: {
        type: [itemSchema],
        required: true
    },
    address:{
        type:[Schema.Types.Mixed],
        required:true
    },
    email: {
        type: String,
        required: false
    },
    status:{
        type:String,
        enum:['Pending','Dispatched','Out for delivery','Delivered','Cancelled'],
        default:'Pending'
    },
    paymentMode:{
        type:String,
        enum:['COD','UPI','CARD'],
        required:true
    },
    total:{
        type:Number,
        required:true
    },
    isEmergencyDelivery: {
        type: Boolean,
        default: false
    },
    reminderDate: {
        type: Date,
        default: null
    },
    prescriptionImage: {
        type: String,
        default: null
    },
    prescriptionStatus: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    reminderSent: {
        type: Boolean,
        default: false
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid', 'Failed'],
        default: 'Pending'
    },
    paymentId: {
        type: String,
        default: null
    },
    deliveryLocation: {
        lat: { type: Number, default: 28.6139 }, // Default to some coordinates (e.g. Delhi)
        lng: { type: Number, default: 77.2090 }
    },
    estimatedDeliveryTime: {
        type: String,
        default: "30 mins"
    },
    createdAt:{
        type:Date,
        default:Date.now
    },
},{versionKey:false})

module.exports=mongoose.model("Order",orderSchema)