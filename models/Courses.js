import mongoose from "mongoose";
import { Schema } from "mongoose";

const courseSchema = new Schema({
    title:{
        type: String,
        required: true
    },
    description: {
        type : String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
        required: true,
    },
    createdBy: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

export const Courses = mongoose.model("Course", courseSchema);