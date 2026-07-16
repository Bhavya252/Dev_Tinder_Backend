import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "./model/User.js"; 

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const response = await fetch(
  "https://randomuser.me/api/?results=50"
);

const data = await response.json();

const hashedPassword = await bcrypt.hash(
  "DevTinder@123",
  10
);

const users = data.results.map((user) => ({
  firstName: user.name.first,
  lastName: user.name.last,
  email: user.email,
  password: hashedPassword,
  age: user.dob.age,
  gender: user.gender === "male"
    ? "Male"
    : "Female",
  photoUrl: user.picture.large,
  skills: ["React", "NodeJS", "MongoDB"],
  about: "Looking to connect with developers."
}));

await User.insertMany(users);

console.log("50 users created successfully");

process.exit();