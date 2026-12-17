import mongoose from "mongoose";
const userIdUsedSchema = new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User ID is required"],
    },
    count:{
        type: Number,
        default: 1,
        min: [1, "Count must be at least 1"],
    }
})
const discountCodeSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, "Discount code is required"],
        unique: [true, "Discount code must be unique"],
        trim: true,
        uppercase: true,
    },
    type:{
        type: String,
        required: [true, "Discount type is required"],
        enum: ["percentage", "fixed"],

    },
    value: {
        type: Number,
        required: [true, "Discount value is required"],
        min: [0, "Discount value must be at least 0"],
    },
    minPrice:{
        type: Number,
    },
    maxPrice:{
        type: Number,
    },
    startDate: {
        type: Date,
    },
    endDate: {
        type: Date,
        validate: {
            validator: function(value) {
                if(this.startDate && value) {
                    return value > this.startDate;
                }
                return true;
            },
            message: "End date must be greater than start date"
        }
    },
    freeShipping: {
        type: Boolean,
        default: false,
    },
    userIdUsed:{
        type: [userIdUsedSchema],
        default: [],
    },
    maxUsage: {
        type: Number,
        default: 0,
        min: [0, "Max usage must be at least 0"],
    },
    isPublished:{
        type: Boolean,
        default: false,
    }
},{ timestamps: true });

discountCodeSchema.index({ code: 1 });
discountCodeSchema.index({ isPublished: 1 });
discountCodeSchema.index({ startDate: 1, endDate: 1 });
discountCodeSchema.index({ isPublished: 1, startDate: 1, endDate: 1 });
discountCodeSchema.index({ createdAt: -1 });

const DiscountCode = mongoose.model("DiscountCode", discountCodeSchema);
export default DiscountCode;