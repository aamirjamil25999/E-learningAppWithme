import express from "express";
import { isAuth, isAdmin } from "../middleware/auth.js";
import { addLecture, createCourses,deleteLecture , deleteCourse, getAllstats} from "../controller/adminController.js";
import  {fileUploads}  from "../middleware/multer.js";


const router = express.Router();


router.post('/course/new', isAuth, isAdmin, fileUploads, createCourses);
router.post('/course/:id', isAuth, isAdmin, fileUploads, addLecture);
router.delete('/lecture/:id', isAuth, isAdmin, deleteLecture);
router.delete('/course/:id', isAuth, isAdmin, deleteCourse);
router.get('/stats',isAuth,isAdmin,getAllstats)

export default router;

