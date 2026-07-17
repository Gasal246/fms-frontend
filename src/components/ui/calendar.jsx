"use client"

import * as React from "react"
import { DayPicker } from "react-day-picker"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "../../lib/utils"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  fixedWeeks = true,
  ...props
}) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      fixedWeeks={fixedWeeks}
      className={cn("relative p-3 text-gray-600 dark:text-gray-100", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-y-0",
        month_caption: "relative flex justify-center items-center h-9 w-full",
        caption_label: "text-sm font-medium",
        nav: "absolute flex items-center justify-between inset-x-2 top-1 h-7 pointer-events-none",
        button_previous: "pointer-events-auto inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700/60 hover:bg-gray-50 dark:hover:bg-gray-800/80 text-gray-500 hover:text-violet-600 dark:text-gray-400 dark:hover:text-violet-400 size-7 bg-transparent p-0 opacity-70 hover:opacity-100 transition-all z-50 active:scale-95",
        button_next: "pointer-events-auto inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700/60 hover:bg-gray-50 dark:hover:bg-gray-800/80 text-gray-500 hover:text-violet-600 dark:text-gray-400 dark:hover:text-violet-400 size-7 bg-transparent p-0 opacity-70 hover:opacity-100 transition-all z-50 active:scale-95",
        month_grid: "w-full border-collapse space-y-1",
        weekdays: "flex",
        weekday:
          "text-gray-400 dark:text-gray-500 font-medium rounded-md w-9 text-[0.8rem]",
        week: "flex w-full mt-2",
        day: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-green-500/50 [&:has([aria-selected])]:bg-violet-500 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day_button: "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-violet-500 hover:text-white h-9 w-9 p-0 aria-selected:opacity-100",
        range_start:
          "rounded-l-lg",
        range_end: "day-range-end rounded-r-lg",
        selected:
          "bg-violet-500 text-white hover:bg-violet-500 hover:text-white focus:bg-violet-500 focus:text-white aria-selected:bg-violet-500 aria-selected:text-white aria-selected:border-transparent aria-selected:ring-0",
        today: "border border-violet-500/40 text-violet-500 font-bold bg-violet-500/5",
        outside:
          "day-outside text-gray-400 dark:text-gray-500 aria-selected:bg-violet-500/50 aria-selected:text-gray-400 dark:text-gray-500",
        disabled: "text-gray-400 dark:text-gray-500 opacity-50",
        range_middle:
          "aria-selected:bg-violet-500/70 aria-selected:text-white",
        hidden: "invisible",
        dropdowns: "flex gap-1.5 items-center justify-center bg-transparent z-10 px-6",
        dropdown: "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700/60 rounded-md px-1.5 py-0.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-violet-500 hover:border-gray-300 dark:hover:border-gray-600 transition-colors cursor-pointer",
        dropdown_month: "w-[90px]",
        dropdown_year: "w-[75px]",
        ...classNames,
      }}
      reverseYears={true}
      components={{
        Chevron: (props) => {
          if (props.orientation === "left") {
            return <ChevronLeft className="h-4 w-4" />;
          }
          return <ChevronRight className="h-4 w-4" />;
        }
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
