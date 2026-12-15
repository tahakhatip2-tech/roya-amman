"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { JobTitle } from "@/features/operations/domain";
import { jobTitleIcon } from "./job-title-icon";
import { useText } from "./providers";

export function JobTitleSlider({
  titles,
  value,
  onChange,
}: {
  titles: JobTitle[];
  value: string;
  onChange: (id: string) => void;
}) {
  const t = useText();
  const track = useRef<HTMLDivElement>(null);
  const active = titles.filter((title) => title.is_active);

  function scroll(direction: number) {
    track.current?.scrollBy({ left: direction * 240, behavior: "smooth" });
  }

  if (!active.length) return null;

  return (
    <div className="title-slider" dir={t("rtl", "ltr")}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="title-slider-arrow"
        onClick={() => scroll(-1)}
        aria-label={t("السابق", "Previous")}
      >
        <ChevronRight size={16} />
      </Button>
      <div className="title-track" ref={track} role="tablist" aria-label={t("المسميات الوظيفية", "Job titles")}>
        {active.map((title) => {
          const Icon = jobTitleIcon(title.icon);
          const selected = value === title.id;
          return (
            <button
              type="button"
              role="tab"
              aria-selected={selected}
              key={title.id}
              className={`title-pill${selected ? " is-active" : ""}`}
              style={
                {
                  "--pill-accent": title.color || "#16a34a",
                } as React.CSSProperties
              }
              onClick={() => onChange(title.id)}
            >
              <Icon size={15} />
              <span>{title.name}</span>
            </button>
          );
        })}
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="title-slider-arrow"
        onClick={() => scroll(1)}
        aria-label={t("التالي", "Next")}
      >
        <ChevronLeft size={16} />
      </Button>
    </div>
  );
}
