import jwt from "jsonwebtoken";
import {User} from "../models/userModel.js";

export const isAuth = async (req, res, next) => {
    try{
        const token = req.headers.token;
        if(!token){
            return res.status(401).json({message: "Unauthorized user"});
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET_LOGIN);
        req.user = await User.findById(decoded.id)
        next()
    }catch(error){
        return res.status(500).json({
            message: "Authentication failed",
            error: error.message
        })
    }
} 
export const isAdmin = (req,res,next)=>{
    try{
  
    if(req.user.role!== 'admin'){
        return res.status(403).json({message: "Access denied, admin only"});
    }
    next()
}
    catch(error){
        return res.status(500).json({
            message: "Authentication failed",
            error: error.message
        })
    }
}

