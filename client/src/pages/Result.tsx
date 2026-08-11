import { useEffect, useState } from "react";
import type { Project } from "../types";

import { Loader2Icon, RefreshCcwIcon } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth, useUser } from "@clerk/react";
import toast from "react-hot-toast";
import axios from "axios";

const Result = () => {
  const { projectId } = useParams<{ projectId: string }>();

  const { getToken } = useAuth();
  const { user, isLoaded } = useUser();

  const navigate = useNavigate();

  const [project, setProjectData] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch project data
  const fetchProjectData = async () => {
    if (!projectId) {
      toast.error("Project ID is missing");
      setLoading(false);
      return;
    }

    try {
      const token = await getToken();

      if (!token) {
        toast.error("Authentication failed");
        return;
      }

      const { data } = await axios.get(
        `${import.meta.env.VITE_BASEURL}/api/user/project/${projectId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProjectData(data.project);
      setIsGenerating(data.project?.isGenerating ?? false);
    } catch (error: any) {
      console.error("Fetch project error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch project"
      );
    } finally {
      setLoading(false);
    }
  };

  // Generate video
  const handleGenerateVideo = async () => {
    if (!projectId) {
      toast.error("Project ID is missing");
      return;
    }

    try {
      setIsGenerating(true);

      const token = await getToken();

      if (!token) {
        toast.error("Authentication failed. Please login again.");
        return;
      }

      await axios.post(
        `${import.meta.env.VITE_BASEURL}/api/project/video`,
        { projectId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await fetchProjectData();
      toast.success("Video generation started");
    } catch (error: any) {
      console.error("Generate video error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to generate video"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Check authentication and fetch project
  useEffect(() => {
    if (!isLoaded) return;

    if (!user) {
      navigate("/");
      return;
    }

    if (!projectId) {
      toast.error("Project not found");
      navigate("/My-generation");
      return;
    }

    fetchProjectData();
  }, [isLoaded, user, projectId]);

  // Poll project status every 10 seconds while generating
  useEffect(() => {
    if (!user || !isGenerating || !projectId) {
      return;
    }

    const interval = setInterval(() => {
      fetchProjectData();
    }, 10000);

    return () => clearInterval(interval);
  }, [user, isGenerating, projectId]);

  // Loading screen
  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader2Icon className="animate-spin text-indigo-500 h-9 w-9" />
      </div>
    );
  }

  // Project not found
  if (!project) {
    return (
      <div className="min-h-screen text-white p-6 md:mt-20">
        <div className="max-w-4xl mx-auto text-center py-20">
          <h1 className="text-3xl font-semibold mb-4">
            Result not found
          </h1>

          <p className="text-gray-400 mb-8">
            We could not find the selected generation. Try again from My
            Generations or create a new one.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/My-generation"
              className="btn-secondary px-6 py-3 rounded-md"
            >
              Back to My Generations
            </Link>

            <Link
              to="/generate"
              className="btn-secondary px-6 py-3 rounded-md"
            >
              New Generation
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white p-6 md:mt-20">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-medium">
              Generation Result
            </h1>

            <p className="text-gray-400 mt-2">
              Review the generated result and source assets for this project.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/generate"
              className="btn-secondary text-sm flex items-center gap-2 px-4 py-2 rounded-md"
            >
              <RefreshCcwIcon className="w-4 h-4" />
              <span>New Generation</span>
            </Link>

            <Link
              to="/My-generation"
              className="btn-secondary text-sm flex items-center gap-2 px-4 py-2 rounded-md"
            >
              <span>My Generations</span>
            </Link>
          </div>
        </header>

        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
          {/* Main */}
          <main className="space-y-6">
            {/* Generated Result */}
            <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
              {project.generatedVideo ? (
                <video
                  src={project.generatedVideo}
                  controls
                  loop
                  muted
                  playsInline
                  className="w-full max-h-[520px] object-cover bg-black"
                />
              ) : project.generatedImage ? (
                <img
                  src={project.generatedImage}
                  alt={project.productName}
                  className="w-full max-h-[520px] object-cover"
                />
              ) : (
                <div className="h-[400px] flex flex-col items-center justify-center text-gray-400">
                  {isGenerating ? (
                    <>
                      <Loader2Icon className="animate-spin h-10 w-10 mb-4 text-indigo-500" />
                      <p>Generating your result...</p>
                    </>
                  ) : (
                    <p>No generated result available yet.</p>
                  )}
                </div>
              )}
            </div>

            {/* Project Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                <h2 className="text-lg font-semibold mb-3">
                  Project details
                </h2>

                <p className="text-gray-400 mb-1">
                  Product name
                </p>

                <p className="text-white font-medium">
                  {project.productName}
                </p>

                {project.productDescription && (
                  <>
                    <p className="text-gray-400 mt-4 mb-1">
                      Description
                    </p>

                    <p className="text-white">
                      {project.productDescription}
                    </p>
                  </>
                )}
              </div>

              {/* Generation Info */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                <h2 className="text-lg font-semibold mb-3">
                  Generation info
                </h2>

                <div className="space-y-2 text-sm text-gray-300">
                  <div>
                    <span className="text-gray-400">
                      Aspect ratio:
                    </span>{" "}
                    {project.aspectRatio}
                  </div>

                  <div>
                    <span className="text-gray-400">
                      Length:
                    </span>{" "}
                    {project.targetLength ?? "N/A"} seconds
                  </div>

                  <div>
                    <span className="text-gray-400">
                      Status:
                    </span>{" "}
                    {project.isGenerating
                      ? "Generating"
                      : project.isPublished
                      ? "Published"
                      : "Completed"}
                  </div>

                  <div>
                    <span className="text-gray-400">
                      Created:
                    </span>{" "}
                    {new Date(project.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* User Prompt */}
            {project.userPrompt && (
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                <h2 className="text-lg font-semibold mb-3">
                  Prompt
                </h2>

                <p className="text-gray-200">
                  {project.userPrompt}
                </p>
              </div>
            )}
          </main>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Source Assets */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
              <h2 className="text-lg font-semibold mb-4">
                Source assets
              </h2>

              <div className="grid gap-4">
                {project.uploadedImages?.map((src, index) => (
                  <img
                    key={index}
                    src={src}
                    alt={`source-${index}`}
                    className="w-full h-40 object-cover rounded-2xl"
                  />
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
              <h2 className="text-lg font-semibold mb-4">
                Actions
              </h2>

              <div className="flex flex-col gap-3">
                {!project.generatedVideo &&
                  !project.isGenerating && (
                    <button
                      onClick={handleGenerateVideo}
                      disabled={isGenerating}
                      className="btn-secondary px-4 py-3 rounded-lg text-center disabled:opacity-50"
                    >
                      {isGenerating
                        ? "Generating..."
                        : "Generate Video"}
                    </button>
                  )}

                <Link
                  to="/generate"
                  className="btn-secondary px-4 py-3 rounded-lg text-center"
                >
                  Create another generation
                </Link>

                <Link
                  to="/My-generation"
                  className="btn-secondary px-4 py-3 rounded-lg text-center"
                >
                  Back to overview
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Result;

