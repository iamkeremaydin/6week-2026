"use client";

import { CalendarView } from "@/components/calendar/CalendarView";
import { usePlace } from "@/hooks/usePlace";
import { useToday } from "@/hooks/useToday";
import { getNearestSupportedYear } from "@/lib/calendar/years";

function Calendar({ today }: { today: Date }) {
  const { place, open, change, goUp } = usePlace();

  return (
    <CalendarView
      today={today}
      // Without a picked year the calendar follows the date, so it moves on by itself at New Year
      defaultYear={getNearestSupportedYear(today.getFullYear())}
      place={place}
      onOpen={open}
      onChange={change}
      onGoUp={goUp}
      workWeeks={6}
      restWeeks={1}
      weekStartsOn={1}
    />
  );
}

export default function Home() {
  const today = useToday();
  return today && <Calendar today={today} />;
}
