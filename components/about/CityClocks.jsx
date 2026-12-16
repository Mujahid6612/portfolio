import React, { useEffect, useState } from "react";

const cities = [
  { name: "Lahore", note: "Where I live and work", zone: "Asia/Karachi" },
  { name: "Riyadh", note: "Client team for Refill", zone: "Asia/Riyadh" },
  { name: "Oslo", note: "Foodly's shoppers", zone: "Europe/Oslo" },
];

const DAY = 24 * 60;

function timeIn(zone, now) {
  const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .format(now)
    .split(":")
    .map(Number);
  const label = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(now);
  return { label, position: ((h * 60 + m) / DAY) * 100 };
}

/** Live local time in each city, with a marker on a 24-hour line */
const CityClocks = () => {
  const [now, setNow] = useState(null); // set in the browser, so the server HTML matches

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <ul className="mt-7 space-y-6">
      {cities.map((city) => {
        const time = now && timeIn(city.zone, now);
        return (
          <li key={city.name}>
            <div className="flex items-baseline justify-between gap-4">
              <p>
                <span className="font-medium text-white">{city.name}</span>
                <span className="ml-2.5 text-sm text-zinc-400">{city.note}</span>
              </p>
              <p className="shrink-0 font-display text-lg font-semibold tabular-nums text-white">{time ? time.label : "–"}</p>
            </div>
            {/* Darker at night, lighter in the middle of the day */}
            <div
              aria-hidden="true"
              className="relative mt-3 h-1.5 rounded-full bg-[linear-gradient(to_right,#141a17_20%,#2f6f58_42%,#2f6f58_62%,#141a17_88%)]"
            >
              {time && (
                <span
                  style={{ left: `${time.position}%` }}
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-panel bg-accent"
                />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default CityClocks;
