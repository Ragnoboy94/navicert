import { ContentToc } from "@/components/ContentToc";
import { SidebarLeadForm } from "@/components/SidebarLeadForm";
import type { TocHeading } from "@/lib/content-toc";

export function ContentSidebar({
  headings,
  source,
  service,
}: {
  headings: TocHeading[];
  source: string;
  service: string;
}) {
  return (
    <div
      className="sticky top-24 flex flex-col gap-3 overflow-y-auto"
      style={{ maxHeight: "calc(100vh - 7rem)" }}
    >
      <ContentToc headings={headings} variant="sidebar" />
      <SidebarLeadForm source={source} service={service} />
    </div>
  );
}
