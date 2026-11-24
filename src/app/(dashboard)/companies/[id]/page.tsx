import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CompanyFormDialog } from "@/components/companies/company-form-dialog";
import { ArrowLeft, Globe, Users, HandCoins } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { STAGE_LABELS } from "@/lib/deal-stages";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: company }, { data: contacts }, { data: deals }] =
    await Promise.all([
      supabase.from("companies").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("contacts")
        .select("*")
        .eq("company_id", id)
        .order("first_name"),
      supabase
        .from("deals")
        .select("*")
        .eq("company_id", id)
        .order("created_at", { ascending: false }),
    ]);

  if (!company) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="mb-2 -ml-2"
          render={<Link href="/companies" />}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to companies
        </Button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {company.name}
            </h1>
            {company.industry && (
              <p className="text-sm text-muted-foreground">
                {company.industry}
              </p>
            )}
          </div>
          <CompanyFormDialog
            company={company}
            trigger={<Button variant="outline">Edit company</Button>}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            {company.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  {company.website}
                </a>
              </div>
            )}
            {company.notes && (
              <p className="whitespace-pre-wrap text-muted-foreground">
                {company.notes}
              </p>
            )}
            {!company.website && !company.notes && (
              <p className="text-muted-foreground">No additional details.</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center gap-2 space-y-0">
            <Users className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            {!contacts?.length ? (
              <p className="text-sm text-muted-foreground">
                No contacts linked to this company.
              </p>
            ) : (
              <ul className="flex flex-col divide-y">
                {contacts.map((contact) => (
                  <li key={contact.id} className="flex items-center justify-between py-2">
                    <Link
                      href={`/contacts/${contact.id}`}
                      className="font-medium hover:underline"
                    >
                      {contact.first_name} {contact.last_name}
                    </Link>
                    <span className="text-sm text-muted-foreground">
                      {contact.title ?? contact.email ?? ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center gap-2 space-y-0">
            <HandCoins className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">Deals</CardTitle>
          </CardHeader>
          <CardContent>
            {!deals?.length ? (
              <p className="text-sm text-muted-foreground">
                No deals linked to this company.
              </p>
            ) : (
              <ul className="flex flex-col divide-y">
                {deals.map((deal) => (
                  <li key={deal.id} className="flex items-center justify-between py-2">
                    <span className="font-medium">{deal.title}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {STAGE_LABELS[deal.stage]}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatCurrency(Number(deal.value))}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
