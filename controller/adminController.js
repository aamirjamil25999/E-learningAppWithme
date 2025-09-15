import TryCatch from "../middleware/tryCatch.js";
import { Courses } from "../models/Courses.js";
import { Lecture } from "../models/lecture.js";
import {rm} from "fs";
import fs from "fs";
import { promisify } from "util";
import { User } from "../models/userModel.js";

export const createCourses = TryCatch(async (req, res) => {
  const { title, description, category, duration, createdBy, price } = req.body;
  const image = req.file
  console.log(image)
  await Courses.create({
    title,
    description,
    category,
    duration,
    createdBy,
    price,
    image: req.file.path
  });
  res.status(201).json({
    message: "Course created successfully"
  })
});

export const addLecture = TryCatch(async (req, res) => {
    const course = await Courses.findById(req.params.id);
    if(!course){
        return res.status(404).json({ message: "Course not found" });
    }
    const { title, description } = req.body;
    const file = req.file;

    const lecture = await Lecture.create({
        title,
        description,
        video: file?.path,
        course: course._id,
    })
    res.status(201).json({
        message: "Lecture added successfully",
        lecture
    })
})


export const deleteLecture = TryCatch(async (req, res) => {
  const dltLecture = await Lecture.findById(req.params.id);
  rm(dltLecture.video,()=>{
    console.log("video delete")
  })
  await dltLecture.deleteOne();
  res.json({
    message: "Lecture deleted successfully",
    dltLecture
  })
})

const unLinkAsync = promisify(fs.unlink);

export const deleteCourse = TryCatch(async (req, res) => {
  const course = await Courses.findById(req.params.id)
  const Lectures = await Lecture.find({ course: course._id });
  await Promise.all(
    Lectures.map(async (lecture) => {
    await unLinkAsync(lecture.video)
    console.log("vdo deleted")
  }))
  rm(course.image,()=>{
    console.log("image delete")
  })
  await Lecture.find({course:req.params.id}).deleteMany()
  await course.deleteOne()
  await User.updateMany({},{$pull: { subscripstions: req.params.id }})
  res.json({
    message : "Course deleted successfully",
  })
})

export const getAllstats = TryCatch(async (req, res) => {
  const totalCourse = (await Courses.find()).length;
  const totalLectures = (await Lecture.find()).length;
  const totalUsers = (await User.find()).length;

  const stats = {
    totalCourse,
    totalLectures,
    totalUsers
  };

  res.json({
    stats,
    message: "Statistics fetched successfully"
  })

})