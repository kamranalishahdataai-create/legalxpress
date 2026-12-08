import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Phone, Video, MessageSquare, Send, Circle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  channelLabels, ConsultChannel, freeAllowance, isOnline, PresenceRow, FREE_MINUTES, FREE_QUESTIONS, EMERGENCY_DEPOSIT,
} from "@/lib/liveConsult";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { getStripeEnvironment } from "@/lib/stripe";
import type { Tables } from "@/integrations/supabase/types";

type Consult = Tables<"live_consults">;
type Msg = Tables<"live_consult_messages">;
const icons = { text: MessageSquare, phone: Phone, video: Video };
const ACTIVE_KEY = "lx-live-consult";
const GUEST_TOKEN_KEY = "lx-guest-token";
const PENDING_KEY = "lx-emergency-pending";
const DEPOSIT_PRICE_ID = "emergency_deposit_300";

const getGuestToken = () => {
  let t = localStorage.getItem(GUEST_TOKEN_KEY);
  if (!t) {
    t = crypto.randomUUID();
    localStorage.setItem(GUEST_TOKEN_KEY, t);
  }
  return t;
};

export function LiveLawyerPanel() {
  const { user } = useAuth();
  const db = useMemo(
    () =>
      user
        ? supabase
        : createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, {
            auth: { persistSession: false },
            global: { headers: { "x-lx-guest-token": getGuestToken() } },
          }),
    [user],
  );
  const [lawyers, setLawyers] = useState<PresenceRow[]>([]);
  const [consult, setConsult] = useState<Consult | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [, tick] = useState(0);
  const [depositStep, setDepositStep] = useState(false);
  const [depositAccepted, setDepositAccepted] = useState(false);
  const [paying, setPaying] = useState(false);
  const [verifyingDeposit, setVerifyingDeposit] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", parties: "", question: "", channel: "text" as ConsultChannel, emergency: false, lawyer: "",
  });

  const loadLawyers = useCallback(async () => {
    const { data } = await supabase.from("lawyer_presence").select("*");
    setLawyers(((data ?? []) as PresenceRow[]).filter((p) => isOnline(p)));
  }, []);

  useEffect(() => {
    loadLawyers();
    const t = setInterval(loadLawyers, 15000);
    return () => clearInterval(t);
  }, [loadLawyers]);

  const loadConsult = useCallback(async (id: string) => {
    const [{ data: c }, { data: m }] = await Promise.all([
      db.from("live_consults").select("*").eq("id", id).maybeSingle(),
      db.from("live_consult_messages").select("*").eq("consult_id", id).order("created_at"),
    ]);
    setConsult(c ?? null);
    setMessages(m ?? []);
    if (!c || ["cancelled", "declined"].includes(c.status)) localStorage.removeItem(ACTIVE_KEY);
  }, [db]);

  useEffect(() => {
    const id = localStorage.getItem(ACTIVE_KEY);
    if (!id) return;
    loadConsult(id);
    const t = setInterval(() => { loadConsult(id); tick((n) => n + 1); }, 3000);
    return () => clearInterval(t);
  }, [consult?.id, loadConsult]);

  const offered = new Set(lawyers.flatMap((l) => l.channels));

  const submitConsult = async (values: typeof form, depositSessionId?: string) => {
    setBusy(true);
    const { data, error } = await db.from("live_consults").insert({
      client_name: values.name.trim(), client_phone: values.phone.trim(), other_parties: values.parties.trim(),
      question: values.question.trim(), channel: values.channel, is_emergency: values.emergency,
      requested_lawyer_id: values.lawyer || null,
      deposit_session_id: depositSessionId ?? null,
      ...(user ? {} : { guest_token: getGuestToken() }),
    }).select().single();
    setBusy(false);
    if (error || !data) return toast({ variant: "destructive", title: "Could not send request", description: error?.message });
    localStorage.setItem(ACTIVE_KEY, data.id);
    setDepositStep(false);
    setPaying(false);
    setConsult(data);
  };

  const submit = async () => {
    if (!form.name.trim() || !form.question.trim()) return toast({ title: "Add your name and question" });
    if (form.channel === "phone" && !form.phone.trim()) return toast({ title: "Add a phone number for the call" });
    if (form.emergency && !depositStep) { setDepositAccepted(false); return setDepositStep(true); }
    if (form.emergency) return startDepositPayment();
    submitConsult(form);
  };

  // Emergency: save the form, then take the prepaid deposit by card before
  // the request is sent. The return URL brings the client back here.
  const startDepositPayment = () => {
    if (!depositAccepted) return toast({ title: "Accept the emergency payment terms to continue" });
    localStorage.setItem(PENDING_KEY, JSON.stringify({ form }));
    setPaying(true);
  };

  // After the card payment, Stripe returns here with ?lx_deposit_paid=1&session_id=…
  // Verify the payment server-side, then send the emergency request.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (!params.get("lx_deposit_paid") || !sessionId) return;
    window.history.replaceState(null, "", window.location.pathname);
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return;
    localStorage.removeItem(PENDING_KEY);
    (async () => {
      setVerifyingDeposit(true);
      const { data, error } = await supabase.functions.invoke("verify-deposit-payment", {
        body: { sessionId, environment: getStripeEnvironment() },
      });
      setVerifyingDeposit(false);
      if (error || !data?.paid) {
        return toast({ variant: "destructive", title: "Deposit not confirmed", description: "The payment was not completed. Please try again." });
      }
      try {
        const pending = JSON.parse(raw);
        setForm(pending.form);
        submitConsult(pending.form, sessionId);
      } catch {
        toast({ variant: "destructive", title: "Could not restore your request", description: "Please send your emergency request again." });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = async (status: "cancelled" | "completed") => {
    if (!consult) return;
    const { error } = await db.from("live_consults").update({ status }).eq("id", consult.id);
    if (error) return toast({ variant: "destructive", title: "Could not update", description: error.message });
    if (status === "cancelled") { localStorage.removeItem(ACTIVE_KEY); setConsult(null); }
    else loadConsult(consult.id);
  };

  const send = async () => {
    if (!consult || !draft.trim()) return;
    const { error } = await db.from("live_consult_messages").insert({ consult_id: consult.id, sender_role: "client", body: draft.trim() });
    if (error) {
      return toast({
        title: error.message.includes("FREE_LIMIT_REACHED") ? "Free time used" : "Message not sent",
        description: error.message.includes("FREE_LIMIT_REACHED") ? "Book a paid consultation to continue." : error.message,
      });
    }
    setDraft("");
    loadConsult(consult.id);
  };

  if (consult && !["cancelled", "declined"].includes(consult.status)) {
    const lawyer = lawyers.find((l) => l.lawyer_id === consult.lawyer_id);
    const asked = 1 + messages.filter((m) => m.sender_role === "client").length;
    const a = freeAllowance({ startedAt: consult.started_at, questionsAsked: asked, isEmergency: consult.is_emergency });
    return (
      <div className="flex flex-col h-[22rem] text-xs">
        <div className="p-3 border-b border-border space-y-1">
          <div className="flex items-center gap-2">
            {consult.is_emergency && <Badge variant="destructive">Emergency</Badge>}
            <Badge variant="outline">{channelLabels[consult.channel as ConsultChannel]}</Badge>
            <span className="text-muted-foreground capitalize">{consult.status.replace("_", " ")}</span>
          </div>
          {consult.status === "waiting" && <p>Pinging every available lawyer… someone will accept shortly.</p>}
          {consult.status === "in_progress" && (
            <p>
              With {lawyer?.display_name ?? "your lawyer"} ·{" "}
              {consult.is_emergency
                ? a.overtime ? `Billed time: ${Math.ceil(a.elapsedMin - FREE_MINUTES)} min (bill sent after call)` : `${Math.ceil(a.minutesLeft)} free min left`
                : `${Math.ceil(a.minutesLeft)} free min · ${a.questionsLeft} free question${a.questionsLeft === 1 ? "" : "s"} left`}
            </p>
          )}
          {consult.status === "in_progress" && consult.channel === "phone" && <p>The lawyer will call {consult.client_phone}.</p>}
          {consult.status === "in_progress" && consult.channel === "video" && (consult.meeting_link
            ? <a className="underline text-secondary" href={consult.meeting_link} target="_blank" rel="noreferrer">Join the video call</a>
            : <p>The lawyer will share a video link here.</p>)}
          {!user && (
            <p className="rounded-md bg-muted p-2">No account needed for this session. <a href="/login" className="underline text-secondary">Create a free account</a> to keep your consultation history and any documents in one place.</p>
          )}
        </div>
        <ScrollArea className="flex-1 p-3">
          <div className="space-y-2">
            <div className="ml-auto max-w-[85%] rounded-lg bg-secondary text-secondary-foreground px-2 py-1">{consult.question}</div>
            {messages.map((m) => (
              <div key={m.id} className={`max-w-[85%] rounded-lg px-2 py-1 ${m.sender_role === "client" ? "ml-auto bg-secondary text-secondary-foreground" : "bg-muted"}`}>{m.body}</div>
            ))}
          </div>
        </ScrollArea>
        {consult.status === "completed" ? (
          <div className="p-3 border-t border-border space-y-2">
            <p>Call ended.{consult.billing_status === "bill_pending" && ` ${consult.billable_minutes} billable minute(s) past the free ${FREE_MINUTES} — LegalXpress will send your bill.`}</p>
            {!user && <Button size="sm" className="w-full" asChild><a href="/login">Create a free account to keep your records</a></Button>}
            <Button size="sm" variant="outline" className="w-full" onClick={() => { localStorage.removeItem(ACTIVE_KEY); setConsult(null); }}>Done</Button>
          </div>
        ) : a.mustPay && consult.status === "in_progress" ? (
          <div className="p-3 border-t border-border space-y-2 bg-secondary/10">
            <p className="font-medium">Your free {FREE_MINUTES} minutes / {FREE_QUESTIONS} questions are used.</p>
            <Button size="sm" className="w-full" asChild><Link to="/book">Book a paid consultation to continue</Link></Button>
            <Button size="sm" variant="ghost" className="w-full" onClick={() => update("completed")}>End session</Button>
          </div>
        ) : (
          <div className="p-3 border-t border-border space-y-2">
            {consult.status === "in_progress" && consult.channel === "text" && (
              <div className="flex gap-2">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type a message…" className="h-8 text-xs" />
                <Button size="icon" className="h-8 w-8" onClick={send} aria-label="Send to lawyer"><Send className="h-3.5 w-3.5" /></Button>
              </div>
            )}
            <Button size="sm" variant="outline" className="w-full" onClick={() => update(consult.status === "waiting" ? "cancelled" : "completed")}>
              {consult.status === "waiting" ? "Cancel request" : "End session"}
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (verifyingDeposit) {
    return (
      <div className="h-[22rem] grid place-items-center p-3 text-xs text-muted-foreground">
        Confirming your deposit… your emergency request will be sent next.
      </div>
    );
  }

  if (depositStep) {
    return (
      <ScrollArea className="h-[22rem]">
        <div className="p-3 space-y-3 text-xs">
          <p className="font-display text-base flex items-center gap-1 text-destructive"><AlertTriangle className="h-4 w-4" />Emergency prepaid payment</p>
          <div className="rounded-md border border-border bg-muted p-3 space-y-1">
            <p className="text-2xl font-display">${EMERGENCY_DEPOSIT} <span className="text-xs font-body text-muted-foreground">CAD + HST</span></p>
            <p className="text-muted-foreground">Emergency prepaid deposit</p>
          </div>
          <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
            <li>Emergency requests are sent to every available lawyer first.</li>
            <li>The first 2 questions or 15 minutes (whichever comes first) are free. After that, time is billed at $6.25 CAD + HST per 10 minutes.</li><li>When the session ends, the charge is deducted from your deposit and you can get an invoice by email or in your account.</li>
            <li>The lawyer still completes a conflicts check before acting for you.</li>
            <li>For danger to life or safety, call 911.</li>
          </ul>
          {paying ? (
            <div className="space-y-2">
              <PaymentTestModeBanner />
              <StripeEmbeddedCheckout
                priceId={DEPOSIT_PRICE_ID}
                customerEmail={user?.email ?? undefined}
                userId={user?.id ?? undefined}
                returnUrl={`${window.location.origin}${window.location.pathname}?lx_deposit_paid=1&session_id={CHECKOUT_SESSION_ID}`}
              />
              <Button size="sm" variant="ghost" className="w-full" onClick={() => setPaying(false)}>Back</Button>
            </div>
          ) : (
            <>
              <label className="flex items-start gap-2">
                <Checkbox checked={depositAccepted} onCheckedChange={(v) => setDepositAccepted(v === true)} />
                <span>I agree to the ${EMERGENCY_DEPOSIT} + HST emergency prepaid deposit, billed at $6.25 + HST per 10 minutes after the free allowance.</span>
              </label>
              <Button size="sm" className="w-full" disabled={busy || !depositAccepted} onClick={submit}>Pay deposit and request emergency help</Button>
              <Button size="sm" variant="ghost" className="w-full" onClick={() => setDepositStep(false)}>Back</Button>
            </>
          )}
        </div>
      </ScrollArea>
    );
  }

  return (
    <ScrollArea className="h-[22rem]">
      <div className="p-3 space-y-3 text-xs">
        <LawyerList lawyers={lawyers} />
        <p className="text-muted-foreground">First {FREE_MINUTES} minutes or {FREE_QUESTIONS} questions are free. After that you'll be asked to book a paid consultation.{!user && " No account needed — you can create one after if you'd like to keep your history."}</p>
        <Input placeholder="Your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-8 text-xs" />
        <Input placeholder="Other people or businesses involved (for conflicts check)" value={form.parties} onChange={(e) => setForm({ ...form, parties: e.target.value })} className="h-8 text-xs" />
        <Textarea placeholder="Your question" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="text-xs min-h-16" />
        <div className="grid grid-cols-3 gap-1">
          {(Object.keys(channelLabels) as ConsultChannel[]).map((c) => {
            const Icon = icons[c];
            return (
              <Button key={c} type="button" size="sm" variant={form.channel === c ? "default" : "outline"} className="h-8 text-[10px] px-1" onClick={() => setForm({ ...form, channel: c })}>
                <Icon className="h-3 w-3 mr-1" />{channelLabels[c]}
              </Button>
            );
          })}
        </div>
        {lawyers.length > 0 && !offered.has(form.channel) && <p className="text-muted-foreground">No one online offers {channelLabels[form.channel].toLowerCase()} right now; your request will still be queued.</p>}
        {form.channel === "phone" && <Input placeholder="Phone number to call" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-8 text-xs" />}
        {lawyers.length > 0 && (
          <select className="w-full h-8 rounded-md border border-input bg-background px-2" value={form.lawyer} onChange={(e) => setForm({ ...form, lawyer: e.target.value })} aria-label="Preferred lawyer">
            <option value="">First available lawyer</option>
            {lawyers.map((l) => <option key={l.lawyer_id} value={l.lawyer_id}>{l.display_name}</option>)}
          </select>
        )}
        <label className="flex items-start gap-2 rounded-md border border-destructive/40 p-2">
          <Checkbox checked={form.emergency} onCheckedChange={(v) => setForm({ ...form, emergency: v === true })} />
          <span><span className="font-medium text-destructive flex items-center gap-1"><AlertTriangle className="h-3 w-3" />Emergency help</span>
            Alerts every available lawyer first. Requires a ${EMERGENCY_DEPOSIT} + HST prepaid deposit; after 2 free questions or 15 minutes, $6.25 + HST per 10 min. For danger to life, call 911.</span>
        </label>
        <Button size="sm" className="w-full" disabled={busy} onClick={submit}>{form.emergency ? "Request emergency help" : "Connect with a lawyer"}</Button>
        <p className="text-[9px] text-muted-foreground">A lawyer-client relationship starts only after a conflicts check and a lawyer agrees to act. Affiliate lawyers practise independently; LegalXpress pays and receives no referral fees.</p>
      </div>
    </ScrollArea>
  );
}

function LawyerList({ lawyers }: { lawyers: PresenceRow[] }) {
  if (lawyers.length === 0) return <p className="rounded-md bg-muted p-2">No lawyers are online this minute. Send a request and it will ping everyone as soon as they come online, or <Link to="/book" className="underline">book a consultation</Link>.</p>;
  return (
    <div className="space-y-1">
      <p className="font-medium">{lawyers.length} lawyer{lawyers.length > 1 ? "s" : ""} available now</p>
      {lawyers.map((l) => (
        <div key={l.lawyer_id} className="flex items-center gap-2 rounded-md bg-muted px-2 py-1">
          <Circle className="h-2 w-2 fill-current text-primary" />
          <span className="font-medium">{l.display_name}</span>
          {l.is_affiliate && <Badge variant="outline" className="text-[9px] px-1 py-0">Affiliate</Badge>}
          <span className="ml-auto text-muted-foreground">{l.channels.map((c) => channelLabels[c as ConsultChannel]).join(" · ")}</span>
        </div>
      ))}
    </div>
  );
}
