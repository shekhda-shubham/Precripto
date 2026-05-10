const express=require('express')
const productController=require("../controllers/Product")
const { verifyToken, verifySeller } = require('../middleware/VerifyToken')
const router=express.Router()

router
    .post("/",verifyToken, verifySeller, productController.create)
    .get("/",productController.getAll)
    .get("/:id",productController.getById)
    .patch("/:id",verifyToken, verifySeller, productController.updateById)
    .patch("/undelete/:id",verifyToken, verifySeller, productController.undeleteById)
    .delete("/:id",verifyToken, verifySeller, productController.deleteById)

module.exports=router