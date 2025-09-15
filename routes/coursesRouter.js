import express from "express";
import {getAllCourses,getSingleCourse,fetchLectures,fetchLecture,getMyCourses, checkout, paymentVerification} from "../controller/coursesController.js";
import { isAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/course/all",getAllCourses)
router.get("/course/:id", getSingleCourse);
router.get("/lectures/:id",isAuth, fetchLectures)
router.get("/lecture/:id",isAuth, fetchLecture)
router.get("/mycourse",isAuth,getMyCourses)
router.post("/course/checkout/:id", isAuth,checkout)
router.post("/paymentverification/:id", isAuth,paymentVerification)


export default router;