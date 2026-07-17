"use client"
import { format } from "date-fns"
import { useState } from "react"
import { cn } from "../lib/utils"
import { Calendar } from "./ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover"

export default function SingleDatePicker({
  date,
  setDate,
  className,
  placeholder = "Pick a date",
  maxDate,
  minDate,
  align = "start",
  side = "bottom",
  disabled = false
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id="date"
            disabled={disabled}
            className={cn(
              "w-full flex items-center text-left text-xs font-semibold bg-white dark:bg-gray-900/35 text-slate-800 dark:text-slate-100 rounded-xl transition-all border border-slate-200 dark:border-slate-700/60 shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 h-[38px] px-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-gray-800/40 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer",
              !date && "text-slate-400 dark:text-slate-500"
            )}
          >
            <svg className="fill-current text-slate-400 dark:text-slate-500 mr-2" width="16" height="16" viewBox="0 0 16 16">
              <path d="M5 4a1 1 0 0 0 0 2h6a1 1 0 1 0 0-2H5Z"></path>
              <path d="M4 0a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V4a4 4 0 0 0-4-4H4ZM2 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4Z"></path>
            </svg>
            {date ? (
              format(new Date(date), "LLL dd, y")
            ) : (
              <span>{placeholder}</span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align={align} side={side} avoidCollisions={false}>
          <Calendar
            mode="single"
            selected={date ? new Date(date) : undefined}
            onSelect={(d) => {
              setDate(d ? format(d, "yyyy-MM-dd") : "");
              setOpen(false);
            }}
            disabled={(d) => {
              if (maxDate && d > new Date(maxDate)) return true;
              if (minDate) {
                const limitDate = new Date(minDate);
                limitDate.setHours(0, 0, 0, 0);
                const compareDate = new Date(d);
                compareDate.setHours(0, 0, 0, 0);
                return compareDate < limitDate;
              }
              return false;
            }}
            captionLayout="dropdown"
            startMonth={minDate ? new Date(minDate) : new Date(1920, 0)}
            endMonth={maxDate ? new Date(maxDate) : new Date(new Date().getFullYear() + 20, 11)}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
