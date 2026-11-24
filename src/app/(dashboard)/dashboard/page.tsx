import { createClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Building2, HandCoins, Trophy } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { formatCurrency } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    { count: contactsCount },
    { count: companiesCount },
    { data: deals },
    { data: activities },
  ] = await Promise.all([
    supabase.from("contacts").select("*", { count: "exact", head: true }),
    supabase.from("companies").select("*", { count: "exact", head: true }),
    supabase.from("deals").select("id, title, value, stage"),
    supabase
      .from("activities")
      .select(
        "id, body, created_at, contact:contacts(id, first_name, last_name), company:companies(id, name), deal:deals(id, title)",
      )
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const openDeals = (deals ?? []).filter(
    (d) => d.stage !== "won" && d.stage !== "lost",
  );
  const wonDeals = (deals ?? []).filter((d) => d.stage === "won");
  const pipelineValue = openDeals.reduce((sum, d) => sum + Number(d.value), 0);
  const wonValue = wonDeals.reduce((sum, d) => sum + Number(d.value), 0);

  const stats = [
    {
      label: "Contacts",
      value: contactsCount ?? 0,
      icon: Users,
      href: "/contacts",
    },
    {
      label: "Companies",
      value: companiesCount ?? 0,
      icon: Building2,
      href: "/companies",
    },
    {
      label: "Open pipeline",
      value: formatCurrency(pipelineValue),
      sub: `${openDeals.length} open deal${openDeals.length === 1 ? "" : "s"}`,
      icon: HandCoins,
      href: "/deals",
    },
    {
      label: "Won",
      value: formatCurrency(wonValue),
      sub: `${wonDeals.length} won deal${wonDeals.length === 1 ? "" : "s"}`,
      icon: Trophy,
      href: "/deals",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          A quick look at where things stand.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                {stat.sub && (
                  <p className="text-xs text-muted-foreground">{stat.sub}</p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent activity</CardTitle>
        </CardHeader>
        <CardContent>
          {!activities?.length ? (
            <p className="text-sm text-muted-foreground">
              No activity yet. Add a note on a contact to see it here.
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {activities.map((activity) => {
                const contact = Array.isArray(activity.contact)
                  ? activity.contact[0]
                  : activity.contact;
                const company = Array.isArray(activity.company)
                  ? activity.company[0]
                  : activity.company;
                const deal = Array.isArray(activity.deal)
                  ? activity.deal[0]
                  : activity.deal;
                return (
                  <li key={activity.id} className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">{activity.body}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>
                          {formatDistanceToNow(new Date(activity.created_at), {
                            addSuffix: true,
                          })}
                        </span>
                        {contact && (
                          <Badge variant="secondary">
                            {contact.first_name} {contact.last_name}
                          </Badge>
                        )}
                        {company && (
                          <Badge variant="outline">{company.name}</Badge>
                        )}
                        {deal && <Badge variant="outline">{deal.title}</Badge>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
