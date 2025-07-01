import { Button } from "@/components/ui/button";
import { ResumeInfoContext } from "@/context/ResumeInfoContext";
import { Trash2 } from "lucide-react";
import React, { useContext, useEffect, useState } from "react";
import { toast } from "sonner";

function Achievements({ enabledNext }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [achievementsList, setAchievementsList] = useState([
    {
      title: "",
      description: "",
    },
  ]);

  useEffect(() => {
    if (resumeInfo?.achievements?.length > 0) {
      setAchievementsList(resumeInfo.achievements);
    }
  }, [resumeInfo?.achievements]);

  const onSave = () => {
    const validAchievements = achievementsList.filter(
      (item) => item.title.trim() !== ""
    );

    if (validAchievements.length === 0) {
      toast.warning(
        "Add at least one achievement or continue to the next section"
      );
      enabledNext(true); // Allow skipping this section
      return;
    }

    // Update the resumeInfo with the valid achievements
    setResumeInfo({
      ...resumeInfo,
      achievements: [...validAchievements], // Create a new array to ensure state update
    });

    console.log("Achievements saved:", validAchievements);
    toast.success("Achievements saved successfully!");
    enabledNext(true);
  };

  const onChangeAchievement = (e, index, field) => {
    const { value } = e.target;
    const newList = [...achievementsList];
    newList[index][field] = value;
    setAchievementsList(newList);
    setResumeInfo(prev => ({
      ...prev,
      achievements: newList
    }));
    enabledNext(false);
  };

  const addAchievement = () => {
    setAchievementsList([
      ...achievementsList,
      {
        title: "",
        description: "",
      },
    ]);
    enabledNext(false);
  };

  const deleteAchievement = (index) => {
    if (achievementsList.length === 1) {
      setAchievementsList([
        {
          title: "",
          description: "",
        },
      ]);
    } else {
      const list = [...achievementsList];
      list.splice(index, 1);
      setAchievementsList(list);
    }
    enabledNext(false);
  };

  return (
    <div className="p-5 mt-5 bg-slate-50/10 backdrop-blur-sm rounded-md">
      <h2 className="text-xl font-bold">Achievements</h2>
      <p className="text-sm text-slate-200 mb-4">
        Add your notable achievements, awards, or recognitions
      </p>

      {achievementsList.map((item, index) => (
        <div key={index} className="p-5 mb-5 bg-black/40 rounded-lg">
          <div className="flex justify-end">
            <Button
              variant="default"
              size="icon"
              onClick={() => deleteAchievement(index)}
            >
              <Trash2 />
            </Button>
          </div>

          <div className="mb-4">
            <label className="block text-sm mb-2">Achievement Title</label>
            <input
              type="text"
              className="w-full p-2 rounded bg-black/40 text-white border border-gray-600"
              placeholder="e.g., First Place in Coding Competition"
              value={item.title}
              onChange={(e) => onChangeAchievement(e, index, "title")}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm mb-2">Description</label>
            <textarea
              className="w-full p-2 rounded bg-black/40 text-white border border-gray-600 h-20"
              placeholder="Describe your achievement..."
              value={item.description}
              onChange={(e) => onChangeAchievement(e, index, "description")}
            />
          </div>
        </div>
      ))}

      <div className="flex gap-3 justify-between">
        <Button
          onClick={addAchievement}
          variant="outline"
          className="bg-white text-white hover:bg-gray-100"
        >
          Add Achievement
        </Button>
        <Button
          onClick={onSave}
          className="bg-white text-black hover:bg-white/80"
        >
          Save
        </Button>
      </div>
    </div>
  );
}

export default Achievements;
