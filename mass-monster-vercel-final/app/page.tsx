
"use client";
import React, { useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dumbbell, Salad, PlayCircle } from "lucide-react";

const LIGHT_BG = "bg-white";
const LIGHT_SURFACE = "bg-slate-50";
const LIGHT_TEXT = "text-slate-800";

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q + " exercise gym machine form")}`;
const enhe = (en: string, he: string) => ({ en, he, video: yt(en) });

type Variant = { label: "Machine" | "Free Weights"; name: { en: string; he: string; video: string } };

type Exercise = {
  name: { en: string; he: string; video: string };
  sets: string;
  reps: string;
  rest?: string;
  technique?: string;
  variants?: Variant[];
};

type DayPlan = {
  title: string;
  warmup: Exercise[];
  blocks: { heading: string; exercises: Exercise[] }[];
  finisher?: Exercise[];
};

type Stage = "beginner" | "advanced" | "pro";

function variantPair(mEN: string, mHE: string, fEN: string, fHE: string): Variant[] {
  return [
    { label: "Machine", name: enhe(mEN, mHE) },
    { label: "Free Weights", name: enhe(fEN, fHE) },
  ];
}
function autoVariants(baseEN: string): Variant[] | null {
  const k = baseEN.toLowerCase();
  if (k.includes("incline") && k.includes("press")) return variantPair("Incline Chest Press Machine", "מכונת לחיצת חזה בשיפוע", "Incline Dumbbell Press", "לחיצת חזה בשיפוע עם דאמבלים");
  if ((k.includes("flat") && k.includes("press")) || k.includes("flat chest press")) return variantPair("Flat Chest Press Machine", "מכונת לחיצת חזה שטוחה", "Flat Barbell/Dumbbell Press", "לחיצת חזה שטוחה מוט/דאמבלים");
  if (k.includes("decline") && k.includes("press")) return variantPair("Decline Chest Press Machine", "מכונת לחיצת חזה שלילי", "Decline Barbell Press", "לחיצת חזה שלילית עם מוט");
  if (k.includes("pec deck") || k.includes("machine fly")) return variantPair("Pec Deck (Machine Fly)", "פרפר במכונה (פאק דק)", "Dumbbell Fly (Flat/Incline)", "פליי דאמבלים (שטוח/שיפוע)");
  if (k.includes("cable fly") || k.includes("crossovers")) return variantPair("Cable Fly / Crossovers", "קרוס כבלים", "Dumbbell Fly (Incline/Flat)", "פליי דאמבלים (שיפוע/שטוח)");
  if (k.includes("flat dumbbell press")) return variantPair("Flat Chest Press Machine", "מכונת לחיצת חזה שטוחה", "Flat Dumbbell Press", "לחיצת חזה עם דאמבלים");
  if (k.includes("lat pulldown")) return variantPair("Lat Pulldown Machine", "משיכת פולי עליון", "Assisted Pull-up (band) / Landmine Pull-down", "מתח בסיוע גומיה / לאנדמיין פול-דאון");
  if (k.includes("seated row")) return variantPair("Seated Row Machine", "חתירה בישיבה במכונה", "One-Arm Dumbbell Row", "חתירת דאמבל יד אחת");
  if (k.includes("t-bar row")) return variantPair("T-Bar Row Machine", "טי-בר במכונה", "Landmine Row", "לאנדמיין רואו");
  if (k.includes("straight-arm pulldown")) return variantPair("Straight-Arm Cable Pulldown", "פול-דאון ידיים ישרות", "Dumbbell Pullover", "פול-אובר דאמבל");
  if (k.includes("rope pushdown")) return variantPair("Cable Rope Pushdown", "פשיטת מרפקים בחבל (כבל)", "EZ-Bar Skull Crushers", "סקאל קרשרס עם מוט EZ");
  if (k.includes("overhead rope extension")) return variantPair("Cable Overhead Rope Extension", "פשיטת מרפק מעל הראש – חבל", "Overhead Dumbbell Triceps Extension", "פשיטת מרפק מעל הראש עם דאמבל");
  if (k.includes("close-grip press")) return variantPair("Close-Grip Chest Press Machine", "לחיצת חזה צרה – מכונה", "Close-Grip Barbell Bench Press", "לחיצת חזה צרה עם מוט");
  if (k.includes("preacher curl")) return variantPair("Preacher Curl Machine", "מכונת פריצ׳ר קארל", "EZ-Bar Preacher Curl (Bench)", "פריצ׳ר עם מוט EZ על ספסל");
  if (k.includes("incline dumbbell curl")) return variantPair("Biceps Curl Machine", "מכונת כפיפת מרפקים", "Incline Dumbbell Curl", "כפיפת מרפקים על ספסל שיפוע");
  if (k.includes("hammer curl")) return variantPair("Cable Rope Hammer Curl", "האמר קארל בכבל", "Dumbbell Hammer Curl", "האמר קארל עם דאמבלים");
  if (k.includes("shoulder press")) return variantPair("Shoulder Press Machine", "מכונת לחיצת כתפיים", "Seated Dumbbell Shoulder Press", "לחיצת כתפיים דאמבלים בישיבה");
  if (k.includes("lateral raise")) return variantPair("Lateral Raise Machine", "הרחקות לצד – מכונה", "Dumbbell Lateral Raise", "הרחקות לצד עם דאמבלים");
  if (k.includes("rear delt fly")) return variantPair("Rear Delt Fly Machine", "פליי כתף אחורית – מכונה", "Dumbbell/Cable Rear Delt Fly", "פליי כתף אחורית דאמבלים/כבל");
  if (k.includes("leg press")) return variantPair("Leg Press Machine", "לחיצת רגליים במכונה", "Back Squat (controlled)", "סקוואט גב (טווח נשלט)");
  if (k.includes("hack squat")) return variantPair("Hack Squat Machine", "האקסקוואט במכונה", "Front Barbell Squat", "סקוואט קדמי עם מוט");
  if (k.includes("leg extension")) return variantPair("Leg Extension Machine", "פשיטת רגליים במכונה", "Sissy Squat (supported) / Banded Quad Extension", "סיסי סקוואט נתמך / פשיטת קוואד עם רצועות");
  if (k.includes("seated leg curl")) return variantPair("Seated Leg Curl Machine", "כפיפת רגליים בישיבה", "Dumbbell Leg Curl (between feet)", "כפיפת רגליים עם דאמבל בין כפות הרגליים");
  if (k.includes("romanian deadlift")) return variantPair("Smith Machine Romanian Deadlift", "דדליפט רומני סמית׳", "Romanian Deadlift (Barbell/Dumbbells)", "דדליפט רומני מוט/דאמבלים");
  return null;
}

function SectionHeader({ icon: Icon, title, subtitle }: { icon: any; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="p-2 rounded-xl bg-slate-100"><Icon className="w-5 h-5" /></div>
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );
}

// Persistent weight per exercise/variant + rest timer per exercise
function WeightInput({ idKey, initial = "" }: { idKey: string; initial?: string }) {
  const [val, setVal] = useState<string>("");
  React.useEffect(()=>{ try { const saved = localStorage.getItem("mm_weight_"+idKey); setVal(saved ?? initial ?? ""); } catch { setVal(initial ?? ""); } }, [idKey, initial]);
  React.useEffect(()=>{ try { localStorage.setItem("mm_weight_"+idKey, val); } catch {} }, [val, idKey]);
  return <Input value={val} onChange={(e)=>setVal(e.target.value)} placeholder="kg" className="h-8 text-right" />;
}
function RestTimer({ suggested = 60 }: { suggested?: number }) {
  const [seconds, setSeconds] = useState<number>(suggested);
  const [left, setLeft] = useState<number>(seconds);
  const [run, setRun] = useState<boolean>(false);
  React.useEffect(()=>{ setLeft(seconds); }, [seconds]);
  React.useEffect(()=>{ if(!run) return; const id = setInterval(()=> setLeft(l=> (l<=1? (clearInterval(id),0) : l-1)), 1000); return ()=> clearInterval(id); }, [run]);
  const fmt = (s:number)=> `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  return (
    <div className="flex items-center gap-1">
      <select className="border border-slate-300 rounded px-1 py-0.5 text-[11px] bg-white" value={String(seconds)} onChange={(e)=> setSeconds(parseInt(e.target.value,10))}>
        {[45,60,75,90,120].map(v=> <option key={v} value={v}>{v}s</option>)}
      </select>
      <button className="border border-slate-300 rounded px-2 py-0.5 text-[11px] bg-white" onClick={()=> setRun(r=>!r)}>{run? 'Pause':'Start'}</button>
      <button className="border border-slate-300 rounded px-2 py-0.5 text-[11px] bg-white" onClick={()=> { setRun(false); setLeft(seconds); }}>Reset</button>
      <span className="text-[11px] tabular-nums px-1">{fmt(left)}</span>
    </div>
  );
}

function ExerciseRow({ ex }: { ex: Exercise }) {
  const variants = ex.variants && ex.variants.length ? ex.variants : (autoVariants(ex.name.en) || [{ label: "Machine", name: ex.name }]);
  const [choice, setChoice] = useState<Variant>(variants[0]);
  const suggested = useMemo(()=> Number(((ex.rest||'').match(/\\d{2,3}/)||[])[0]||60), [ex.rest]);
  const weightKey = (choice.name.en + '_' + choice.label).replace(/\\s+/g,'-');
  return (
    <div className="grid grid-cols-12 items-start gap-2 py-3 border-b border-slate-200 last:border-none">
      <div className="col-span-7">
        <div className="font-medium leading-tight">{choice.name.en}</div>
        <div className="text-xs text-slate-500">{choice.name.he}</div>
        <div className="mt-1 flex items-center gap-2">
          <select className="border border-slate-300 rounded-md px-2 py-1 text-xs bg-white" value={choice.label}
            onChange={(e)=>{ const nx = variants.find(v=>v.label===e.target.value as any) || variants[0]; setChoice(nx); }}>
            {variants.map((v,i)=> <option key={i} value={v.label}>{v.label}</option>)}
          </select>
          <a href={choice.name.video} target="_blank" className="text-xs underline inline-flex items-center gap-1"><PlayCircle className="w-4 h-4"/>Video</a>
        </div>
      </div>
      <div className="col-span-3 text-xs leading-tight">
        <div>Sets: <span className="font-semibold">{ex.sets}</span></div>
        <div>Reps: <span className="font-semibold">{ex.reps}</span></div>
        {ex.rest && <div>Rest: <span className="font-semibold">{ex.rest}</span></div>}
        {ex.technique && <div className="text-[11px] text-slate-500">{ex.technique}</div>}
        <div className="mt-2"><RestTimer suggested={suggested} /></div>
      </div>
      <div className="col-span-2 flex flex-col items-end gap-2">
        <WeightInput idKey={weightKey} />
      </div>
    </div>
  );
}

function DayCard({ plan }: { plan: DayPlan }) {
  return (
    <Card className={`${LIGHT_SURFACE} shadow-sm rounded-2xl border border-slate-200 overflow-hidden`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2"><Dumbbell className="w-4 h-4" />{plan.title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="warmup">
            <AccordionTrigger>Warm-up (חימום)</AccordionTrigger>
            <AccordionContent>
              {plan.warmup.map((ex, i)=> <ExerciseRow key={i} ex={ex} />)}
            </AccordionContent>
          </AccordionItem>
          {plan.blocks.map((b, i)=> (
            <AccordionItem key={i} value={`b${i}`}>
              <AccordionTrigger>{b.heading}</AccordionTrigger>
              <AccordionContent>
                {b.exercises.map((ex, j)=> <ExerciseRow key={j} ex={ex} />)}
              </AccordionContent>
            </AccordionItem>
          ))}
          {plan.finisher && (
            <AccordionItem value="fin">
              <AccordionTrigger>Finisher</AccordionTrigger>
              <AccordionContent>
                {plan.finisher.map((ex, i)=> <ExerciseRow key={i} ex={ex} />)}
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}

function SectionHeaderComp({ icon: Icon, title, subtitle }: { icon: any; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="p-2 rounded-xl bg-slate-100"><Icon className="w-5 h-5" /></div>
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );
}

function WorkoutStage({ stage }: { stage: Stage }) {
  const data = stage === "beginner" ? w_beginner : stage === "advanced" ? w_advanced : w_pro;
  const subtitle = stage === "beginner" ? "Now" : stage === "advanced" ? "4 months" : "12+ months";
  return (
    <div className="space-y-4">
      <SectionHeaderComp icon={Dumbbell} title={`Workouts — ${stage.toUpperCase()}`} subtitle={subtitle} />
      {data.map((d, i)=> <DayCard key={i} plan={d} />)}
    </div>
  );
}

function MacroLine({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between py-1 text-sm"><span className="text-slate-500">{label}</span><span className="font-semibold">{value}</span></div>;
}

function NutritionStage({ stage }: { stage: Stage }) {
  const d = nutrition[stage];
  const title = stage === "beginner" ? "Beginner (Now)" : stage === "advanced" ? "Advanced (4 months)" : "Pro (12+ months)";
  return (
    <div className="space-y-4">
      <SectionHeaderComp icon={Salad} title={`Nutrition — ${title}`} />
      <Card className="rounded-2xl border border-slate-200 shadow-sm">
        <CardContent className="pt-4">
          <MacroLine label="Calories" value={d.kcal} />
          <MacroLine label="Protein" value={d.protein} />
          <MacroLine label="Carbs" value={d.carbs} />
          <MacroLine label="Fat" value={d.fat} />
        </CardContent>
      </Card>
      {d.meals.map((m, i)=> (
        <Card key={i} className="rounded-2xl border border-slate-200">
          <CardHeader className="pb-2"><CardTitle className="text-base">{m.title}</CardTitle></CardHeader>
          <CardContent className="pt-0">
            <ul className="list-disc pl-5 text-sm space-y-1">
              {m.items.map((it, j)=> <li key={j}>{it}</li>)}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ---------------- DATA (copied from your latest app) ----------------
const w_beginner: DayPlan[] = [
  {
    title: "Day 1 — Chest + Biceps",
    warmup: [
      { name: enhe("Treadmill (Easy)", "הליכון קל"), sets: "1", reps: "5 min", rest: "—" },
      { name: enhe("Face Pull (cable) – light", "פייס פול קל"), sets: "2", reps: "20", rest: "30–45s" },
      { name: enhe("Incline Chest Press Machine – warm-up", "מכונת לחיצת חזה שיפוע – חימום"), sets: "2", reps: "15", rest: "45–60s" },
    ],
    blocks: [
      { heading: "Chest — heavy to pump", exercises: [
        { name: enhe("Incline Chest Press Machine", "מכונת לחיצת חזה בשיפוע"), sets: "4", reps: "10–12", rest: "90–120s", technique: "Last set optional DROP" },
        { name: enhe("Flat Chest Press Machine", "מכונת לחיצת חזה שטוחה"), sets: "3", reps: "10–12", rest: "90s" },
        { name: enhe("Pec Deck (Machine Fly)", "פאק דק / פרפר במכונה"), sets: "3", reps: "15–20", rest: "60s" },
        { name: enhe("Cable Fly – High to Low", "קרוס – גבוה לנמוך"), sets: "2", reps: "15–20", rest: "45–60s" },
      ]},
      { heading: "Biceps / Brachialis", exercises: [
        { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר קארל"), sets: "3", reps: "10–12", rest: "75s" },
        { name: enhe("Incline Dumbbell Curl", "כפיפת מרפקים על ספסל שיפוע"), sets: "3", reps: "12–15", rest: "60–75s" },
        { name: enhe("Hammer Curl (DB or rope)", "האמר קארל (דאמבלים/חבל)"), sets: "3", reps: "12–15", rest: "60–75s", technique: "Brachialis focus" },
      ]},
    ],
    finisher: [ { name: enhe("Giant Set: Incline Press → Cable Fly → Cable Hammer Curl", "ענק: לחיצת שיפוע → קרוס → האמר כבל"), sets: "2", reps: "15 each", rest: "—", technique: "0–20s transition" } ],
  },
  {
    title: "Day 2 — Back (Width-first) + Triceps",
    warmup: [
      { name: enhe("Bike (Easy)", "אופניים קלים"), sets: "1", reps: "4 min", rest: "—" },
      { name: enhe("Face Pull – light", "פייס פול קל"), sets: "2", reps: "20", rest: "30–45s" },
      { name: enhe("Lat Pulldown – warm-up", "משיכת פולי עליון – חימום"), sets: "1", reps: "15", rest: "45–60s" },
    ],
    blocks: [
      { heading: "Back – width → thickness", exercises: [
        { name: enhe("Lat Pulldown – Wide Grip (Machine)", "פולי עליון אחיזה רחבה"), sets: "4", reps: "10–12", rest: "90s", technique: "Last set DROP" },
        { name: enhe("Seated Row Machine", "חתירה בישיבה במכונה"), sets: "3", reps: "12–15", rest: "90s" },
        { name: enhe("T-Bar Row Machine", "טי-בר במכונה"), sets: "3", reps: "10–12", rest: "90s" },
      ]},
      { heading: "Triceps", exercises: [
        { name: enhe("Rope Pushdown", "פשיטת מרפקים בחבל"), sets: "3", reps: "12–15", rest: "60–75s" },
        { name: enhe("Overhead Rope Extension", "פשיטת מרפק מעל הראש – חבל"), sets: "3", reps: "12–15", rest: "60–75s" },
      ]},
    ],
  },
  {
    title: "Day 3 — Legs + Shoulders",
    warmup: [
      { name: enhe("Elliptical (Easy)", "אליפטיקל קל"), sets: "1", reps: "5 min", rest: "—" },
      { name: enhe("Leg Extension – warm-up", "פשיטת רגליים – חימום"), sets: "1", reps: "20", rest: "30–45s" },
    ],
    blocks: [
      { heading: "Legs", exercises: [
        { name: enhe("Leg Press", "לחיצת רגליים"), sets: "4", reps: "10–12", rest: "120s" },
        { name: enhe("Hack Squat Machine", "האק סקוואט במכונה"), sets: "3", reps: "10–12", rest: "120s" },
        { name: enhe("Leg Extension", "פשיטת רגליים"), sets: "3", reps: "15–20", rest: "75s" },
        { name: enhe("Seated Leg Curl", "כפיפת רגליים בישיבה"), sets: "3", reps: "15–20", rest: "75s" },
      ]},
      { heading: "Shoulders", exercises: [
        { name: enhe("Shoulder Press Machine", "מכונת לחיצת כתפיים"), sets: "3", reps: "10–12", rest: "90s" },
        { name: enhe("Side Lateral Raise Machine", "הרחקות לצד – מכונה"), sets: "3", reps: "12–15", rest: "75s" },
      ]},
    ],
  },
  {
    title: "Day 4 — Chest + Arms (Pump)",
    warmup: [
      { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "1", reps: "20", rest: "30–45s" },
      { name: enhe("Rope Pushdown – light", "פשיטת מרפקים חבל – קל"), sets: "1", reps: "20", rest: "30–45s" },
    ],
    blocks: [
      { heading: "Chest Pump", exercises: [
        { name: enhe("Incline Press Machine", "מכונת לחיצת חזה בשיפוע"), sets: "4", reps: "10–12", rest: "90s" },
        { name: enhe("Flat Dumbbell Press", "לחיצת חזה עם דאמבלים"), sets: "3", reps: "10–12", rest: "90s" },
        { name: enhe("Cable Crossovers (Mid)", "קרוס כבלים – אמצע"), sets: "3", reps: "15–20", rest: "75s" },
      ]},
      { heading: "Arms Pump (Biceps + Triceps)", exercises: [
        { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "3", reps: "12–15", rest: "75s" },
        { name: enhe("Hammer Curl (DB/Rope)", "האמר קארל (דאמבלים/חבל)"), sets: "3", reps: "12–15", rest: "75s" },
        { name: enhe("Skull Crushers (EZ Bar)", "לחיצה צרפתית – EZ"), sets: "3", reps: "12–15", rest: "75s" },
      ]},
    ],
    finisher: [ { name: enhe("Giant: Cable Fly → Cable Curl → Rope Pushdown", "ענק: קרוס → כפיפת כבל → פושדאון"), sets: "2", reps: "15 each", rest: "—" } ],
  },
];

const w_advanced: DayPlan[] = [
  { title: "Day 1 — Chest + Biceps (Adv)", warmup: [ { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "2", reps: "15", rest: "30–45s" }, { name: enhe("Incline Press – warm-up", "לחיצת שיפוע – חימום"), sets: "1", reps: "15", rest: "45–60s" } ], blocks: [
    { heading: "Chest", exercises: [
      { name: enhe("Incline Press Machine", "לחיצת חזה בשיפוע – מכונה"), sets: "5", reps: "8–10", rest: "120s", technique: "Last set REST–PAUSE" },
      { name: enhe("Flat Press Machine", "לחיצת חזה שטוחה – מכונה"), sets: "4", reps: "10–12", rest: "90s", technique: "Last set DROP" },
      { name: enhe("Decline Press Machine", "לחיצת חזה בשיפוע שלילי – מכונה"), sets: "3", reps: "10–12", rest: "90s" },
      { name: enhe("Pec Deck", "פאק דק"), sets: "3", reps: "15–20", rest: "75s" },
      { name: enhe("Cable Fly High→Low", "קרוס גבוה לנמוך"), sets: "3", reps: "20", rest: "60s", technique: "Last set DROP" },
    ]},
    { heading: "Biceps / Brachialis", exercises: [
      { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "4", reps: "10–12", rest: "75s", technique: "Last set DROP" },
      { name: enhe("Incline DB Curl", "כפיפת מרפקים שיפוע"), sets: "3", reps: "12–15", rest: "75s" },
      { name: enhe("Hammer Curl (DB/Rope)", "האמר קארל"), sets: "3", reps: "12–15", rest: "75s", technique: "Brachialis focus" },
    ]},
  ]},
  { title: "Day 2 — Back + Triceps (Adv)", warmup: [ { name: enhe("Face Pull – light", "פייס פול קל"), sets: "2", reps: "20", rest: "30–45s" }, { name: enhe("Pulldown – warm-up", "פול-דאון – חימום"), sets: "1", reps: "15", rest: "45–60s" } ], blocks: [
    { heading: "Back", exercises: [
      { name: enhe("Lat Pulldown – Wide", "משיכת עליון רחבה"), sets: "5", reps: "10–12", rest: "90s", technique: "Last set DROP" },
      { name: enhe("Medium-Grip Pulldown", "פול-דאון אחיזה בינונית"), sets: "4", reps: "10–12", rest: "90s" },
      { name: enhe("Seated Row Machine", "חתירה בישיבה"), sets: "4", reps: "12–15", rest: "90s" },
      { name: enhe("T-Bar Row", "טי-בר"), sets: "3", reps: "10–12", rest: "90s" },
    ]},
    { heading: "Triceps", exercises: [
      { name: enhe("Rope Pushdown", "פשיטת מרפקים בחבל"), sets: "4", reps: "12–15", rest: "75s", technique: "Last set DROP" },
      { name: enhe("Overhead Rope Extension", "פשיטת מרפק מעל הראש"), sets: "3", reps: "12–15", rest: "75s" },
      { name: enhe("Close-Grip Press Machine", "לחיצת חזה צרה – מכונה"), sets: "3", reps: "8–10", rest: "90s" },
    ]},
  ]},
  { title: "Day 3 — Legs + Shoulders (Adv)", warmup: [ { name: enhe("Bike (Easy)", "אופניים קלים"), sets: "1", reps: "5 min", rest: "—" }, { name: enhe("Leg Extension – warm-up", "פשיטת רגליים – חימום"), sets: "1", reps: "20", rest: "30–45s" } ], blocks: [
    { heading: "Legs", exercises: [
      { name: enhe("Leg Press", "לחיצת רגליים"), sets: "5", reps: "10–12", rest: "120s", technique: "Last set DROP" },
      { name: enhe("Hack Squat Machine", "האקסקוואט"), sets: "4", reps: "10–12", rest: "120s" },
      { name: enhe("Romanian Deadlift", "דדליפט רומני"), sets: "4", reps: "8–10", rest: "120s" },
      { name: enhe("Leg Extension", "פשיטת רגליים"), sets: "3", reps: "20", rest: "75s", technique: "DROP + Partials" },
      { name: enhe("Seated Leg Curl", "כפיפת רגליים בישיבה"), sets: "3", reps: "20", rest: "75s" },
    ]},
    { heading: "Shoulders", exercises: [
      { name: enhe("Shoulder Press Machine", "לחיצת כתפיים – מכונה"), sets: "4", reps: "10–12", rest: "90s" },
      { name: enhe("Side Lateral Raise Machine", "הרחקות לצד – מכונה"), sets: "4", reps: "15–20", rest: "75s", technique: "Last set DROP" },
      { name: enhe("Rear Delt Fly Machine", "פליי כתף אחורית – מכונה"), sets: "3", reps: "15–20", rest: "75s" },
    ]},
  ]},
  { title: "Day 4 — Chest + Arms Pump (Adv)", warmup: [ { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "1", reps: "20", rest: "30–45s" }, { name: enhe("Rope Pushdown – light", "פושדאון קל"), sets: "1", reps: "20", rest: "30–45s" } ], blocks: [
    { heading: "Chest Pump", exercises: [
      { name: enhe("Incline Press Machine", "לחיצת שיפוע – מכונה"), sets: "4", reps: "10–12", rest: "90s", technique: "REST–PAUSE last" },
      { name: enhe("Flat Dumbbell Press", "לחיצת דאמבלים שטוחה"), sets: "4", reps: "10–12", rest: "90s", technique: "DROP last" },
      { name: enhe("Cable Crossovers", "קרוס כבלים"), sets: "4", reps: "15–20", rest: "75s" },
      { name: enhe("Pec Deck", "פאק דק"), sets: "3", reps: "20–25", rest: "60–75s" },
    ]},
    { heading: "Arms Pump", exercises: [
      { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "3", reps: "12–15", rest: "75s", technique: "DROP last" },
      { name: enhe("Hammer Curl (DB/Rope)", "האמר קארל"), sets: "3", reps: "12–15", rest: "75s", technique: "Brachialis focus" },
      { name: enhe("Skull Crushers (EZ)", "סקאל קרשרס (EZ)"), sets: "3", reps: "12–15", rest: "75s", technique: "DROP last" },
      { name: enhe("Rope Pushdowns", "פושדאון בחבל"), sets: "3", reps: "15–20", rest: "75s" },
    ]},
  ]},
];

const w_pro: DayPlan[] = [
  { title: "Day 1 — Chest + Biceps (PRO)", warmup: [ { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "2", reps: "20", rest: "30–45s" }, { name: enhe("Incline Press – warm-up", "לחיצת שיפוע – חימום"), sets: "1", reps: "15", rest: "45–60s" } ], blocks: [
    { heading: "Chest – max volume", exercises: [
      { name: enhe("Incline Press Machine", "לחיצת חזה בשיפוע – מכונה"), sets: "6", reps: "8–10", rest: "120s", technique: "REST–PAUSE last" },
      { name: enhe("Flat Press Machine", "לחיצת חזה שטוחה – מכונה"), sets: "5", reps: "10–12", rest: "90s", technique: "DROP each set" },
      { name: enhe("Decline Press Machine", "לחיצת חזה שלילי – מכונה"), sets: "4", reps: "10–12", rest: "90s" },
      { name: enhe("Pec Deck", "פאק דק"), sets: "4", reps: "15–20", rest: "75s", technique: "DROP last" },
      { name: enhe("Cable Fly High→Low", "קרוס גבוה לנמוך"), sets: "4", reps: "20–25", rest: "60–75s" },
    ]},
    { heading: "Biceps / Brachialis", exercises: [
      { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "4", reps: "10–12", rest: "75s", technique: "REST–PAUSE last" },
      { name: enhe("Incline DB Curl", "כפיפת מרפקים על ספסל שיפוע"), sets: "4", reps: "12–15", rest: "75s" },
      { name: enhe("Hammer Curl (DB/Rope)", "האμερ קארל"), sets: "4", reps: "12–15", rest: "75s", technique: "DROP last – Brachialis" },
    ]},
  ], finisher: [ { name: enhe("Giant: Incline Press → Cable Fly → EZ-Bar Curl → Rope Pushdown", "ענק: לחיצת שיפוע → קרוס → כפיפת EZ → פושדאון"), sets: "3", reps: "15 each", rest: "—" } ] },
  { title: "Day 2 — Back + Triceps (PRO)", warmup: [ { name: enhe("Face Pull – light", "פייס פול קל"), sets: "2", reps: "20", rest: "30–45s" }, { name: enhe("Pulldown – warm-up", "פול-דאון – חימום"), sets: "1", reps: "15", rest: "45–60s" } ], blocks: [
    { heading: "Back", exercises: [
      { name: enhe("Lat Pulldown – Wide", "פול-דאון רחב"), sets: "6", reps: "10–12", rest: "90s", technique: "REST–PAUSE last" },
      { name: enhe("Medium-Grip Pulldown", "פול-דאון בינוני"), sets: "5", reps: "10–12", rest: "90s", technique: "DROP last" },
      { name: enhe("Seated Row Machine", "חתירה בישיבה"), sets: "4", reps: "12–15", rest: "90s" },
      { name: enhe("T-Bar Row", "טי-בר"), sets: "4", reps: "10–12", rest: "90s" },
    ]},
    { heading: "Triceps", exercises: [
      { name: enhe("Rope Pushdown", "פושדאון בחבל"), sets: "4", reps: "12–15", rest: "75s", technique: "DROP last" },
      { name: enhe("Overhead Rope Extension", "פשיטת מרפק מעל הראש – חבל"), sets: "4", reps: "12–15", rest: "75s" },
      { name: enhe("Close-Grip Press Machine", "לחיצה צרה – מכונה"), sets: "4", reps: "8–10", rest: "90s" },
    ]},
  ]},
  { title: "Day 3 — Legs + Shoulders (PRO)", warmup: [ { name: enhe("Bike (Easy)", "אופניים קלים"), sets: "1", reps: "5 min", rest: "—" }, { name: enhe("Leg Extension – warm-up", "פשיטת רגליים – חימום"), sets: "1", reps: "20", rest: "30–45s" } ], blocks: [
    { heading: "Legs", exercises: [
      { name: enhe("Leg Press", "לחיצת רגליים"), sets: "6", reps: "10–12", rest: "120s", technique: "DROP last" },
      { name: enhe("Hack Squat Machine", "האקסקוואט"), sets: "5", reps: "10–12", rest: "120s" },
      { name: enhe("Romanian Deadlift", "דדליפט רומני"), sets: "4", reps: "8–10", rest: "120s" },
      { name: enhe("Leg Extension", "פשיטת רגליים"), sets: "4", reps: "20", rest: "75s", technique: "DROP + Partials" },
      { name: enhe("Seated Leg Curl", "כפיפת רגליים בישיבה"), sets: "4", reps: "20", rest: "75s" },
    ]},
    { heading: "Shoulders", exercises: [
      { name: enhe("Shoulder Press Machine", "לחיצת כתפיים מכונה"), sets: "4", reps: "8–10", rest: "90s" },
      { name: enhe("Side Lateral Raise Machine", "הרחקות לצד מכונה"), sets: "5", reps: "15–20", rest: "75s", technique: "DROP each set" },
      { name: enhe("Rear Delt Fly Machine", "פליי כתף אחורית"), sets: "4", reps: "15–20", rest: "75s" },
    ]},
  ]},
  { title: "Day 4 — Chest + Arms (PRO Pump)", warmup: [ { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "1", reps: "20", rest: "30–45s" }, { name: enhe("Rope Pushdown – light", "פושדאון קל"), sets: "1", reps: "20", rest: "30–45s" } ], blocks: [
    { heading: "Chest Pump", exercises: [
      { name: enhe("Incline Press Machine", "לחיצת שיפוע – מכונה"), sets: "5", reps: "8–10", rest: "90s", technique: "REST–PAUSE last" },
      { name: enhe("Flat Dumbbell Press", "לחיצת דאמבלים שטוחה"), sets: "5", reps: "10–12", rest: "90s", technique: "DROP last" },
      { name: enhe("Cable Crossovers (Mid)", "קרוס כבלים – אמצע"), sets: "5", reps: "20", rest: "75s" },
      { name: enhe("Pec Deck", "פאק דק"), sets: "4", reps: "25", rest: "60–75s" },
    ]},
    { heading: "Arms Pump", exercises: [
      { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "4", reps: "12–15", rest: "75s", technique: "DROP last" },
      { name: enhe("Incline DB Curl", "כפיפת מרפקים שיפוע"), sets: "4", reps: "12–15", rest: "75s" },
      { name: enhe("Hammer Curl (DB/Rope)", "האמר קארל"), sets: "4", reps: "15", rest: "75s", technique: "DROP last – Brachialis" },
      { name: enhe("Skull Crushers (EZ)", "סקאל קרשרס (EZ)"), sets: "4", reps: "12–15", rest: "75s", technique: "DROP last" },
      { name: enhe("Rope Pushdowns", "פושדאון בחבל"), sets: "4", reps: "20", rest: "75s" },
      { name: enhe("Overhead Rope Extension", "פשיטת מרפק מעל הראש"), sets: "4", reps: "15", rest: "75s" },
    ]},
  ]},
];

const nutrition = {
  beginner: { kcal: "~1900–2000 kcal", protein: "~210 g", carbs: "~155–160 g", fat: "~35–40 g", meals: [
    { title: "Meal 1 (Lunch — around workout)", items: ["250g Chicken/Turkey breast or lean steak (~55g protein)", "200g cooked Rice/Quinoa/Wholewheat Pasta (~45g carbs)", "Green veg (free)", "1 tbsp Tahini or Olive oil (~100 kcal)"]},
    { title: "Meal 2 (Dinner)", items: ["250g Lean Beef (sirloin/rump/5% mince) (~55g protein)", "250g cooked Sweet potato/Rice/Potato (~55g carbs)", "Salad (tomato/cucumber/pepper/lettuce)", "1 tbsp Tahini or Olive oil"]},
    { title: "Supplements", items: ["Whey protein — 2 scoops (~50g protein)", "Creatine 5g", "(Optional) EAA/BCAA intra-workout"]},
  ]},
  advanced: { kcal: "~2100–2200 kcal", protein: "~210–220 g", carbs: "~120–130 g", fat: "~35–40 g", meals: [
    { title: "Meal 1 (Lunch — around workout)", items: ["300g Chicken/Turkey/Lean beef (~65g protein)", "250g cooked Rice/Pasta/Quinoa (~55g carbs)", "Greens (free)", "1 tbsp Tahini/Olive oil"]},
    { title: "Meal 2 (Dinner)", items: ["300g Lean Beef (~65g protein)", "250g cooked Sweet potato/Rice/Potato (~55g carbs)", "Salad", "1 tbsp Tahini/Olive oil"]},
    { title: "Supplements", items: ["Whey 2 scoops (~50g)", "Creatine 5g", "EAA/BCAA intra"]},
  ]},
  pro: { kcal: "~2400–2500 kcal", protein: "~220–230 g", carbs: "~140–150 g", fat: "~40–45 g", meals: [
    { title: "Meal 1 (Lunch — around workout)", items: ["350g Chicken/Turkey/Lean beef (~75g protein)", "300g cooked Pasta (wholewheat)/Rice (~70g carbs)", "Greens", "1.5 tbsp Tahini/Olive oil"]},
    { title: "Meal 2 (Dinner)", items: ["350g Lean Beef (~75g protein)", "300g cooked Sweet potato/Rice/Potato (~70g carbs)", "Salad", "1.5 tbsp Tahini/Olive oil"]},
    { title: "Supplements", items: ["Whey 2 scoops (~50g)", "Creatine 5g", "EAA/BCAA intra"]},
  ]},
};

export default function App() {
  return (
    <main className={`${LIGHT_BG} ${LIGHT_TEXT} min-h-dvh w-full font-sans`}>
      <div className="mx-auto max-w-screen-sm px-4 py-5">
        <header className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight">Mass Monster • iPhone Training & Nutrition</h1>
          <p className="text-sm text-slate-500">Machine/Free-Weights variants · Variant-linked video · Auto-saved weights · Per-exercise rest timer · Light-only</p>
        </header>

        <Tabs defaultValue="workouts" className="w-full">
          <TabsList className="grid grid-cols-2 rounded-2xl bg-slate-100">
            <TabsTrigger value="workouts" className="data-[state=active]:bg-white rounded-xl">Workouts</TabsTrigger>
            <TabsTrigger value="nutrition" className="data-[state=active]:bg-white rounded-xl">Nutrition</TabsTrigger>
          </TabsList>

          <TabsContent value="workouts" className="mt-4">
            <Tabs defaultValue="beginner" className="w-full">
              <TabsList className="grid grid-cols-3 rounded-2xl bg-slate-100">
                <TabsTrigger value="beginner" className="data-[state=active]:bg-white rounded-xl text-xs">Beginner (Now)</TabsTrigger>
                <TabsTrigger value="advanced" className="data-[state=active]:bg-white rounded-xl text-xs">Advanced (4m)</TabsTrigger>
                <TabsTrigger value="pro" className="data-[state=active]:bg-white rounded-xl text-xs">Pro (12m+)</TabsTrigger>
              </TabsList>
              <div className="mt-3"/>
              <TabsContent value="beginner"><WorkoutStage stage="beginner"/></TabsContent>
              <TabsContent value="advanced"><WorkoutStage stage="advanced"/></TabsContent>
              <TabsContent value="pro"><WorkoutStage stage="pro"/></TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="nutrition" className="mt-4">
            <Tabs defaultValue="beginner" className="w-full">
              <TabsList className="grid grid-cols-3 rounded-2xl bg-slate-100">
                <TabsTrigger value="beginner" className="data-[state=active]:bg-white rounded-xl text-xs">Beginner (Now)</TabsTrigger>
                <TabsTrigger value="advanced" className="data-[state=active]:bg-white rounded-xl text-xs">Advanced (4m)</TabsTrigger>
                <TabsTrigger value="pro" className="data-[state=active]:bg-white rounded-xl text-xs">Pro (12m+)</TabsTrigger>
              </TabsList>
              <div className="mt-3"/>
              <TabsContent value="beginner"><NutritionStage stage="beginner"/></TabsContent>
              <TabsContent value="advanced"><NutritionStage stage="advanced"/></TabsContent>
              <TabsContent value="pro"><NutritionStage stage="pro"/></TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>

        <footer className="mt-8 text-center text-xs text-slate-500">
          Built for iPhone • Light-only • Variant-linked videos • Auto-saved weights • Per-exercise rest timer
        </footer>
      </div>
    </main>
  );
}
