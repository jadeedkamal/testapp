import { createClient } from "@/lib/supabase/server";
import { DealFormDialog } from "@/components/deals/deal-form-dialog";
import { DealCard } from "@/components/deals/deal-card";
import { StageFilter } from "@/components/deals/stage-filter";
import { SearchInput } from "@/components/shared/search-input";
import { DEAL_STAGES, STAGE_LABELS } from "@/lib/deal-stages";
import { formatCurrency } from "@/lib/utils";
import type { Deal, Company, Contact, DealStage } from "@/lib/supabase/types";

type DealRow = Deal & {
  company: Pick<Company, "id" | "name"> | null;
  contact: Pick<Contact, "id" | "first_name" | "last_name"> | null;
};

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; stage?: string }>;
}) {
  const { q, stage } = await searchParams;
  const supabase = await createClient();

  const [{ data: deals }, { data: companies }, { data: contacts }] =
    await Promise.all([
      supabase
        .from("deals")
        .select("*, company:companies(id, name), contact:contacts(id, first_name, last_name)")
        .order("created_at", { ascending: false }),
      supabase.from("companies").select("id, name").order("name"),
      supabase.from("contacts").select("id, first_name", { last_name: true }).order("first_name"),
    ]);

  const normalized: DealRow[] = (deals ?? []).map((d) => ({
    ...d,
    company: Array.isArray(d.company) ? d.company[0] ?? null : d.company,
    contact: Array.isArray(d.contact) ? d.contact[0] ?? null : d.contact,
  }));

  const validStage =
    stage && (DEAL_STAGES as string[]).includes(stage)
      ? (stage as DealStage)
      : null;

  const filtered = normalized.filter((d) => {
    const matchesStage = validStage ? d.stage === validStage : true;
    const query = q?.trim().toLowerCase();
    const matchesSearch = query
      ? d.title.toLowerCase().includes(query)
      : true;
    return matchesStage && matchesSearch;
  });

  const visibleStages = validStage ? [validStage] : DEAL_STAGES;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Deals</h1>
          <p className="text-sm text-muted-foreground">
            Track every opportunity through your pipeline.
          </p>
        </div>
        <DealFormDialog companies={companies ?? []} contacts={contacts ?? []} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput placeholder="Search deals…" />
        <StageFilter />
      </div>

      {!filtered.length ? (
        <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            No deals in this stage.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
            validStage ? "lg:grid-cols-1" : "lg:grid-cols-5"
          }`}
        >
          {visibleStages.map((s) => {
            const stageDeals = filtered.filter((d) => d.stage === s);
            const stageValue = stageDeals.reduce(
              (sum, d) => sum + Number(d.value),
              0,
            );
            return (
              <div key={s} className="flex flex-col gap-3">
                <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2">
                  <span className="text-sm font-medium">
                    {STAGE_LABELS[s]}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {stageDeals.length} · {formatCurrency(stageValue)}
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {stageDeals.map((deal) => (
                    <DealCard
                      key={deal.id}
                      deal={deal}
                      companies={companies ?? []}
                      contacts={contacts ?? []}
                    />
                  ))}
                  {!stageDeals.length && (
                    <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                      No deals in this stage.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
