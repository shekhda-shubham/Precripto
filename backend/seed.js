const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Product = require('./models/Product');
const Brand = require('./models/Brand');
const Category = require('./models/Category');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const Wishlist = require('./models/Wishlist');
const Address = require('./models/Address');

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/precripto";

const categoriesData = [
    { name: 'Antibiotics' },
    { name: 'Painkillers' },
    { name: 'Vitamins & Supplements' },
    { name: 'Fever & Cold' },
    { name: 'Skin Care' },
    { name: 'Dermatology' },
    { name: 'Orthopedic' },
    { name: 'First Aid' },
    { name: 'Eye Care' },
    { name: 'Personal Care' }
];

const brandsData = [
    { name: 'Pfizer' },
    { name: 'GSK' },
    { name: 'Cipla' },
    { name: 'Sun Pharma' },
    { name: 'Dr. Reddys' },
    { name: 'Zydus' },
    { name: 'Lupin' },
    { name: 'Aurobindo' },
    { name: 'Glenmark' },
    { name: 'Abbott' }
];

const medicineTemplates = [
    { title: "Amoxicillin", symptoms: "Bacterial infection, Sore throat, Fever", isPrescriptionRequired: true, thumbnail: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80" },
    { title: "Paracetamol", symptoms: "Fever, Body ache, Mild pain", isPrescriptionRequired: false, thumbnail: "https://images.unsplash.com/photo-1550572017-ed20015ade7a?w=800&q=80" },
    { title: "Ibuprofen", symptoms: "Pain relief, Swelling, Fever", isPrescriptionRequired: false, thumbnail: "https://images.unsplash.com/photo-1626716493137-b67fe9501e76?w=800&q=80" },
    { title: "Vitamin C", symptoms: "Immunity boost, Wellness, Fatigue", isPrescriptionRequired: false, thumbnail: "https://images.unsplash.com/photo-1616671285581-224483758379?w=800&q=80" },
    { title: "Cough Syrup", symptoms: "Dry cough, Throat irritation", isPrescriptionRequired: false, thumbnail: "https://images.unsplash.com/photo-1599806112354-67f8b960f22d?w=800&q=80" },
    { title: "Cetirizine", symptoms: "Allergy, Runny nose, Itching", isPrescriptionRequired: false, thumbnail: "https://images.unsplash.com/photo-1587854692152-cbe660dbbb88?w=800&q=80" },
    { title: "Metformin", symptoms: "Type 2 Diabetes, High blood sugar", isPrescriptionRequired: true, thumbnail: "https://images.unsplash.com/photo-1631549916768-4119b295f78b?w=800&q=80" },
    { title: "Azithromycin", symptoms: "Severe bacterial infection, Respiratory issues", isPrescriptionRequired: true, thumbnail: "https://images.unsplash.com/photo-1576091160550-217359f48f4c?w=800&q=80" },
    { title: "Diclofenac", symptoms: "Severe pain, Arthritis, Joint pain", isPrescriptionRequired: true, thumbnail: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=800&q=80" },
    { title: "Pantoprazole", symptoms: "Acidity, Heartburn, Gastric issues", isPrescriptionRequired: false, thumbnail: "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=800&q=80" }
];

async function seedData() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(MONGO_URI);
        console.log("Connected successfully.");

        // Clean collections
        console.log("Cleaning existing data (Products, Users, Orders, Carts, Wishlists)...");
        await User.deleteMany({});
        await Product.deleteMany({});
        await Brand.deleteMany({});
        await Category.deleteMany({});
        await Order.deleteMany({});
        await Cart.deleteMany({});
        await Wishlist.deleteMany({});
        await Address.deleteMany({});

        // Add Categories
        console.log("Seeding categories...");
        const categories = await Category.insertMany(categoriesData);

        // Add Brands
        console.log("Seeding brands...");
        const brands = await Brand.insertMany(brandsData);

        const password = await bcrypt.hash('password123', 10);

        // Add 3 Regular Users
        console.log("Seeding 3 regular users...");
        const user1 = await new User({
            name: "Yash Mangani",
            email: "yashmangani5251@gmail.com",
            password: password,
            role: 'USER',
            isVerified: true
        }).save();

        const user2 = await new User({
            name: "Hitesh Dudhat",
            email: "dudhathitesh35@gmail.com",
            password: password,
            role: 'USER',
            isVerified: true
        }).save();

        const user3 = await new User({
            name: "Lathiya Dishant",
            email: "lathiyadishant19@gmail.com",
            password: password,
            role: 'USER',
            isVerified: true
        }).save();

        // Add 2 Approved Sellers
        console.log("Seeding 2 sellers...");
        const seller1 = await new User({
            name: "Wellness Pharma",
            email: "shubhamshekhda7874@gmail.com",
            password: password,
            role: 'SELLER',
            sellerStatus: 'APPROVED',
            manufacturerName: "Wellness Pharma Ltd",
            isAdmin: false,
            isVerified: true
        }).save();

        const seller2 = await new User({
            name: "CareMed Pharmacy",
            email: "hetdonda2706@gmail.com",
            password: password,
            role: 'SELLER',
            sellerStatus: 'APPROVED',
            manufacturerName: "CareMed Healthcare",
            isAdmin: false,
            isVerified: true
        }).save();

        const sellers = [seller1, seller2];

        // Add 1 Admin
        console.log("Seeding 1 admin...");
        await new User({
            name: "Admin",
            email: "yugkhimani20@gmail.com",
            password: password,
            role: 'ADMIN',
            isAdmin: true,
            isVerified: true
        }).save();

        // Add 250 Products per Seller (Total 500)
        console.log("Seeding 500 products (250 per seller)... This may take a moment.");
        const productsToInsert = [];
        
        const variations = ["Tablet", "Syrup", "Capsule", "Injection", "Drops", "Ointment", "Gel", "Powder"];
        const dosages = [10, 50, 100, 200, 250, 500, 650, 1000];

        for (let s = 0; s < sellers.length; s++) {
            const currentSeller = sellers[s];
            
            for (let p = 1; p <= 250; p++) {
                const template = medicineTemplates[p % medicineTemplates.length];
                const form = variations[p % variations.length];
                const dose = dosages[p % dosages.length] + (form === "Syrup" || form === "Drops" ? "ml" : "mg");
                
                const uniqueTitle = `${template.title} ${form} ${dose}`;
                
                let packText = "";
                let dynamicThumbnail = medicineTemplates[(p + s) % medicineTemplates.length].thumbnail;

                if (form === "Syrup" || form === "Drops" || form === "Injection") {
                    packText = "1 bottle";
                    dynamicThumbnail = "https://images.unsplash.com/photo-1599806112354-67f8b960f22d?w=800&q=80";
                } else if (form === "Ointment" || form === "Gel") {
                    packText = "1 tube";
                    dynamicThumbnail = "https://images.unsplash.com/photo-1616671285581-224483758379?w=800&q=80";
                } else if (form === "Powder") {
                    packText = "1 jar";
                    dynamicThumbnail = "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=800&q=80";
                } else {
                    const possibleSizes = [10, 12, 15, 20, 24, 30];
                    const packNumber = possibleSizes[p % possibleSizes.length];
                    packText = `${packNumber} pcs`;
                }

                const uniqueImgIndex = (p + s) % medicineTemplates.length;
                
                productsToInsert.push({
                    title: uniqueTitle,
                    packSize: packText,
                    description: `High-quality ${uniqueTitle} manufactured by ${currentSeller.manufacturerName}. This product is tested for safety and efficacy. Each pack contains ${packText}. Store in a cool, dry place.`,
                    price: Math.floor(Math.random() * 900) + 50,
                    discountPercentage: Math.floor(Math.random() * 20),
                    category: categories[Math.floor(Math.random() * categories.length)]._id,
                    brand: brands[Math.floor(Math.random() * brands.length)]._id,
                    stockQuantity: Math.floor(Math.random() * 500) + 50,
                    thumbnail: dynamicThumbnail,
                    images: [
                        dynamicThumbnail, 
                        medicineTemplates[(uniqueImgIndex + 1) % medicineTemplates.length].thumbnail,
                        medicineTemplates[(uniqueImgIndex + 2) % medicineTemplates.length].thumbnail
                    ],
                    symptoms: template.symptoms,
                    isPrescriptionRequired: template.isPrescriptionRequired,
                    sellerId: currentSeller._id,
                    isDeleted: false
                });
                
                // Insert in chunks of 50 to avoid memory issues
                if (productsToInsert.length >= 50) {
                    await Product.insertMany(productsToInsert);
                    productsToInsert.length = 0;
                    process.stdout.write(".");
                }
            }
        }
        
        if (productsToInsert.length > 0) {
            await Product.insertMany(productsToInsert);
        }

        console.log("\nSeeding completed successfully!");
        console.log(`Summary:`);
        console.log(`- 6 Users (3 Users, 2 Sellers, 1 Admin)`);
        console.log(`- 10 Categories`);
        console.log(`- 10 Brands`);
        console.log(`- 500 Products (250 each for 2 sellers)`);
        console.log(`All passwords set to: password123`);

        process.exit(0);
    } catch (error) {
        console.error("Error seeding data:", error);
        process.exit(1);
    }
}

seedData();
