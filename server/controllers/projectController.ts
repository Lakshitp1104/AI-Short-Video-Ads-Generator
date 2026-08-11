import { Request, Response } from "express";
import * as Sentry from "@sentry/node";
import { prisma } from "../configs/prisma";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import axios from "axios";

async function uploadFilesToCloudinary(files: any[]): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    const filePath = file.path ?? file.tempFilePath ?? file.filename ?? null;
    if (!filePath) continue;
    const result = await cloudinary.uploader.upload(filePath, { resource_type: "image" });
    if (result?.secure_url) urls.push(result.secure_url);
  }
  return urls;
}

export const createProject = async (req: Request, res: Response) => {
  try {
    const { userId } = (req as any).auth?.() ?? {};
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const {
      name = "New Project",
      productName,
      productDescription,
      userPrompt,
      aspectRatio,
      targetLength = 5,
    } = req.body ?? {};

    const files = Array.isArray(req.files)
      ? req.files
      : req.files && typeof req.files === "object"
      ? Object.values(req.files as Record<string, any>)
      : [];

    if (files.length < 2 || !productName) {
      return res.status(400).json({ message: "please upload at least 2 images and provide productName" });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.credits < 5) return res.status(403).json({ message: "Insufficient credits" });

    // deduct credits
    await prisma.user.update({ where: { id: userId }, data: { credits: { decrement: 5 } } });

    // upload images
    const uploadedUrls = await uploadFilesToCloudinary(files as any[]);

    const project = await prisma.project.create({
      data: {
        name,
        productName,
        productDescription: productDescription ?? "",
        userPrompt: userPrompt ?? "",
        aspectRatio: aspectRatio ?? "9:16",
        targetLength: Number(targetLength) || 5,
        uploadedImages: uploadedUrls,
        generatedImage: "",
        generatedVideo: "",
        isGenerating: false,
        userId,
      },
    });

    return res.status(201).json({
      project,
      projectId: project.id,
      message: "Project created successfully",
    });
  } catch (error: any) {
    Sentry.captureException(error);
    return res.status(500).json({ message: error?.message ?? "Failed to create project" });
  }
};

export const createVideo = async (req: Request, res: Response) => {
  try {
    const { userId } = (req as any).auth?.() ?? {};
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const projectIdParam = req.params.projectId ?? req.body.projectId;
    const projectId = Array.isArray(projectIdParam) ? projectIdParam[0] : projectIdParam;
    if (!projectId) return res.status(400).json({ message: "projectId required" });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.credits < 10) return res.status(403).json({ message: "Insufficient credits" });

    // deduct credits
    await prisma.user.update({ where: { id: userId }, data: { credits: { decrement: 10 } } });

    const project = await prisma.project.findFirst({ where: { id: projectId as string, userId } });
    if (!project) return res.status(404).json({ message: "project not found" });

    const { generatedVideo } = req.body ?? {};

    const updated = await prisma.project.update({
      where: { id: projectId as string },
      data: {
        generatedVideo: generatedVideo ?? project.generatedVideo,
        isGenerating: generatedVideo ? false : true,
      },
    });

    return res.json({ project: updated, message: "Video generation started", videoUrl: updated.generatedVideo });
  } catch (error: any) {
    Sentry.captureException(error);
    return res.status(500).json({ message: error?.message ?? "Failed to update project video" });
  }
};

export const getAllPublishedProject = async (req: Request, res: Response) => {
  try {
    const projects = await prisma.project.findMany({ where: { isPublished: true }, orderBy: { createdAt: "desc" } });
    return res.json({ projects });
  } catch (error: any) {
    Sentry.captureException(error);
    return res.status(500).json({ message: error?.message ?? "Failed to fetch projects" });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const { userId } = (req as any).auth?.() ?? {};
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    let projectId = req.params.projectId;
    if (Array.isArray(projectId)) projectId = projectId[0];
    if (!projectId) return res.status(400).json({ message: "projectId required" });

    const project = await prisma.project.findFirst({ where: { id: projectId as string, userId } });
    if (!project) return res.status(404).json({ message: "project not found" });

    await prisma.project.delete({ where: { id: projectId as string } });
    return res.sendStatus(204);
  } catch (error: any) {
    Sentry.captureException(error);
    return res.status(500).json({ message: error?.message ?? "Failed to delete project" });
  }
};
