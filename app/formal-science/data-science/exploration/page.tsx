import { Eye } from "lucide-react";
import DomainPageHeader from "@/app/_components/DomainPageHeader";
import { SceneFrame } from "@/app/_page-system/scene";
import { requireCurriculumPageContext } from "@/lib/curriculum/page-context";
import DistributionLab from "./DistributionLab";

export default function ExplorationPage() {
  const context = requireCurriculumPageContext("formal.data-science.exploration");
  return (
    <SceneFrame
      background={null}
      className="bg-[#03070c] text-slate-100 selection:bg-teal-300/25"
      maxWidthClassName="max-w-[1120px]"
      header={
        <DomainPageHeader
          breadcrumbs={context.breadcrumbs}
          eyebrow="Data Science · Exploration"
          icon={Eye}
          title={<span>Exploratory Data Analysis</span>}
          subtitle="Two delivery routes averaged 12 minutes. If you promise delivery within 15 minutes, would you trust them equally?"
          accentRgb="94, 234, 212"
        />
      }
    >
      <DistributionLab />
      <section className="my-8 max-w-3xl rounded-xl border border-teal-100/15 p-5">
        <h2 className="text-xl font-semibold text-teal-100">Make the call</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">At 15 minutes, which route missed the deadline more often? Predict what happens if you move the deadline to 9 minutes, then check the plots.</p>
        <details className="mt-4 text-sm text-slate-200">
          <summary className="cursor-pointer font-medium text-teal-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300">Check your reasoning</summary>
          <p className="mt-2 leading-6">Route B missed twice; Route A did not miss. At 9 minutes, all 10 Route A trips miss, compared with 6 of 10 on Route B. Moving the deadline changes which part of the distribution matters. The mean cannot tell you how many deliveries miss a deadline. These 10 observations per route describe this sample, not future reliability.</p>
        </details>
      </section>
    </SceneFrame>
  );
}
