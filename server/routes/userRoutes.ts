import express from 'express';
import { getAllProject, getProjectById, getUserCredits, toggleProjectPublid, topUpUserCredits } from '../controllers/userController';
import { protect } from '../middleware/auth';


const userRouter = express.Router();

userRouter.get('/credits', protect, getUserCredits)
userRouter.post('/credits/add', protect, topUpUserCredits)
userRouter.get('/project', protect, getAllProject)
userRouter.get('/project/:projectId', protect, getProjectById)
userRouter.get('/publish/:projectId', protect, toggleProjectPublid)

export default userRouter;