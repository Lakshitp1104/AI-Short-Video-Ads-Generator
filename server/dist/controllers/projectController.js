"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProject = exports.getAllPublishedProject = exports.createVideo = exports.createProject = void 0;
const Sentry = __importStar(require("@sentry/node"));
const prisma_1 = require("../configs/prisma");
const cloudinary_1 = require("cloudinary");
async function uploadFilesToCloudinary(files) {
    const urls = [];
    for (const file of files) {
        const filePath = file.path ?? file.tempFilePath ?? file.filename ?? null;
        if (!filePath)
            continue;
        const result = await cloudinary_1.v2.uploader.upload(filePath, { resource_type: "image" });
        if (result?.secure_url)
            urls.push(result.secure_url);
    }
    return urls;
}
const createProject = async (req, res) => {
    try {
        const { userId } = req.auth?.() ?? {};
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const { name = "New Project", productName, productDescription, userPrompt, aspectRatio, targetLength = 5, } = req.body ?? {};
        const files = Array.isArray(req.files)
            ? req.files
            : req.files && typeof req.files === "object"
                ? Object.values(req.files)
                : [];
        if (files.length < 2 || !productName) {
            return res.status(400).json({ message: "please upload at least 2 images and provide productName" });
        }
        const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user || user.credits < 5)
            return res.status(403).json({ message: "Insufficient credits" });
        // deduct credits
        await prisma_1.prisma.user.update({ where: { id: userId }, data: { credits: { decrement: 5 } } });
        // upload images
        const uploadedUrls = await uploadFilesToCloudinary(files);
        const project = await prisma_1.prisma.project.create({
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
        return res.status(201).json({ project });
    }
    catch (error) {
        Sentry.captureException(error);
        return res.status(500).json({ message: error?.message ?? "Failed to create project" });
    }
};
exports.createProject = createProject;
const createVideo = async (req, res) => {
    try {
        const { userId } = req.auth?.() ?? {};
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const projectIdParam = req.params.projectId ?? req.body.projectId;
        const projectId = Array.isArray(projectIdParam) ? projectIdParam[0] : projectIdParam;
        if (!projectId)
            return res.status(400).json({ message: "projectId required" });
        const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user || user.credits < 10)
            return res.status(403).json({ message: "Insufficient credits" });
        // deduct credits
        await prisma_1.prisma.user.update({ where: { id: userId }, data: { credits: { decrement: 10 } } });
        const project = await prisma_1.prisma.project.findFirst({ where: { id: projectId, userId } });
        if (!project)
            return res.status(404).json({ message: "project not found" });
        // Accept generated video URL in body (or integrate AI generation here)
        const { generatedVideo } = req.body ?? {};
        if (!generatedVideo)
            return res.status(400).json({ message: "generatedVideo is required" });
        const updated = await prisma_1.prisma.project.update({ where: { id: projectId }, data: { generatedVideo, isGenerating: false } });
        return res.json({ project: updated });
    }
    catch (error) {
        Sentry.captureException(error);
        return res.status(500).json({ message: error?.message ?? "Failed to update project video" });
    }
};
exports.createVideo = createVideo;
const getAllPublishedProject = async (req, res) => {
    try {
        const projects = await prisma_1.prisma.project.findMany({ where: { isPublished: true }, orderBy: { createdAt: "desc" } });
        return res.json({ projects });
    }
    catch (error) {
        Sentry.captureException(error);
        return res.status(500).json({ message: error?.message ?? "Failed to fetch projects" });
    }
};
exports.getAllPublishedProject = getAllPublishedProject;
const deleteProject = async (req, res) => {
    try {
        const { userId } = req.auth?.() ?? {};
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        let projectId = req.params.projectId;
        if (Array.isArray(projectId))
            projectId = projectId[0];
        if (!projectId)
            return res.status(400).json({ message: "projectId required" });
        const project = await prisma_1.prisma.project.findFirst({ where: { id: projectId, userId } });
        if (!project)
            return res.status(404).json({ message: "project not found" });
        await prisma_1.prisma.project.delete({ where: { id: projectId } });
        return res.sendStatus(204);
    }
    catch (error) {
        Sentry.captureException(error);
        return res.status(500).json({ message: error?.message ?? "Failed to delete project" });
    }
};
exports.deleteProject = deleteProject;
