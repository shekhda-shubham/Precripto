const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/Chatbot');

router.post('/', chatbotController.chat);
router.get('/test', chatbotController.testModels);

module.exports = router;
