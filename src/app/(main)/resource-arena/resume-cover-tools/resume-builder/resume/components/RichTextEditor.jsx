import { Button } from "@/components/ui/button";
import { ResumeInfoContext } from "@/context/ResumeInfoContext";
import { Brain, LoaderCircle } from "lucide-react";
import React, { useContext, useState } from "react";
import {
  BtnBold,
  BtnBulletList,
  BtnClearFormatting,
  BtnItalic,
  BtnLink,
  BtnNumberedList,
  BtnStrikeThrough,
  BtnStyles,
  BtnUnderline,
  Editor,
  EditorProvider,
  HtmlButton,
  Separator,
  Toolbar,
} from "react-simple-wysiwyg";
import { AIChatSession } from "@/service/AIModal";
import { toast } from "sonner";
const PROMPT =
  "position titile: {positionTitle} , Depends on position title give me 5-7 bullet points for my experience in resume (Please do not add experince level and No JSON array) , give me result in HTML tags";
function RichTextEditor({ onRichTextEditorChange, index, defaultValue }) {
  const [value, setValue] = useState(defaultValue);
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [loading, setLoading] = useState(false);
  const GenerateSummeryFromAI = async () => {
    if (!resumeInfo?.Experience[index]?.title) {
      toast.warning("Please add a position title first");
      return;
    }

    setLoading(true);
    try {
      console.log(
        `Generating content for position: ${resumeInfo.Experience[index].title}`
      );
      const prompt = PROMPT.replace(
        "{positionTitle}",
        resumeInfo.Experience[index].title
      );

      const result = await AIChatSession.sendMessage(prompt);
      const resp = result.response.text();
      console.log("Raw response:", resp);

      if (resp) {
        // Clean up the response - remove any HTML tags, brackets, etc
        const cleanedResp = resp
          .replace(/<[^>]*>/g, "") // Remove HTML tags
          .replace(/\[|\]/g, "") // Remove brackets
          .trim();

        console.log("Cleaned response:", cleanedResp);

        if (cleanedResp) {
          setValue(cleanedResp);
          // Also trigger the onChange handler to update parent components
          if (onRichTextEditorChange) {
            onRichTextEditorChange(cleanedResp);
          }
          toast.success("Content generated successfully!");
        } else {
          toast.error("Empty response received. Please try again.");
        }
      } else {
        toast.error("Failed to generate content. Please try again.");
      }
    } catch (error) {
      console.error("Error generating AI content:", error);
      toast.error(
        "Failed to generate content. AI service may be experiencing issues."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between my-2">
        <label className="text-xs">Summery</label>
        <Button
          variant="outline"
          size="sm"
          onClick={GenerateSummeryFromAI}
          disabled={loading}
          className="flex gap-2 border-primary text-primary"
        >
          {loading ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <>
              <Brain className="h-4 w-4" /> Generate from AI
            </>
          )}
        </Button>
      </div>
      <EditorProvider>
        <Editor
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onRichTextEditorChange(e);
          }}
        >
          <Toolbar>
            <BtnBold />
            <BtnItalic />
            <BtnUnderline />
            <BtnStrikeThrough />
            <Separator />
            <BtnNumberedList />
            <BtnBulletList />
            <Separator />
            <BtnLink />
          </Toolbar>
        </Editor>
      </EditorProvider>
    </div>
  );
}

export default RichTextEditor;
