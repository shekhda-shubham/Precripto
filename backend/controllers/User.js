const User=require("../models/User")
const Brand=require("../models/Brand")

exports.getById=async(req,res)=>{
    try {
        const {id}=req.params
        const result=(await User.findById(id)).toObject()
        delete result.password
        res.status(200).json(result)
        
    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Error getting your details, please try again later'})
    }
}
exports.updateById=async(req,res)=>{
    try {
        const {id}=req.params
        const updated=(await User.findByIdAndUpdate(id,req.body,{new:true})).toObject()
        delete updated.password
        res.status(200).json(updated)

    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Error getting your details, please try again later'})
    }
}

exports.getAllUsers=async(req,res)=>{
    try {
        const filter = {};
        if (req.query.role) {
            filter.role = req.query.role;
        }

        let skip=0
        let limit=0

        if(req.query.page && req.query.limit){
            const pageSize=req.query.limit
            const page=req.query.page

            skip=pageSize*(page-1)
            limit=pageSize
        }

        const totalDocs=await User.countDocuments(filter).exec()
        const result=await User.find(filter).skip(skip).limit(limit).select("-password").exec()

        res.set("X-Total-Count",totalDocs)
        res.status(200).json(result)
        
    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Error getting users, please try again later'})
    }
}

const { sendMail } = require("../utils/SendInvoice")

exports.sendTestEmail = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        await sendMail(
            user.email,
            "Verification Success - Precripto",
            `
            <div style="font-family: Arial; border: 1px solid #2EB29B; padding: 2rem; border-radius: 20px; max-width: 500px;">
                <h1 style="color: #2EB29B;">P+ Precripto</h1>
                <h2>Email Configuration Success!</h2>
                <p>Hello ${user.name}, this is a test email to confirm that your <b>Precripto</b> notification service is correctly configured.</p>
                <p>You can now receive medication reminders and order updates successfully.</p>
                <hr style="border: 0.5px solid #F1F1F1; margin: 20px 0;">
                <p style="font-size: 0.8rem; color: #a0aec0;">Status: Verified System Check</p>
            </div>
            `
        );
        res.status(200).json({ message: "Test email sent successfully" });
    } catch (error) {
        console.error("Test email fail:", error);
        res.status(500).json({ message: "Failed to send test email. Check server console for errors." });
    }
}

exports.updateProfilePic = async (req, res) => {
    try {
        const { id } = req.params;
        const profilePic = `/uploads/profiles/${req.file.filename}`;
        
        const updated = await User.findByIdAndUpdate(
            id,
            { profilePic: profilePic },
            { new: true }
        ).select("-password");

        res.status(200).json(updated);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error updating profile picture' });
    }
}

exports.applyToBecomeSeller = async (req, res) => {
    try {
        const { id } = req.params;
        const { manufacturerName } = req.body;
        const documents = req.files.map(file => `/uploads/documents/${file.filename}`);
        
        const updated = await User.findByIdAndUpdate(
            id,
            { 
                sellerStatus: 'PENDING',
                sellerDocuments: documents,
                manufacturerName: manufacturerName
            },
            { new: true }
        ).select("-password");

        res.status(200).json(updated);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error applying for seller account' });
    }
}


exports.getSellerRequests = async (req, res) => {
    try {
        const requests = await User.find({ sellerStatus: 'PENDING' }).select("-password");
        res.status(200).json(requests);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error fetching seller requests' });
    }
}

exports.approveSeller = async (req, res) => {
    try {
        const { id } = req.params;
        const userToApprove = await User.findById(id);

        if(!userToApprove) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Add manufacturerName to Brands
        if(userToApprove.manufacturerName) {
            const existingBrand = await Brand.findOne({ name: { $regex: new RegExp(`^${userToApprove.manufacturerName}$`, 'i') } });
            if (!existingBrand) {
                await Brand.create({ name: userToApprove.manufacturerName });
            }
        }

        const user = await User.findByIdAndUpdate(
            id,
            { 
                role: 'SELLER',
                sellerStatus: 'APPROVED'
            },
            { new: true }
        ).select("-password");
        
        res.status(200).json(user);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error approving seller' });
    }
}

exports.rejectSeller = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByIdAndUpdate(
            id,
            { 
                sellerStatus: 'REJECTED'
            },
            { new: true }
        ).select("-password");
        
        res.status(200).json(user);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error rejecting seller' });
    }
}