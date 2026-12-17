import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import User from "../Modules/User/userMd.js";
import Address from "../Modules/Address/addressMd.js";
import Brand from "../Modules/Brand/brandMd.js";
import Category from "../Modules/Category/categoryMd.js";
import Variant from "../Modules/Variant/variantMd.js";
import Product from "../Modules/Product/productMd.js";
import ProductVariant from "../Modules/ProductVariant/productVariantMd.js";
import Cart from "../Modules/Cart/cartMd.js";
import Order from "../Modules/Order/orderMd.js";
import Comment from "../Modules/Comment/commentMd.js";
import Ticket from "../Modules/Ticket/ticketMd.js";
import DiscountCode from "../Modules/DiscountCode/discountMd.js";
import Slider from "../Modules/Slider/sliderMd.js";
import Seo from "../Modules/Seo/seoMd.js";
import Blog from "../Modules/Blog/blogMd.js";
import BlogComment from "../Modules/BlogComment/blogCommentMd.js";
import bcrypt from "bcryptjs";
import fs from "fs";
import crypto from "crypto";
import sharp from "sharp";

const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomItems = (arr, n) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
};

const getUniqueImage = (baseImage = null) => {
    const base = baseImage || `${getRandomInt(1, 50)}.webp`;
    const src = path.join(__dirname, '..', 'Public', base);
    const uniqueName = `seed_${crypto.randomUUID()}.webp`;
    const dest = path.join(__dirname, '..', 'Public', uniqueName);
    
    try {
        if (fs.existsSync(src)) {
            fs.copyFileSync(src, dest);
            return uniqueName;
        }
    } catch(e) {
        console.error("Error copying image", e);
    }
    return base; // fallback
};

const downloadSeedImages = async () => {
    const publicDir = path.join(__dirname, '..', 'Public');
    if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
    }
    
    const missingIndices = [];
    for (let i = 1; i <= 50; i++) {
        const filePath = path.join(publicDir, `${i}.webp`);
        if (!fs.existsSync(filePath)) {
            missingIndices.push(i);
        }
    }
    
    if (missingIndices.length === 0) {
        console.log("All base seed images (1.webp to 50.webp) exist.");
        return;
    }
    
    console.log(`Downloading ${missingIndices.length} missing base seed images...`);
    
    // Download in parallel batches
    const batchSize = 5;
    for (let i = 0; i < missingIndices.length; i += batchSize) {
        const batch = missingIndices.slice(i, i + batchSize);
        await Promise.all(batch.map(async (index) => {
            const dest = path.join(publicDir, `${index}.webp`);
            try {
                // Picsum photos provides beautiful stock images. Add random query param to ensure uniqueness.
                const url = `https://picsum.photos/600/600?random=${index}`;
                const res = await fetch(url);
                if (!res.ok) throw new Error(`HTTP status ${res.status}`);
                
                const arrayBuffer = await res.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                
                // Convert to optimized webp format using sharp
                await sharp(buffer)
                    .webp({ quality: 80 })
                    .toFile(dest);
                
                console.log(`Downloaded and converted image ${index}.webp`);
            } catch (err) {
                console.error(`Failed to download/convert image ${index}.webp:`, err.message);
                // Create a 1x1 fallback transparent webp image to prevent seed failure
                const fallbackBuffer = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
                try {
                    await sharp(fallbackBuffer).webp().toFile(dest);
                } catch {
                    fs.writeFileSync(dest, fallbackBuffer);
                }
            }
        }));
    }
    console.log("Seed images initialization complete.");
};

const updateProductsMaxDiscountPercent = async () => {
    console.log("Updating products maxDiscountPercent from ProductVariants...");
    const products = await Product.find({});
    for (const prod of products) {
        const variants = await ProductVariant.find({ productId: prod._id });
        if (variants.length > 0) {
            const maxDiscount = Math.max(...variants.map(v => v.discountPercent || 0));
            prod.maxDiscountPercent = maxDiscount;
            await prod.save();
        } else {
            prod.maxDiscountPercent = 0;
            await prod.save();
        }
    }
    console.log("Finished updating maxDiscountPercent for all products.");
};

const seed = async () => {
    try {
        await downloadSeedImages();
        console.log("Connecting to database...");
        await mongoose.connect(process.env.DATA_BASE);
        console.log("Database connected successfully.");

        console.log("Clearing existing data...");
        await Promise.all([
            User.deleteMany({}), Address.deleteMany({}), Brand.deleteMany({}), Category.deleteMany({}),
            Variant.deleteMany({}), Product.deleteMany({}), ProductVariant.deleteMany({}),
            Cart.deleteMany({}), Order.deleteMany({}), Comment.deleteMany({}), Ticket.deleteMany({}),
            DiscountCode.deleteMany({}), Slider.deleteMany({}), Seo.deleteMany({}),
            Blog.deleteMany({}), BlogComment.deleteMany({})
        ]);
        console.log("Data cleared.");

        console.log("Clearing existing seed images...");
        const publicDir = path.join(__dirname, '..', 'Public');
        if (fs.existsSync(publicDir)) {
            const files = fs.readdirSync(publicDir);
            for (const file of files) {
                if (file.startsWith('seed_') && file.endsWith('.webp')) {
                    try { fs.unlinkSync(path.join(publicDir, file)); } catch(e) {}
                }
            }
        }

        // --- REALISTIC DATA ---
        
        // 1. Users & Addresses (50)
        const usersData = [
            { name: "Ali Reza", phone: "09121111111", role: "admin", province: "Tehran", city: "Tehran", address: "Valiasr Ave, No. 12" },
            { name: "Sara Ahmadi", phone: "09122222222", role: "user", province: "Isfahan", city: "Isfahan", address: "Chaharbagh St, No. 45" },
            { name: "John Doe", phone: "09123333333", role: "user", province: "Fars", city: "Shiraz", address: "Zand Blvd, No. 3" },
            { name: "Jane Smith", phone: "09124444444", role: "user", province: "Razavi Khorasan", city: "Mashhad", address: "Imam Reza St, No. 8" },
            { name: "Mohammad Jafari", phone: "09125555555", role: "user", province: "Gilan", city: "Rasht", address: "Golsar, No. 99" }
        ];
        const randomNames = ["Shadi", "Omid", "Parisa", "Hassan", "Mina", "Arash", "Sina", "Tara", "Ramin", "Sahar", "Kaveh", "Nazanin", "Saeed", "Mona", "Farhad", "Leila", "Behzad", "Amir", "Fatemeh", "Maryam"];
        const randomLNames = ["Rezaei", "Omidvar", "Hashemi", "Momen", "Tehrani", "Kamangar", "Bakhshi", "Asadi", "Safavi", "Ebrahimi", "Rad", "Javan", "Zare", "Tabatabaei", "Pajooh", "Khodadadi", "Naderi"];
        for(let i=6; i<=50; i++) {
            usersData.push({
                name: `${randomNames[getRandomInt(0, randomNames.length-1)]} ${randomLNames[getRandomInt(0, randomLNames.length-1)]}`, 
                phone: `0935${getRandomInt(1000000, 9999999)}`, role: "user",
                province: "Tehran", city: "Tehran", address: `Street ${i}, No. ${i}`
            });
        }

        // 2. Categories (50)
        const catDefs = [
            { title: "Electronics", image: "1.webp", subs: ["Laptops", "Smartphones", "Audio & Headphones", "Cameras", "Wearables"] },
            { title: "Clothing", image: "5.webp", subs: ["Men's Shoes", "Women's Clothing", "Men's Clothing", "Kids Clothing", "Accessories"] },
            { title: "Home Appliances", image: "8.webp", subs: ["Kitchen", "Cleaning", "Heating", "Cooling", "Small Appliances"] },
            { title: "Automotive", image: "12.webp", subs: ["Car Audio", "Car Care", "Replacement Parts", "Tires", "Tools"] },
            { title: "Books", image: "14.webp", subs: ["Fiction", "Non-Fiction", "Children's Books", "Educational", "Comics"] },
            { title: "Beauty", image: "16.webp", subs: ["Makeup", "Skin Care", "Hair Care", "Fragrance", "Bath"] },
            { title: "Sports", image: "18.webp", subs: ["Fitness", "Outdoor", "Team Sports", "Cycling", "Golf"] },
            { title: "Furniture", image: "20.webp", subs: ["Living Room", "Bedroom", "Office", "Dining", "Patio"] }
        ];

        // 3. Brands (50)
        const brandNames = [
            "Apple", "Samsung", "Sony", "Nike", "Adidas", "LG", "Bosch", "Dell", "Asus", "JBL",
            "Lenovo", "HP", "Puma", "Reebok", "Under Armour", "Zara", "H&M", "Gucci", "Rolex", "Panasonic",
            "Philips", "Canon", "Nikon", "Microsoft", "Intel", "AMD", "Acer", "MSI", "Toshiba", "Casio",
            "Seiko", "Yamaha", "Sennheiser", "Bose", "Beats", "GoPro", "DJI", "Garmin", "Fitbit", "Google",
            "Xiaomi", "Oppo", "Vivo", "OnePlus", "Realme", "Nintendo", "Converse", "Vans", "New Balance", "Skechers"
        ];
        
        // 4. Products (50)
        const productDefs = [
            { title: "MacBook Pro M3", brand: "Apple", cat: "Laptops", minP: 1500, maxP: 2500, images: ["11.webp"], desc: "The ultimate pro laptop." },
            { title: "iPhone 15 Pro", brand: "Apple", cat: "Smartphones", minP: 999, maxP: 1199, images: ["13.webp"], desc: "Titanium design." },
            { title: "Galaxy S24 Ultra", brand: "Samsung", cat: "Smartphones", minP: 1199, maxP: 1399, images: ["14.webp"], desc: "Galaxy AI is here." },
            { title: "Bravia XR OLED", brand: "Sony", cat: "Electronics", minP: 2000, maxP: 3000, images: ["15.webp"], desc: "Incredible 4K OLED TV." },
            { title: "Air Max 270", brand: "Nike", cat: "Men's Shoes", minP: 120, maxP: 150, images: ["16.webp"], desc: "Iconic comfort and style." },
            { title: "Ultraboost Light", brand: "Adidas", cat: "Men's Shoes", minP: 180, maxP: 200, images: ["17.webp"], desc: "Lightest Ultraboost ever." },
            { title: "Washing Machine Series 6", brand: "Bosch", cat: "Cleaning", minP: 600, maxP: 800, images: ["18.webp"], desc: "EcoSilence Drive." },
            { title: "InstaView Refrigerator", brand: "LG", cat: "Kitchen", minP: 1500, maxP: 2200, images: ["19.webp"], desc: "Knock twice to see inside." },
            { title: "XPS 15", brand: "Dell", cat: "Laptops", minP: 1400, maxP: 2000, images: ["20.webp"], desc: "Creator edition laptop." },
            { title: "ROG Strix", brand: "Asus", cat: "Laptops", minP: 1300, maxP: 1900, images: ["21.webp"], desc: "Dominating gaming." },
            { title: "Flip 6", brand: "JBL", cat: "Audio & Headphones", minP: 100, maxP: 130, images: ["22.webp"], desc: "Portable waterproof." },
            { title: "WH-1000XM5", brand: "Sony", cat: "Audio & Headphones", minP: 350, maxP: 400, images: ["23.webp"], desc: "Noise cancellation." },
            { title: "AirPods Pro 2", brand: "Apple", cat: "Audio & Headphones", minP: 249, maxP: 249, images: ["24.webp"], desc: "Rich audio." },
            { title: "Galaxy Watch 6", brand: "Samsung", cat: "Wearables", minP: 299, maxP: 349, images: ["25.webp"], desc: "Fitness insights." },
            { title: "Jordan 1 Retro", brand: "Nike", cat: "Men's Shoes", minP: 170, maxP: 250, images: ["26.webp"], desc: "Classic sneakers." },
            { title: "Stan Smith", brand: "Adidas", cat: "Men's Shoes", minP: 90, maxP: 120, images: ["27.webp"], desc: "Timeless tennis shoes." },
            { title: "OLED C3 65\"", brand: "LG", cat: "Electronics", minP: 1600, maxP: 2100, images: ["28.webp"], desc: "Evo panel." },
            { title: "Dishwasher Series 8", brand: "Bosch", cat: "Kitchen", minP: 800, maxP: 1100, images: ["29.webp"], desc: "PerfectDry." },
            { title: "Alienware m18", brand: "Dell", cat: "Laptops", minP: 2200, maxP: 3500, images: ["30.webp"], desc: "Massive 18 inch gaming." },
            { title: "ZenBook 14 OLED", brand: "Asus", cat: "Laptops", minP: 1000, maxP: 1300, images: ["31.webp"], desc: "Thin, light, powerful." },
            { title: "ThinkPad X1 Carbon", brand: "Lenovo", cat: "Laptops", minP: 1200, maxP: 1800, images: ["32.webp"], desc: "Business elite." },
            { title: "Spectre x360", brand: "HP", cat: "Laptops", minP: 1300, maxP: 1600, images: ["33.webp"], desc: "Convertible." },
            { title: "Yoga 9i", brand: "Lenovo", cat: "Laptops", minP: 1100, maxP: 1500, images: ["34.webp"], desc: "Flexible." },
            { title: "MacBook Air M2", brand: "Apple", cat: "Laptops", minP: 999, maxP: 1199, images: ["35.webp"], desc: "Lightweight." },
            { title: "Surface Laptop 5", brand: "Microsoft", cat: "Laptops", minP: 1000, maxP: 1300, images: ["36.webp"], desc: "Sleek." },
            { title: "Pixel 8 Pro", brand: "Google", cat: "Smartphones", minP: 899, maxP: 1099, images: ["37.webp"], desc: "Google AI." },
            { title: "Xperia 1 V", brand: "Sony", cat: "Smartphones", minP: 1199, maxP: 1399, images: ["38.webp"], desc: "Pro camera." },
            { title: "Zenfone 10", brand: "Asus", cat: "Smartphones", minP: 699, maxP: 799, images: ["39.webp"], desc: "Compact." },
            { title: "Xiaomi 13 Pro", brand: "Xiaomi", cat: "Smartphones", minP: 800, maxP: 1000, images: ["40.webp"], desc: "Leica lens." },
            { title: "OnePlus 12", brand: "OnePlus", cat: "Smartphones", minP: 700, maxP: 900, images: ["41.webp"], desc: "Fast." },
            { title: "Air Force 1", brand: "Nike", cat: "Men's Shoes", minP: 100, maxP: 130, images: ["42.webp"], desc: "Classic." },
            { title: "Chuck Taylor", brand: "Converse", cat: "Men's Shoes", minP: 60, maxP: 80, images: ["43.webp"], desc: "All Star." },
            { title: "Old Skool", brand: "Vans", cat: "Men's Shoes", minP: 65, maxP: 85, images: ["44.webp"], desc: "Skate." },
            { title: "574 Core", brand: "New Balance", cat: "Men's Shoes", minP: 80, maxP: 100, images: ["45.webp"], desc: "Comfort." },
            { title: "Classic Leather", brand: "Reebok", cat: "Men's Shoes", minP: 70, maxP: 90, images: ["46.webp"], desc: "Leather." },
            { title: "Lumix GH6", brand: "Panasonic", cat: "Cameras", minP: 2000, maxP: 2500, images: ["47.webp"], desc: "Video king." },
            { title: "EOS R6", brand: "Canon", cat: "Cameras", minP: 2300, maxP: 2800, images: ["48.webp"], desc: "Full frame." },
            { title: "Z8", brand: "Nikon", cat: "Cameras", minP: 3800, maxP: 4200, images: ["49.webp"], desc: "Professional." },
            { title: "Hero 12 Black", brand: "GoPro", cat: "Cameras", minP: 350, maxP: 450, images: ["50.webp"], desc: "Action." },
            { title: "Mavic 3 Pro", brand: "DJI", cat: "Cameras", minP: 2000, maxP: 2500, images: ["1.webp"], desc: "Drone." },
            { title: "QuietComfort 45", brand: "Bose", cat: "Audio & Headphones", minP: 300, maxP: 350, images: ["2.webp"], desc: "Silent." },
            { title: "Momentum 4", brand: "Sennheiser", cat: "Audio & Headphones", minP: 350, maxP: 400, images: ["3.webp"], desc: "Audiophile." },
            { title: "Studio Pro", brand: "Beats", cat: "Audio & Headphones", minP: 300, maxP: 350, images: ["4.webp"], desc: "Bass." },
            { title: "Forerunner 965", brand: "Garmin", cat: "Wearables", minP: 500, maxP: 600, images: ["5.webp"], desc: "Run." },
            { title: "Charge 6", brand: "Fitbit", cat: "Wearables", minP: 150, maxP: 180, images: ["6.webp"], desc: "Track." },
            { title: "Switch OLED", brand: "Nintendo", cat: "Electronics", minP: 300, maxP: 350, images: ["7.webp"], desc: "Play." },
            { title: "PlayStation 5 Slim", brand: "Sony", cat: "Electronics", minP: 450, maxP: 500, images: ["8.webp"], desc: "Gaming." },
            { title: "Xbox Series X", brand: "Microsoft", cat: "Electronics", minP: 450, maxP: 500, images: ["9.webp"], desc: "Power." },
            { title: "G-Shock Mudmaster", brand: "Casio", cat: "Wearables", minP: 300, maxP: 350, images: ["10.webp"], desc: "Tough." },
            { title: "Prospex Diver", brand: "Seiko", cat: "Wearables", minP: 400, maxP: 600, images: ["11.webp"], desc: "Dive." }
        ];

        // 5. Variants (50)
        const colorVariants = ["#000000", "#FFFFFF", "#FF0000", "#0000FF", "#808080", "#FFC0CB", "#FFA500", "#FFFF00", "#008000", "#800080", "#A52A2A", "#00FFFF", "#FF00FF"];
        const sizeVariants = ["Size 6", "Size 7", "Size 8", "Size 9", "Size 10", "Size 11", "Size 12", "Size 13", "Size 14", "XS", "S", "M", "L", "XL", "XXL", "32GB", "64GB", "128GB", "256GB", "512GB", "1TB", "4GB", "8GB", "16GB", "Standard"];

        // --- EXECUTION ---

        // Users & Addresses
        console.log("Creating Users and Addresses...");
        const hashedPassword = await bcrypt.hash("password123", 10);
        const createdUsers = [];
        const createdAddresses = [];
        for (const u of usersData) {
            const user = new User({
                phoneNumber: u.phone, password: hashedPassword, fullName: u.name, role: u.role, isActive: true
            });
            await user.save();
            createdUsers.push(user);
            
            const addr = new Address({
                userId: user._id, title: "Home", description: u.address, city: u.city,
                postalCode: "1436613345", receiverFullName: u.name, province: u.province,
                receiverPhoneNumber: u.phone, plateNumber: "1", lat: 35.7, lng: 51.4
            });
            await addr.save();
            createdAddresses.push(addr);
            
            user.addressIds.push(addr._id);
            await user.save();
        }

        // Categories
        console.log("Creating Categories...");
        const catMap = new Map();
        for (const parent of catDefs) {
            const cat = new Category({ title: parent.title, image: getUniqueImage(parent.image), isPublished: true });
            await cat.save();
            catMap.set(cat.title, cat);
            for (const sub of parent.subs) {
                const subCat = new Category({ title: sub, image: getUniqueImage(), isPublished: true, supCategoryId: cat._id });
                await subCat.save();
                catMap.set(subCat.title, subCat);
                cat.subCategoryIds.push(subCat._id);
            }
            await cat.save();
        }

        // Brands
        console.log("Creating Brands...");
        const brandMap = new Map();
        for (const [index, name] of brandNames.entries()) {
            const b = new Brand({ title: name, image: getUniqueImage(`${(index%50)+1}.webp`), isPublished: true });
            await b.save();
            brandMap.set(name, b);
        }

        // Variants (Base)
        console.log("Creating Base Variants...");
        const variantMap = { color: [], size: [] };
        for (const hex of colorVariants) {
            const v = new Variant({ type: 'color', value: hex });
            await v.save();
            variantMap.color.push(v);
        }
        for (const sz of sizeVariants) {
            const v = new Variant({ type: 'size', value: sz });
            await v.save();
            variantMap.size.push(v);
        }

        // Products & ProductVariants
        console.log("Creating Products and ProductVariants...");
        const createdProducts = [];
        const createdProductVariants = [];
        for (const p of productDefs) {
            const brand = brandMap.get(p.brand);
            let category = catMap.get(p.cat);
            if (!category) category = catMap.get("Electronics"); // Fallback
            if (!brand) continue;
            
            const catIds = [category._id];
            if (category.supCategoryId) catIds.push(category.supCategoryId);

            const prod = new Product({
                title: p.title, description: p.desc, brandId: brand._id, categoryIds: catIds,
                images: p.images.map(img => getUniqueImage(img)), minPrice: p.minP, maxPrice: p.maxP, inStock: true, isPublished: true
            });
            await prod.save();
            createdProducts.push(prod);

            let varsToUse = variantMap.color;
            if (p.cat.includes("Shoes") || p.cat.includes("Clothing") || p.cat.includes("Smartphones") || p.cat.includes("Laptops")) varsToUse = variantMap.size;
            
            const selectedVars = getRandomItems(varsToUse, 2);

            for (const v of selectedVars) {
                const pv = new ProductVariant({
                    productId: prod._id, variantId: v._id, quantity: getRandomInt(10, 100),
                    price: getRandomInt(p.minP, p.maxP), discountPercent: getRandomInt(0, 15)
                });
                await pv.save();
                createdProductVariants.push(pv);

                prod.productVariantIds.push(pv._id);
                prod.variantIds.push(v._id);
                if (!prod.defaultProductVariantId) prod.defaultProductVariantId = pv._id;
            }
            await prod.save();
        }

        // Update maxDiscountPercent for products
        await updateProductsMaxDiscountPercent();

        // Carts & Orders (50)
        console.log("Creating Carts and Orders...");
        for (const u of createdUsers) { // all 50 users
            const addr = createdAddresses.find(a => a.userId.toString() === u._id.toString());
            const pv = createdProductVariants[getRandomInt(0, createdProductVariants.length - 1)];
            const prod = createdProducts.find(p => p._id.toString() === pv.productId.toString());
            
            const cart = new Cart({
                userId: u._id,
                items: [{ productId: prod._id, productVariantId: pv._id, categoryIds: prod.categoryIds, brandId: prod.brandId, cartQuantity: 1 }],
                totalPrice: pv.finalPrice
            });
            await cart.save();
            u.cartId = cart._id;
            await u.save();

            const order = new Order({
                userId: u._id, address: addr,
                items: [{ productId: prod._id, productVariantId: pv, categoryIds: prod.categoryIds, brandId: prod.brandId, cartQuantity: 1 }],
                status: 'pending'
            });
            await order.save();
        }

        // Comments, Tickets, Sliders, Discounts (50 each)
        console.log("Creating Miscellaneous (Comments, Tickets, Sliders, Discounts)...");
        const comments = [];
        const tickets = [];
        const discounts = [];
        const sliders = [];
        
        for(let i=1; i<=50; i++) {
            const u = createdUsers[getRandomInt(0, createdUsers.length-1)];
            const p = createdProducts[getRandomInt(0, createdProducts.length-1)];
            
            comments.push({
                userId: u._id, productId: p._id, content: "Great product, works perfectly! Highly recommended.", rating: getRandomInt(3, 5), isApproved: true
            });
            
            tickets.push({
                userId: u._id, title: `Support Request ${i}`, department: "support", priority: "medium", status: "pending",
                messages: [{ senderId: u._id, content: "Hello, I need help with my account." }]
            });
            
            discounts.push({
                code: `PROMO2026_${i}`, type: "percentage", value: getRandomInt(5, 50),
                endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), isPublished: true
            });
            
            sliders.push({
                title: `Special Offer ${i}`, image: getUniqueImage(), href: `https://example.com/product/${p.slug}`, path: '/', isPublished: true
            });
        }
        
        await Comment.insertMany(comments);
        await Ticket.insertMany(tickets);
        await DiscountCode.insertMany(discounts);
        await Slider.insertMany(sliders);

        console.log("Creating Blogs and BlogComments...");
        const createdBlogs = [];
        for (let i = 1; i <= 10; i++) {
            const author = createdUsers[getRandomInt(0, createdUsers.length - 1)];
            const blog = new Blog({
                title: `Ultimate Guide to E-Commerce SEO Part ${i}`,
                description: `This is the detailed description of blog post number ${i}. It covers everything you need to know about search engine optimization for your online store, including metadata, keywords, structured data, page speed, mobile optimization, and high-quality contents.`,
                summary: `This is a summary of the blog post number ${i}.`,
                image: getUniqueImage(),
                authorId: author._id,
                isPublished: true,
                tags: ["SEO", "E-Commerce", "Marketing", "WebDev"],
            });
            await blog.save();
            createdBlogs.push(blog);
        }

        // Seed some blog comments
        for (const blog of createdBlogs) {
            // Add a comment
            const user1 = createdUsers[getRandomInt(0, createdUsers.length - 1)];
            const comment = new BlogComment({
                userId: user1._id,
                blogId: blog._id,
                content: `Great read! The tips on metadata are extremely useful.`,
                isPublished: true,
                isReply: false
            });
            await comment.save();

            // Add a reply
            const user2 = createdUsers[getRandomInt(0, createdUsers.length - 1)];
            const reply = new BlogComment({
                userId: user2._id,
                blogId: blog._id,
                content: `Agreed, really helped me optimize my page.`,
                isPublished: true,
                isReply: true
            });
            await reply.save();

            comment.replyIds.push(reply._id);
            await comment.save();
        }

        console.log("Database seeded successfully with 50+ data for ALL models, including Blogs and Blog Comments!");
        process.exit(0);
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
};

seed();
