import { Suspense } from "react";
import { connection } from "next/server";
import { BiodataExperience } from "@/components/BiodataExperience";
import { getPublishedBiodata } from "@/lib/server/storage";

async function PublicBiodataView() {
  await connection();
  const publishedData = await getPublishedBiodata();
  return <BiodataExperience initialData={publishedData} viewMode="public" />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FB]" />}>
      <PublicBiodataView />
    </Suspense>
  );
}
