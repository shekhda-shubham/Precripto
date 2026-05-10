const express = require('express')
const reminderController = require('../controllers/Reminder')
const router = express.Router()

router
    .post("/", reminderController.create)
    .get("/user/:id", reminderController.getByUserId)
    .patch("/:id", reminderController.updateById)
    .delete("/:id", reminderController.deleteById)

module.exports = router
