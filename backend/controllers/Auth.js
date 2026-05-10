const User = require("../models/User");
const bcrypt=require('bcryptjs');
const { sendMail } = require("../utils/Emails");
const { generateOTP } = require("../utils/GenerateOtp");
const { sanitizeUser } = require("../utils/SanitizeUser");
const { generateToken } = require("../utils/GenerateToken");

exports.signup=async(req,res)=>{
    try {

        const existingUser=await User.findOne({email:req.body.email})
        
        // if user already exists
        if(existingUser){
            return res.status(400).json({"message":"User already exists"})
        }

        // hashing the password
        const hashedPassword=await bcrypt.hash(req.body.password,10)
        req.body.password=hashedPassword

        // creating new user
        const createdUser=new User({
            ...req.body,
            role: req.body.role || 'USER',
            isAdmin: false // Only manually-elevated users or the initial admin should have this
        })
        await createdUser.save()

        // getting secure user info
        const secureInfo=sanitizeUser(createdUser)

        // generating jwt token
        const token=generateToken(secureInfo)

        // sending jwt token in the response cookies
        res.cookie('token',token,{
            sameSite:process.env.PRODUCTION==='true'?"None":'Lax',
            maxAge:new Date(Date.now() + (parseInt(process.env.COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000))),
            httpOnly:true,
            secure:process.env.PRODUCTION==='true'?true:false
        })

        res.status(201).json(sanitizeUser(createdUser))

    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Error occured during signup, please try again later"})
    }
}

exports.login=async(req,res)=>{
    try {
        // checking if user exists or not
        const existingUser=await User.findOne({email:req.body.email})

        // if exists and password matches the hash
        if(existingUser && (await bcrypt.compare(req.body.password,existingUser.password))){

            // getting secure user info
            const secureInfo=sanitizeUser(existingUser)

            // generating jwt token
            const token=generateToken(secureInfo)

            // sending jwt token in the response cookies
            res.cookie('token',token,{
                sameSite:process.env.PRODUCTION==='true'?"None":'Lax',
                maxAge:new Date(Date.now() + (parseInt(process.env.COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000))),
                httpOnly:true,
                secure:process.env.PRODUCTION==='true'?true:false
            })
            return res.status(200).json(sanitizeUser(existingUser))
        }

        res.clearCookie('token');
        return res.status(404).json({message:"Invalid Credentails"})
    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Some error occured while logging in, please try again later'})
    }
}

exports.verifyOtp=async(req,res)=>{
    try {
        // checks if user id is existing in the user collection
        const user=await User.findById(req.body.userId)

        // if user id does not exists then returns a 404 response
        if(!user){
            return res.status(404).json({message:'User not Found'})
        }

        // checks if otp exists and matches
        if(!user.otp){
            return res.status(404).json({message:'Otp not found'})
        }

        // checks if the otp is expired
        if(user.otpExpiresAt < new Date()){
            await User.findByIdAndUpdate(user._id, {otp: '', otpExpiresAt: null})
            return res.status(400).json({message:"Otp has been expired"})
        }
        
        // checks if otp matches the hash value
        if(await bcrypt.compare(req.body.otp, user.otp)){
            const verifiedUser=await User.findByIdAndUpdate(user._id,{isVerified:true, otp: '', otpExpiresAt: null},{new:true})
            return res.status(200).json(sanitizeUser(verifiedUser))
        }

        return res.status(400).json({message:'Otp is invalid'})

    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Some Error occured"})
    }
}

exports.resendOtp=async(req,res)=>{
    try {
        const existingUser=await User.findById(req.body.user)

        if(!existingUser){
            return res.status(404).json({"message":"User not found"})
        }

        const otp=generateOTP()
        const hashedOtp=await bcrypt.hash(otp,10)

        await User.findByIdAndUpdate(existingUser._id, {
            otp: hashedOtp,
            otpExpiresAt: Date.now() + parseInt(process.env.OTP_EXPIRATION_TIME)
        })

        await sendMail(existingUser.email,`OTP Verification for Your Precripto Account`,`Your One-Time Password (OTP) for account verification is: <b>${otp}</b>.</br>Do not share this OTP with anyone for security reasons`)

        res.status(201).json({'message':"OTP sent"})
    } catch (error) {
        res.status(500).json({'message':"Some error occured while resending otp, please try again later"})
        console.log(error);
    }
}

exports.forgotPassword=async(req,res)=>{
    try {
        // checks if user provided email exists or not
        const isExistingUser=await User.findOne({email:req.body.email})

        // if email does not exists returns a 404 response
        if(!isExistingUser){
            return res.status(404).json({message:"Provided email does not exists"})
        }

        // if user exists , generates a password reset token
        const passwordResetToken=generateToken(sanitizeUser(isExistingUser),true)

        // hashes the token
        const hashedToken=await bcrypt.hash(passwordResetToken,10)

        // saves hashed token in user record
        await User.findByIdAndUpdate(isExistingUser._id, {
            resetToken: hashedToken,
            resetTokenExpiresAt: Date.now() + parseInt(process.env.OTP_EXPIRATION_TIME)
        })

        // sends the password reset link to the user's mail
        await sendMail(isExistingUser.email,'Password Reset Link for Your Precripto Account',`<p>Dear ${isExistingUser.name},

        We received a request to reset the password for your Precripto account. If you initiated this request, please use the following link to reset your password:</p>
        
        <p><a href=${process.env.ORIGIN}/reset-password/${isExistingUser._id}/${passwordResetToken} target="_blank">Reset Password</a></p>
        
        <p>This link is valid for a limited time. If you did not request a password reset, please ignore this email. Your account security is important to us.
        
        Thank you,
        The Precripto Team</p>`)

        res.status(200).json({message:`Password Reset link sent to ${isExistingUser.email}`})

    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Error occured while sending password reset mail'})
    }
}

exports.resetPassword=async(req,res)=>{
    try {

        // checks if user exists or not
        const user=await User.findById(req.body.userId)

        // if user does not exists then returns a 404 response
        if(!user){
            return res.status(404).json({message:"User does not exists"})
        }

        // If token does not exists for that userid
        if(!user.resetToken){
            return res.status(404).json({message:"Reset Link is Not Valid"})
        }

        // if the token has expired
        if(user.resetTokenExpiresAt < new Date()){
            await User.findByIdAndUpdate(user._id, {resetToken: '', resetTokenExpiresAt: null})
            return res.status(404).json({message:"Reset Link has been expired"})
        }

        // if token matches the hash, then resets the user password
        if(await bcrypt.compare(req.body.token, user.resetToken)){

            // resets the password after hashing it and clearing the token
            await User.findByIdAndUpdate(user._id,{
                password:await bcrypt.hash(req.body.password,10),
                resetToken: '',
                resetTokenExpiresAt: null
            })
            return res.status(200).json({message:"Password Updated Successfuly"})
        }

        return res.status(404).json({message:"Reset Link has been expired"})

    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Error occured while resetting the password, please try again later"})
    }
}

exports.logout=async(req,res)=>{
    try {
        res.cookie('token',null,{
            maxAge:0,
            sameSite:process.env.PRODUCTION==='true'?"None":'Lax',
            httpOnly:true,
            secure:process.env.PRODUCTION==='true'?true:false
        })
        res.status(200).json({message:'Logout successful'})
    } catch (error) {
        console.log(error);
    }
}

exports.checkAuth=async(req,res)=>{
    try {
        if(req.user){
            const user=await User.findById(req.user._id)
            return res.status(200).json(sanitizeUser(user))
        }
        res.sendStatus(401)
    } catch (error) {
        console.log(error);
        res.sendStatus(500)
    }
}