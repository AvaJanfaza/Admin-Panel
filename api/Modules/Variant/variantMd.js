import mongoose from "mongoose";
const variantSchema = new mongoose.Schema({
    type:{
        type:String,
        required:[true,'Variant type is required'],
        enum:['color','size']
    },
    value:{
        type:String,
        required:[true,'Variant value is required']
    }
},{timestamps:true});

// Indexes for Variant
variantSchema.index({ type: 1 });
variantSchema.index({ value: 1 });
variantSchema.index({ type: 1, value: 1 });

const Variant = mongoose.model('Variant',variantSchema);
export default Variant;