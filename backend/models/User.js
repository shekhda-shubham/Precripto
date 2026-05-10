const mongoose=require("mongoose")
const {Schema}=mongoose

const userSchema=new Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        unique:true,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    role:{
        type:String,
        enum:['USER','SELLER','ADMIN'],
        default:'USER'
    },
    sellerStatus:{
        type:String,
        enum:['NOT_APPLIED','PENDING','APPROVED','REJECTED'],
        default:'NOT_APPLIED'
    },
    sellerDocuments:{
        type:[String],
        default:[]
    },
    manufacturerName: {
        type: String,
        default: ''
    },
    isAdmin:{
        type:Boolean,
        default:false
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    profilePic:{
        type:String,
        default:''
    },
    otp:{
        type:String,
        default:''
    },
    otpExpiresAt:{
        type:Date,
        default:null
    },
    resetToken:{
        type:String,
        default:''
    },
    resetTokenExpiresAt:{
        type:Date,
        default:null
    }
})

module.exports=mongoose.model("User",userSchema)