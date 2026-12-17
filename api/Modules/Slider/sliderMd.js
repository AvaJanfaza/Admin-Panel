import mongoose from "mongoose";
const sliderSchema = new mongoose.Schema({
    image:{
        type:String,
        required:[true,'Slider image is required']
    },
    title:{
        type:String,
        required:[true,'Slider title is required'],
        trim:true,
        maxlength:[100,'Slider title must be less than 100 characters']
    },
    href:{
        type:String,
        required:[true,'Slider href is required'],
        trim:true,
        match:[/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()!@:%_\+.~#?&\/\/=]*)/,'Please fill a valid URL']
    },
    path:{
        type:String,
        required:[true,'Slider path is required'],
        trim:true,
        default:'/'
    },
    isPublished:{
        type:Boolean,
        default:false
    }
},{timestamps:true});

// Indexes for Slider
sliderSchema.index({ isPublished: 1 });
sliderSchema.index({ createdAt: -1 });

const Slider = mongoose.model('Slider',sliderSchema);
export default Slider;