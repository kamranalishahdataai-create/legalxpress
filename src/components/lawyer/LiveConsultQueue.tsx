import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { channelLabels, ConsultChannel, freeAllowance, PRESENCE_PING_MS, FREE_MINUTES } from "@/lib/liveConsult";
import type { Tables } from "@/integrations/supabase/types";

type Consult = Tables<"live_consults">;
type Msg = Tables<"live_consult_messages">;

export function LiveConsultQueue({ lawyerId }: { lawyerId: string }) {
  const [available, setAvailable] = useState(false);
  const [channels, setChannels] = useState<ConsultChannel[]>(["text"]);
  const [consults, setConsults] = useState<Consult[]>([]);
  const [messages, setMessages] = useState<Record<string, Msg[]>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [links, setLinks] = useState<Record<string, string>>({});
  const [lastCount, setLastCount] = useState(0);

  useEffect(() => {
    supabase.from("lawyer_presence").select("*").eq("lawyer_id", lawyerId).maybeSingle().then(({ data }) => {
      if (data) { setAvailable(data.is_available); setChannels(data.channels as ConsultChannel[]); }
    });
  }, [lawyerId]);

  const ping = useCallback(async (isAvailable: boolean, ch: ConsultChannel[]) => {
    const { error } = await supabase.from("lawyer_presence").upsert({ lawyer_id: lawyerId, is_available: isAvailable, channels: ch });
    if (error) toast({ variant: "destructive", title: "Availability not saved", description: error.message });
  }, [lawyerId]);

  // Heartbeat while this tab is open and available.
  useEffect(() => {
    if (!available) return;
    ping(true, channels);
    const t = setInterval(() => ping(true, channels), PRESENCE_PING_MS);
    return () => clearInterval(t);
  }, [available, channels, ping]);

  const load = useCallback(async () => {
    const { data } = await supabase.from("live_consults").select("*")
      .or(`status.eq.waiting,and(status.eq.in_progress,lawyer_id.eq.${lawyerId})`)
      .order("is_emergency", { ascending: false }).order("created_at");
    const list = data ?? [];
    setConsults(list);
    const waiting = list.filter((c) => c.status === "waiting").length;
    setLastCount((prev) => {
      if (waiting > prev) {
        toast({ title: list.some((c) => c.status === "waiting" && c.is_emergency) ? "Emergency request waiting" : "New consultation request" });
      }
      return waiting;
    });
    const active = list.filter((c) => c.status === "in_progress").map((c) => c.id);
    if (active.length) {
      const { data: m } = await supabase.from("live_consult_messages").select("*").in("consult_id", active).order("created_at");
      const grouped: Record<string, Msg[]> = {};
      (m ?? []).forEach((x) => (grouped[x.consult_id] ||= []).push(x));
      setMessages(grouped);
    }
  }, [lawyerId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  const act = async (id: string, patch: Partial<Consult>) => {
    const { error } = await supabase.from("live_consults").update(patch).eq("id", id);
    if (error) toast({ variant: "destructive", title: "Could not update", description: error.message });
    load();
  };

  const send = async (id: string) => {
    const body = drafts[id]?.trim();
    if (!body) return;
    const { error } = await supabase.from("live_consult_messages").insert({ consult_id: id, sender_role: "lawyer", body });
    if (error) return toast({ variant: "destructive", title: "Not sent", description: error.message });
    setDrafts({ ...drafts, [id]: "" });
    load();
  };

  const toggleChannel = (c: ConsultChannel, on: boolean) => {
    const next = on ? [...new Set([...channels, c])] : channels.filter((x) => x !== c);
    if (next.length === 0) return;
    setChannels(next);
    ping(available, next);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Live availability</CardTitle>
          <CardDescription>While on and this page is open, clients in the help assistant see you as available. Keep this tab open to stay online.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2">
            <Switch checked={available} onCheckedChange={(v) => { setAvailable(v); ping(v, channels); }} />
            <span className="font-medium">{available ? "Available now" : "Offline"}</span>
          </label>
          {(Object.keys(channelLabels) as ConsultChannel[]).map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <Checkbox checked={channels.includes(c)} onCheckedChange={(v) => toggleChannel(c, v === true)} />
              {channelLabels[c]}
            </label>
          ))}
        </CardContent>
      </Card>

      {consults.length === 0 && <p className="text-muted-foreground">No waiting requests.</p>}
      {consults.map((c) => {
        const msgs = messages[c.id] ?? [];
        const a = freeAllowance({ startedAt: c.started_at, questionsAsked: 1 + msgs.filter((m) => m.sender_role === "client").length, isEmergency: c.is_emergency });
        return (
          <Card key={c.id} className={c.is_emergency ? "border-destructive" : ""}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                {c.is_emergency && <Badge variant="destructive">Emergency</Badge>}
                <Badge variant="outline">{channelLabels[c.channel as ConsultChannel]}</Badge>
                {c.requested_lawyer_id === lawyerId && <Badge>Requested you</Badge>}
                <CardTitle className="text-lg">{c.client_name}</CardTitle>
              </div>
              <CardDescription>
                Other parties: {c.other_parties || "none given"} — run your conflicts check before accepting.
                {c.client_phone && ` · Phone: ${c.client_phone}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="rounded-md bg-muted p-3">{c.question}</p>
              {c.status === "waiting" ? (
                <div className="flex gap-2">
                  <Button onClick={() => act(c.id, { status: "in_progress" })}>Conflicts checked — accept</Button>
                  <Button variant="outline" onClick={() => act(c.id, { status: "declined" })}>Decline (conflict)</Button>
                </div>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    {c.is_emergency
                      ? a.overtime ? `Over ${FREE_MINUTES} min — extra time will be billed after the call.` : `${Math.ceil(a.minutesLeft)} free minutes left.`
                      : a.mustPay ? "Free allowance used — client has been prompted to book a paid consultation." : `${Math.ceil(a.minutesLeft)} free min · ${a.questionsLeft} free question(s) left.`}
                  </p>
                  {msgs.map((m) => (
                    <div key={m.id} className={`max-w-[80%] rounded-md px-3 py-2 text-sm ${m.sender_role === "lawyer" ? "ml-auto bg-secondary text-secondary-foreground" : "bg-muted"}`}>{m.body}</div>
                  ))}
                  {c.channel === "text" && (
                    <div className="flex gap-2">
                      <Input value={drafts[c.id] ?? ""} onChange={(e) => setDrafts({ ...drafts, [c.id]: e.target.value })} onKeyDown={(e) => e.key === "Enter" && send(c.id)} placeholder="Reply to client" />
                      <Button onClick={() => send(c.id)}>Send</Button>
                    </div>
                  )}
                  {c.channel === "video" && (
                    <div className="flex gap-2">
                      <Input value={links[c.id] ?? c.meeting_link} onChange={(e) => setLinks({ ...links, [c.id]: e.target.value })} placeholder="Paste a video meeting link" />
                      <Button variant="outline" onClick={() => act(c.id, { meeting_link: links[c.id] ?? "" })}>Share link</Button>
                    </div>
                  )}
                  <Button variant="outline" onClick={() => act(c.id, { status: "completed" })}>End call</Button>
                </>
              )}
            </CardContent>
          </Card>
        );
      })}
      <span className="hidden">{lastCount}</span>
    </div>
  );
}
