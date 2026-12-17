import mongoose from "mongoose";
const itemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: [true, 'Product ID is required']
    },
    productVariantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ProductVariant',
        required: [true, 'Product Variant ID is required']
    },
    categoryIds: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category ID is required']
        }]
    },
    brandId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Brand',
        required: [true, 'Brand ID is required']
    },
    cartQuantity: {
        type: Number,
        default: 1,
        min: [1, 'Minimum cart quantity is 1']
    }
}, { _id: false })
const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    },
    items: {
        type: [itemSchema],
        default: []
    },
    totalPrice: {
        type: Number,
        default: 0,
        min: [0, 'Total price must be at least 0']
    },
    finalPrice: {
        type: Number,
        default: 0,
        min: [0, 'Final price must be at least 0']
    }
}, { timestamps: true });

// Indexes for Cart
cartSchema.index({ userId: 1 });
cartSchema.index({ createdAt: -1 });

const Cart = mongoose.model('Cart', cartSchema);
export default Cart;