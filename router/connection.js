import express from "express";
import authVerify from "../middleware/auth.js";
import ConnectionRequest from "../model/ConnectionRequest.js";
import Match from "../model/Match.js";


const router = express.Router();

router.post("/swipe/left/:touserId",authVerify,async(req,res)=>{
    try{

        const login_user = req.user;
        const to_user_id = req.params.touserId;

        const existingSwipe = await ConnectionRequest.findOne({
            fromUserId: login_user._id,
            toUserId: to_user_id
        });

        if(existingSwipe){
           return res.status(400).json({message:"You have already swiped on this user"});
        }



        const newSwipe = new ConnectionRequest({
            fromUserId: login_user._id,
            toUserId: to_user_id,
            status:"ignored"
        });
        
        newSwipe.save();
        res.status(200).json({
            matched : false,
            message:"You have successfully ignored  the user"});

    }catch(err){
        res.status(500).json({message:`Server error ${err.message}`})
    }

})

router.post("/swipe/right/:touserId",authVerify,async(req,res)=>{
    try{
        const login_user = req.user;
        const to_user_id = req.params.touserId;

        const existingSwipe = await ConnectionRequest.findOne({
            fromUserId: login_user._id,
            toUserId: to_user_id
        });

        if(existingSwipe){
             return res.status(400).json({message:"You have already swiped on this user"});
        }

        const newSwipe = new ConnectionRequest({
            fromUserId: login_user._id,
            toUserId: to_user_id,
            status:"interested"
        });
        await newSwipe.save();


        const reverseSwipe = await ConnectionRequest.findOne({
            fromUserId: to_user_id,
            toUserId: login_user._id,
            status:"interested"
        });

        if(reverseSwipe){
            const exisitingMatch = await Match.findOne({
                users:{
                    $all:[login_user._id,to_user_id]
                }
            })

            if(!exisitingMatch){
                const newMatch = new Match({
                    users:[login_user._id,to_user_id]
                })
                await newMatch.save();
            }

            return res.status(200).json({
                matched: true,
                message:"It's a match!"});
        }
        res.status(200).json({
            matched: false,
            message:"You have successfully swiped right on the user"
        });
    }
    catch(err){
        res.status(500).json({message:`Server error ${err.message}`})
    }
})

export default router;