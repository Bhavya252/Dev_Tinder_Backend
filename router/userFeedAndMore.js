import express from "express";
import authVerify from "../middleware/auth.js";

import User from "../model/User.js";
import ConnectionRequest from "../model/ConnectionRequest.js";
import Match from "../model/Match.js";

const router = express.Router();

const USER_SAFE_DATA = "firstName lastName photoUrl age gender about skills";

router.get("/feed",authVerify,async(req,res)=>{
    try{

        const login_user = req.user;

        const page = parseInt(req.query.page) || 1;
        let limit = parseInt(req.query.limit) || 10;

        limit = limit > 50 ? 50 : limit;
        const skip = (page - 1) * limit;

        const swipe = await ConnectionRequest.find({
            fromUserId: login_user._id
        })

        const swipedUserIds = swipe.map((s)=>s.toUserId);

        const feedUsers = await User.find({
            _id:{$nin:[...swipedUserIds,login_user._id]}
        }).select(USER_SAFE_DATA)
        .skip(skip)
        .limit(limit)
        ;

        res.status(200).json(feedUsers);


    }
    catch(err){
        res.status(500).json({message:`Server error ${err.message}`})
    }
})

router.get("/matches",authVerify,async(req,res)=>{
    try{

        const login_user = req.user;

        const matches = await Match.find({
            users:login_user._id
        }).populate("users", USER_SAFE_DATA);

        const data = matches.map((match)=>{
            const otherUser = match.users.find((user)=> user._id.toString() !==login_user._id.toString());

            return otherUser;
        })

        res.status(200).json(data);

    }
    catch(err){
        res.status(500).json({message:`Server error ${err.message}`})
    }
})



export default router;

