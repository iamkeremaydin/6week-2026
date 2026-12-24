"use client";

import { useState } from "react";
import { CalendarView } from "@/components/calendar/CalendarView";
import { useToday } from "@/hooks/useToday";
import { getNearestSupportedYear } from "@/lib/calendar/years";

export default function Home() {
  // null follows the current date, so the calendar moves on by itself at New Year
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const today = useToday();

  if (!today) {
    return null;
  }

  const currentYear = getNearestSupportedYear(today.getFullYear());

  return (
    <CalendarView
      year={selectedYear ?? currentYear}
      onYearChange={(year) => setSelectedYear(year === currentYear ? null : year)}
      workWeeks={6}
      restWeeks={1}
      weekStartsOn={1}
    />
  );
}
