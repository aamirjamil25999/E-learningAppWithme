import express from "express";
import  {loginUser, myProfile, registerUser, verifiedUser} from '../controller/userController.js';
import {isAuth} from "../middleware/auth.js";

const router = express.Router();

router.post("/user/register", registerUser); 
router.post("/user/verify", verifiedUser); 
router.get("/user/login", loginUser); 
router.get("/user/me", isAuth, myProfile); 

export default router;
