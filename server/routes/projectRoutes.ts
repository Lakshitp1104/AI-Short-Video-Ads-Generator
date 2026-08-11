import express from 'express';
import { createProject, createVideo, deleteProject, getAllPublishedProject } from '../controllers/projectController.js';
import { protect } from '../middleware/auth';
// removed unused import getAllProject
import upload from '../configs/multer.js';

const projectRouter = express.Router()

projectRouter.post('/create', protect, upload.array('images',2), createProject)
projectRouter.post('/video', protect, createVideo)
projectRouter.get('/published', getAllPublishedProject)
projectRouter.delete('/:projectId', protect ,deleteProject)

export default projectRouter