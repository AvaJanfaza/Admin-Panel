const isLogin=(req,res,next)=>{
    if(!req?.role){
        return res.status(401).json({
            success:false,
            message:"you don't have a permission to access this route"
        })
    }
    next()
}
export default isLogin