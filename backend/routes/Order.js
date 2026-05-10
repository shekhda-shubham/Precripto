const express=require('express')
const orderController=require("../controllers/Order")
const { verifyToken, verifySeller, verifyAdmin } = require('../middleware/VerifyToken')
const { uploadPrescription } = require('../utils/Upload')
const router=express.Router()


router
    .post("/",verifyToken, orderController.create)
    .post("/upload-prescription", verifyToken, uploadPrescription.single("prescription"), (req, res) => {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }
        // Construct the URL to the file
        const fileUrl = `/uploads/prescriptions/${req.file.filename}`;
        res.status(200).json({ fileUrl });
    })

    .get("/",verifyToken, verifySeller, orderController.getAll)
    .get("/user/:id",verifyToken, orderController.getByUserId)
    .get("/:id",verifyToken, orderController.getById)
    .patch("/:id",verifyToken, verifySeller, orderController.updateById)


module.exports=router