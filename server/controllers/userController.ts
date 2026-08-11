import { Request, Response } from 'express'
import * as Sentry from "@sentry/node";
import { prisma } from '../configs/prisma';

//Get User Credits

export const getUserCredits = async (req: Request, res: Response) =>{ 
    try {

        const { userId } = (req as any).auth?.() ?? {};
        if(!userId) {return res.status(401).json({message: 'Unauthorized'})} 
        
        const user = await prisma.user.upsert({
            where: { id: userId },
            update: {},
            create: {
                id: userId,
                email: '',
                name: '',
                image: '',
            },
        });

        return res.json({ credits: user.credits });

    } catch (error: any) {
        Sentry.captureException(error);
        return res.status(500).json({message: error.code || error.message})
    }
}

export const topUpUserCredits = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).auth?.() ?? {};
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { amount = 1000 } = req.body ?? {};
        const incrementAmount = Number(amount);

        if (!Number.isInteger(incrementAmount) || incrementAmount <= 0) {
            return res.status(400).json({ message: 'Invalid credit amount' });
        }

        const user = await prisma.user.upsert({
            where: { id: userId },
            update: { credits: { increment: incrementAmount } },
            create: {
                id: userId,
                email: '',
                name: '',
                image: '',
                credits: incrementAmount,
            },
        });

        return res.json({ credits: user.credits });
    } catch (error: any) {
        Sentry.captureException(error);
        return res.status(500).json({ message: error.code || error.message });
    }
}

// const get all user projects
export const getAllProject = async (req: Request, res: Response) =>{ 
    try {
        const { userId } = (req as any).auth?.() ?? {};
        if(!userId) {return res.status(401).json({message: 'Unauthorized'})}

        const projects = await prisma.project.findMany({ 
            where: { userId },
            orderBy: { createdAt: 'desc' }
        })
        
        return res.json({projects})

    } catch (error: any) {
        Sentry.captureException(error);
        return res.status(500).json({message: error.code || error.message})
    }
}

//get project by id
export const getProjectById = async (req: Request, res: Response) =>{ 
    try {
        const { userId } = (req as any).auth?.() ?? {};
        if(!userId) {return res.status(401).json({message: 'Unauthorized'})}

        let projectId = req.params.projectId;
        if (Array.isArray(projectId)) projectId = projectId[0];
        if (!projectId) return res.status(400).json({ message: 'projectId required' });

        const project = await prisma.project.findFirst({ 
            where:{ id: projectId, userId },
        })
        if(!project) {return res.status(404).json({message:'project not found'})}
        return res.json({project})
        
    } catch (error: any) {
        Sentry.captureException(error);
        return res.status(500).json({message: error.code || error.message})
    }
}

//publish /unpublish project
export const toggleProjectPublid = async (req: Request, res: Response) =>{ 
    try {
        const { userId } = (req as any).auth?.() ?? {};
        if(!userId) {return res.status(401).json({message: 'Unauthorized'})}

        let projectId = req.params.projectId;
        if (Array.isArray(projectId)) projectId = projectId[0];
        if (!projectId) return res.status(400).json({ message: 'projectId required' });

        const project = await prisma.project.findFirst({ 
            where:{ id: projectId, userId }
        })
        if(!project) {return res.status(404).json({message:'project not found'})}

        if(!project?.generatedImage && !project?.generatedVideo){
            return res.status(400).json({message: 'image or video not generated'})
        }

        const updated = await prisma.project.update({
            where:{id: projectId as string},
            data: {isPublished: !project.isPublished}
        })

        return res.json({project: updated})

    } catch (error: any) {
        Sentry.captureException(error);
        return res.status(500).json({message: error.code || error.message})
    }
}
















