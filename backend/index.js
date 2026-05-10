require("dotenv").config()
// [DEVELOPER NOTE]: Forced restart to pick up latest environment variables, specifically MONGO_URI
const express=require('express')
const cors=require('cors')
const morgan=require("morgan")
const cookieParser=require("cookie-parser")
const authRoutes=require("./routes/Auth")
const productRoutes=require("./routes/Product")
const orderRoutes=require("./routes/Order")
const cartRoutes=require("./routes/Cart")
const brandRoutes=require("./routes/Brand")
const categoryRoutes=require("./routes/Category")
const userRoutes=require("./routes/User")
const addressRoutes=require('./routes/Address')
const reviewRoutes=require("./routes/Review")
const wishlistRoutes=require("./routes/Wishlist")
const { connectToDB } = require("./database/db")
const newmailrouter = require("./routes/orderRoutes")
const reminderRoutes=require("./routes/Reminder")
const chatbotRoutes = require("./routes/Chatbot")
const { startEmailReminderJob } = require('./job/EmailReminderJob')


// server init
const server=express()

// database connection
connectToDB()


// middlewares
server.use(cors({origin:process.env.ORIGIN,credentials:true,exposedHeaders:['X-Total-Count'],methods:['GET','POST','PATCH','DELETE']}))
server.use(express.json({ limit: '50mb' }))
server.use(cookieParser())
server.use(morgan("tiny"))
server.use('/uploads', express.static('uploads'))

// routeMiddleware
server.use("/auth",authRoutes)
server.use("/users",userRoutes)
server.use("/products",productRoutes)
server.use("/orders",orderRoutes)
server.use("/cart",cartRoutes)
server.use("/brands",brandRoutes)
server.use("/categories",categoryRoutes)
server.use("/address",addressRoutes)
server.use("/reviews",reviewRoutes)
server.use("/wishlist",wishlistRoutes)
server.use("/mail/service", newmailrouter)
server.use("/reminders", reminderRoutes)
server.use("/chatbot", chatbotRoutes)

// Centralized error handling middleware
const errorHandler = require("./middleware/ErrorHandler")
server.use(errorHandler)




server.get("/",(req,res)=>{
    res.status(200).json({message:'running'})
})

const http = require('http');
const { Server } = require('socket.io');

// Create HTTP server
const httpServer = http.createServer(server);

// Initialize Socket.io
const io = new Server(httpServer, {
    cors: {
        origin: process.env.ORIGIN,
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// Socket.io logic
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Order Tracking Logic
    socket.on('joinOrder', (orderId) => {
        socket.join(orderId);
        console.log(`User joined tracking for order: ${orderId}`);
    });

    // Real-Time Consultation Logic removed
    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

// Export io for use in other files
server.set('io', io);

httpServer.listen(8000, () => {
    console.log('server [STARTED] ~ http://localhost:8000');
    // Start background jobs
    startEmailReminderJob();
});