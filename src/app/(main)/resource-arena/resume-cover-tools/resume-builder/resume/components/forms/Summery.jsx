import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ResumeInfoContext } from "@/context/ResumeInfoContext";
import React, { useContext, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import GlobalApi from "@/service/GlobalApi";
import { Brain, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { AIChatSession } from "@/service/AIModal";

const prompt =
  "Job Title: {jobTitle} , Depends on job title give me list of  summery for 3 experience level, Mid Level and Freasher level in 3 -4 lines in array format, With summery and experience_level Field in JSON Format";

function Summery({ enabledNext }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [summery, setSummery] = useState("");
  const [loading, setLoading] = useState(false);
  const params = useParams();
  const [aiGeneratedSummeryList, setAiGenerateSummeryList] = useState();

  // Initialize summery from context when resumeId changes
  useEffect(() => {
    if (resumeInfo?.summery) {
      setSummery(resumeInfo.summery);
    }
  }, [params.resumeId]);

  const GenerateSummeryFromAI = async () => {
    if (!resumeInfo?.personalDetails?.jobTitle) {
      toast.warning(
        "Please enter a job title first to get relevant suggestions."
      );
      return;
    }

    setLoading(true);
    const jobTitle =
      resumeInfo?.personalDetails?.jobTitle || "Software Developer";
    const PROMPT = prompt.replace("{jobTitle}", jobTitle);

    try {
      console.log("Sending AI request for job title:", jobTitle);
      const result = await AIChatSession.sendMessage(PROMPT);
      const responseText = result.response.text();
      console.log("Raw AI response:", responseText);

      try {
        // Try to parse as JSON first
        let parsedResponse;
        try {
          parsedResponse = JSON.parse(responseText);
        } catch (jsonError) {
          // If it's not valid JSON, try to extract JSON from the text
          console.log("Response is not valid JSON, attempting to extract JSON");
          const jsonMatch = responseText.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
          if (jsonMatch) {
            parsedResponse = JSON.parse(jsonMatch[0]);
          } else {
            throw new Error("Could not find valid JSON in the response");
          }
        }

        console.log("AI Response Parsed:", parsedResponse);

        // Validate if the parsed response is an array
        if (Array.isArray(parsedResponse)) {
          setAiGenerateSummeryList(parsedResponse);
          toast.success("Successfully generated summary suggestions!");
        } else {
          console.error("AI response is not an array:", parsedResponse);
          toast.error("Unexpected AI response format. Please try again.");
          setAiGenerateSummeryList([]); // Clear previous suggestions
        }
      } catch (parseError) {
        console.error("Failed to parse AI response:", parseError);
        toast.error("Could not process AI response. Please try again later.");
      }
    } catch (error) {
      console.error("Error generating AI summary:", error);
      toast.error(
        "Failed to generate summary. Our AI service is currently experiencing issues."
      );
    } finally {
      setLoading(false);
    }
  };

  const onSave = (e) => {
    e.preventDefault();

    setLoading(true);

    // Update the context with the current summary
    setResumeInfo((prev) => ({
      ...prev,
      summery: summery,
    }));

    const data = {
      data: {
        summery: summery,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then((resp) => {
        console.log(resp);
        enabledNext(true);
        setLoading(false);
        toast("Details updated");
      })
      .catch((error) => {
        console.error("Error saving summary:", error);
        setLoading(false);
        toast("Failed to update details");
      });
  };

  return (
    <div className="p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10">
      <h2 className="font-bold text-lg">Professional Summary</h2>
      <p>
        Provide a concise overview of your professional background and key
        qualifications
      </p>

      <div className="flex justify-end gap-2">
        <Button
          onClick={GenerateSummeryFromAI}
          disabled={loading}
          className="flex gap-2 mt-3 justify-center"
        >
          {loading ? <LoaderCircle className="animate-spin" /> : <Brain />}
          Generate from AI
        </Button>
      </div>

      <Textarea
        className="mt-3"
        placeholder="Professional Summary"
        rows={10}
        value={summery || ""}
        onChange={(e) => setSummery(e.target.value)}
      />

      {aiGeneratedSummeryList && (
        <div className="mt-5">
          <h2 className="font-bold text-lg">AI Generated Summery</h2>
          {aiGeneratedSummeryList?.map((item, index) => (
            <div
              key={index}
              className="p-3 rounded-lg border mb-3 hover:border-primary cursor-pointer"
              onClick={() => setSummery(item.summery)}
            >
              <h2 className="font-bold">{item.experience_level}</h2>
              <p>{item.summery}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end mt-3">
        <Button disabled={loading} onClick={onSave}>
          {loading ? <LoaderCircle className="animate-spin" /> : "Save"}
        </Button>
      </div>
    </div>
  );
}

export default Summery;
