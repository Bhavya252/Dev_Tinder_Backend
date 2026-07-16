import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../model/User.js";

const router = express.Router();

router.post("/signUp",async(req,res)=>{
    try{
        const {firstName ,lastName,email,password,age,gender,skills,about,photoUrl} = req.body;

        const existingUser = await User.findOne({email});
        if(existingUser){
            res.status(400).json({message : "User already exists"});
            return;
        }

        const user = new User({
            firstName,
            lastName,
            email,
            password,
            age,
            gender,
            skills,
            about,
            photoUrl
        });

        await user.save();
       const token = user.getJWT();
        res
        .cookie("token",token)
        .status(201)
        .json({message:"User created successfully", data: user});

    }
    catch(err){
        res.status(500).json({message:`Server error: ${err.message}`})
    }
});

router.post("/login",async(req,res)=>{
    try{

        const {email,password} = req.body;

        const user = await User.findOne({email}).select("+password");
        if(!user){
            res.status(400).json({message:"Invalid credentials"});
            return;
        }
        const isMatch = await bcrypt.compare(password,user.password);
        if(!isMatch){
            res.status(400).json({message:"Invalid credentials"});
            return;
        }
        const token = user.getJWT();
        res
        .cookie("token",token)
        .status(200)
        .json({message:`${user.firstName} Logged in successfully`, data: user});

    }
    catch(err){
        res.status(500).json({message:`Server error: ${err.message}`})
    }
})

router.post("/logout",(req,res)=>{
    res
    .clearCookie("token")
    .status(200)
    .json({message:"Logged out successfully"});
})

export default router;