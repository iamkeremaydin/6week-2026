"use client";

import { useState } from "react";
import { CalendarView } from "@/components/calendar/CalendarView";
import { usePlace } from "@/hooks/usePlace";
import { useToday } from "@/hooks/useToday";
import { getOpeningYear } from "@/lib/calendar/opening-year";

const RHYTHM = { workWeeks: 6, restWeeks: 1, weekStartsOn: 1 } as const;

function Calendar({ today }: { today: Date }) {
  const { place, getLatest, open, change } = usePlace();
  // An address that means a cycle or a month without naming its year was saved in the year of its day
  const [isPlain] = useState(place.cycle === undefined && place.month === undefined);
  // Decided once a day, so that writing or removing a name never changes the year on screen
  const [opening, setOpening] = useState(() => ({ today, year: getOpeningYear(today, RHYTHM, isPlain) }));
  if (opening.today !== today) setOpening({ today, year: getOpeningYear(today, RHYTHM, isPlain) });

  return <CalendarView today={today} defaultYear={opening.year} place={place} getLatestPlace={getLatest} onOpen={open} onChange={change} {...RHYTHM} />;
}

export default function Home() {
  const today = useToday();
  return today && <Calendar today={today} />;
}
