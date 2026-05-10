const express=require("express")
const userController=require("../controllers/User")
const { verifyToken, verifyAdmin, verifySeller } = require("../middleware/VerifyToken")
const { uploadProfilePic, uploadDocs } = require('../utils/Upload')
const router=express.Router()

router
    .get("/", verifyToken, verifyAdmin, userController.getAllUsers)
    .get("/seller-requests", verifyToken, verifyAdmin, userController.getSellerRequests)
    .get("/:id", verifyToken, userController.getById)
    .patch("/:id", verifyToken, userController.updateById)
    .post("/apply-seller/:id", verifyToken, uploadDocs.array('documents', 5), userController.applyToBecomeSeller)
    .post("/profile-pic/:id", verifyToken, uploadProfilePic.single('profilePic'), userController.updateProfilePic)
    .post("/test-email/:id", verifyToken, userController.sendTestEmail)
    .patch("/approve-seller/:id", verifyToken, verifyAdmin, userController.approveSeller)
    .patch("/reject-seller/:id", verifyToken, verifyAdmin, userController.rejectSeller)

module.exports=router