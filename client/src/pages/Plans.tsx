import { useState } from "react";
import { useAuth, useUser } from "@clerk/react";
import toast from "react-hot-toast";
import api from "../configs/axios";
import Pricing from "../components/Pricing"

const Plans = () => {
  const { user } = useUser();
  const { getToken, isLoaded } = useAuth();
  const [isAddingCredits, setIsAddingCredits] = useState(false);

  const handleAddCredits = async () => {
    if (!isLoaded) return;

    if (!user) {
      toast.error("Please sign in to add credits.");
      return;
    }

    setIsAddingCredits(true);

    try {
      const token = await getToken();
      if (!token) {
        toast.error("Authentication failed. Please login again.");
        return;
      }

      const { data } = await api.post(
        "/api/user/credits/add",
        { amount: 1000 },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(`Credits increased to ${data.credits}`);
    } catch (error: any) {
      console.error(error);
      toast.error(error?.response?.data?.message || error?.message || "Unable to add credits.");
    } finally {
      setIsAddingCredits(false);
    }
  };

  return (
    <div className="max-sm:py-10 sm:pt-20">
      <div className="max-w-4xl mx-auto mb-10 text-center">
        <button
          onClick={handleAddCredits}
          disabled={isAddingCredits}
          className="rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50"
        >
          {isAddingCredits ? "Adding Credits..." : "Add 1000 Credits"}
        </button>
      </div>

      <Pricing/>

    <p className="text-center text-gray-400 max-w-md text-sm my-14m mx-auto px-12">
      Create stunning images for just <span className='text-indigo-400 font-medium'> 5 credits </span> and generate immersive videos for <span className='text-indigo-400 font-medium' >10 credits..</span>
    </p>
      
    </div>
  )
}

export default Plans