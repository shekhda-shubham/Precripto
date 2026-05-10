const mongoose=require("mongoose")
const {Schema}=mongoose

const productSchema= new Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    discountPercentage: {
        type: Number,
        default: 0,
    },
    category:{
        type:Schema.Types.ObjectId,
        ref:"Category",
        required:true
    },
    brand:{
        type:Schema.Types.ObjectId,
        ref:"Brand",
        required:true
    },
    stockQuantity:{
        type:Number,
        required:true
    },
    thumbnail:{
        type:String,
        required:true
    },
    images:{
        type:[String],
        required:true
    },
    symptoms:{
        type:String,
        default:""
    },
    isPrescriptionRequired: {
        type: Boolean,
        default: false
    },
    isDeleted:{
        type:Boolean,
        default:false
    },
    sellerId:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
    isChronic: {
        type: Boolean,
        default: false
    },
    packSize: {
        type: String,
        default: "Pack of 1"
    },
    refillIntervalDays: {
        type: Number,
        default: 30
    }
},{timestamps:true,versionKey:false})


module.exports=mongoose.model('Product',productSchema)