import mongoose from "mongoose";
import app from "./app.js";
import dotenv from "dotenv";
dotenv.config()
const PORT=process.env.PORT || 5001
mongoose.connect(process.env.DATA_BASE).then(()=>{
    console.log('DATA BASE CONNECTED')
}).catch(err=>{
    console.log(err)
})
app.listen(PORT,()=>{
    console.log('SERVER IS RUNNING')
})