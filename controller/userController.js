import { User } from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import sendMail from "../middleware/sendMail.js";
import { response } from "express";
import tryCatch from '../middleware/tryCatch.js'

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    console.log(req.body);
    // Validate input
    if (
      !name ||
      !email ||
      !password ||
      name.trim() === "" ||
      email.trim() === "" ||
      password.trim() === ""
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashPassword = await bcrypt.hash(password, 10);
      user = {
        name,
        email,
        password: hashPassword,
      }
    const otp = Math.floor(100000 + Math.random() * 900000);


    const activationToken = jwt.sign(
      {
        user,
        otp
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const data = {
      name,
      otp
    };
    sendMail(email, `E-learing`, data);
    res.status(201);
    res.json({ message: "otp send successfully",activationToken });
  } catch (error) {
    console.error("Error in registerUser:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// export const login = async (req, res) => {
//   const { email, password } = req.body;

//   // Check if email or password is missing
//   if (!email || !password) {
//     return res
//       .status(400)
//       .json({ message: "Please fill in email and password" });
//   }

//   try {
//     // Find the user by email
//     const user = await User.findOne({ email });

//     //  If user not found
//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     //  Compare the password
//     const isMatch = await bcrypt.compare(password, user.password);

//     if (isMatch) {
//       await user.save();
//       console.log("OTP generated and saved:", otp);
//       res.status(200).json({ message: "Login successful", user });
//     } else {
//       return res.status(401).json({ message: "Invalid email or password" });
//     }
//   } catch (error) {
//     console.error("Login error:", error);
//     res.status(500).json({ message: "Server error", error: error.message });
//   }
// };

export const verifiedUser = tryCatch(async (req, res) => {

  const { activationToken,otp } = req.body;
  // console.log("activationToken:", activationToken);
  const verify = jwt.verify(
    activationToken,
    process.env.JWT_SECRET
  );
  console.log(verify)
  if(!verify){
    return res.status(400).json({ message: "otp expired" });
  }
  if(verify.otp!==otp){
    return res.status(400).json({ message: "Invalid OTP" });
  }
  await User.create({
    name: verify.user.name,
    email: verify.user.email,
    password: verify.user.password
  })
  res.status(201).json({ message: "User registered successfully" });
})

export const  loginUser = tryCatch(async (req, res) => {

  const { email, password } = req.body;
  // Check if email or password is missing
  if (!email || !password) {
    return res.status(400).json({ message: "Please fill in email and password" });
  }
  // Find the user by email
  const user = await User.findOne({ email });
  if(!user){
    return res.status(404).json({ message: "User not found" });
  }
  // Compare the password
  const isMatch = await bcrypt.compare(password, user.password);
  if(!isMatch){
    return res.status(401).json({ message: "Invalid email or password" });
  }
  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET_LOGIN,
    { expiresIn: "30d" }
  );
  res.json({
    message: `Welcome back ${user.name}`,
    user,
    token
  })
})

export const myProfile = tryCatch(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({
    user
  })
})