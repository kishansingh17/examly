import type { Metadata } from "next";
import { PracticeBuilder } from "@/components/practice-builder";

export const metadata: Metadata = {
  title: "Practice",
};

export default function PracticePage() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <PracticeBuilder />
    </div>
  );
}
