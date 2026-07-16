import jwt from "jsonwebtoken";
import User from "../model/User.js";

const authVerify = async(req,res,next )=>{
    try{
        const {token} = req.cookies;
        if(!token){
            return res.status(401).json({message:"Unauthorized"});
        }

        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);
        if(!user){
            return res.status(401).json({message:"Unauthorized"});
        }
        req.user = user;
        next();


    }
    catch(err){
        res.status(401).json({message:"Unauthorized"});
    }

}
export default authVerify;