import TryCatch from "../middleware/tryCatch.js";
import { Courses } from "../models/Courses.js";
import { Lecture } from "../models/lecture.js";
import { User } from "../models/userModel.js";
import { instance } from "../index.js";
import crypto from "crypto";
import { Payment } from "../models/paymentModel.js";


export const getAllCourses = TryCatch(async (req, res) => {
    const allCourse = await Courses.find();
    res.status(200).json({
        message: "Courses fetched successfully",
        allCourse
    });
})

export const getSingleCourse = TryCatch(async (req, res) => {
    const singleCourse = await Courses.findById(req.params.id)
    if (!singleCourse) {
        return res.status(404).json({ message: "Course not found" });
    }
    res.status(200).json({
        message: "Course fetched successfully",
        singleCourse
    });
})

export const fetchLectures = TryCatch(async (req, res) => {
    const courseLectures = await Lecture.find({course: req.params.id})

    const user = await User.findById(req.user._id)

    if (user.role ==="admin"){
        return res.json({
            courseLectures
        })

    }

    if(!user.subscripstions.includes(req.params.id)){
        return res.json({ message: "You have not subscribed the course" });
    }
    res.json({
        courseLectures
    })
})

export const fetchLecture = TryCatch(async (req, res) => {
    const courseLecture = await Lecture.findById(req.params.id)
    console.log(courseLecture)

    const user = await User.findById(req.user._id)

    if (user.role ==="admin"){
        return res.json({
            courseLecture
        })

    }

    if(!user.subscripstions.includes(req.params.id)){
        return res.json({ message: "You have not subscribed the course" });
    }
    res.json({
        courseLecture
    })
})

export const getMyCourses = TryCatch(async (req, res) => {
    const courses = await Courses.find({ _id: req.user._id });
    res.json({
        courses
    })
})

export const checkout = TryCatch(async (req, res) => {
    const user = await User.find(req.user._id)
    const course = await Courses.findById(req.params.id)
    if(user.subscripstions.includes(course._id)){
        return res.json({
            message: "You have already subscribed to this course"
        })
    }

    const options = {
        amount : Number(course.price * 100),
        currency : "INR",
    };
    
    const order = await instance.orders.create(options);
    res.status(201).json({
        success: true,
        order,
        course,
    })
})

export const paymentVerification = TryCatch(async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;
    if(isAuthentic){
        await Payment.create({
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        });

        const user = await User.findById(req.user._id)
        const course = await Courses.findById(req.params.id)
        user.subscripstions.push(course._id);
        await user.save();
        res.status(200).json({
            message: "Payment successful",
            course,
        })

        res.status(200).json({
            message: "Payment verification successful",
        });

    }else{
        return res.status(400).json({
            message: "Payment verification failed",
        });
    }


})