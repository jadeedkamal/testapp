import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContactFormDialog } from "@/components/contacts/contact-form-dialog";
import { AddNoteForm } from "@/components/contacts/add-note-form";
import { ArrowLeft, Mail, Phone, Briefcase, Building2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import { STAGE_LABELS } from "@/lib/deal-stages";

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: contact }, { data: companies }, { data: deals }, { data: activities }] =
    await Promise.all([
      supabase
        .from("contacts")
        .select("*, company:companies(id, name)")
        .eq("id", id)
        .maybeSingle(),
      supabase.from("companies").select("id, name").order("name"),
      supabase
        .from("deals")
        .select("*")
        .eq("contact_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("activities")
        .select("*")
        .eq("contact_id", id)
        .order("created_at", { ascending: false }),
    ]);

  if (!contact) notFound();

  const company = Array.isArray(contact.company)
    ? contact.company[0]
    : contact.company;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="mb-2 -ml-2"
          render={<Link href="/contacts" />}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to contacts
        </Button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {contact.first_name} {contact.last_name}
            </h1>
            {contact.title && (
              <p className="text-sm text-muted-foreground">{contact.title}</p>
            )}
          </div>
          <ContactFormDialog
            contact={contact}
            companies={companies ?? []}
            trigger={<Button variant="outline">Edit contact</Button>}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            {contact.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${contact.email}`} className="hover:underline">
                  {contact.email}
                </a>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{contact.phone}</span>
              </div>
            )}
            {contact.title && (
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span>{contact.title}</span>
              </div>
            )}
            {company && (
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <Link href={`/companies/${company.id}`} className="hover:underline">
                  {company.name}
                </Link>
              </div>
            )}
            {contact.notes && (
              <p className="whitespace-pre-wrap border-t pt-3 text-muted-foreground">
                {contact.notes}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Activity</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <AddNoteForm contactId={contact.id} />
            {!activities?.length ? (
              <p className="text-sm text-muted-foreground">
                No activity logged yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-3 border-t pt-4">
                {activities.map((activity) => (
                  <li key={activity.id} className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm">{activity.body}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(activity.created_at), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {Boolean(deals?.length) && (
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-base">Deals</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col divide-y">
                {deals!.map((deal) => (
                  <li key={deal.id} className="flex items-center justify-between py-2">
                    <span className="font-medium">{deal.title}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{STAGE_LABELS[deal.stage]}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatCurrency(Number(deal.value))}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
