import { Suspense } from "react";
import { ResumeStudio } from "@/components/studio/resume-studio";

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-white" />}>
      <ResumeStudio />
    </Suspense>
  );
}
