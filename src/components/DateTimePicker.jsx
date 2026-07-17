"use client"
import { format } from "date-fns"
import { useState, useEffect } from "react"
import moment from "moment"
import { cn } from "../lib/utils"
import { Calendar } from "./ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover"

export default function DateTimePicker({
  value,
  onChange,
  className,
  placeholder = "Pick Date & Time",
  disabled = false,
  align = "start",
  side = "bottom"
}) {
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [hour, setHour] = useState("12");
  const [minute, setMinute] = useState("00");
  const [ampm, setAmPm] = useState("AM");

  // Sync internal state with external value
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        setSelectedDate(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())));
        let h = d.getUTCHours();
        const m = d.getUTCMinutes().toString().padStart(2, "0");
        const ap = h >= 12 ? "PM" : "AM";
        h = h % 12;
        h = h ? h.toString() : "12";
        setHour(h);
        setMinute(m);
        setAmPm(ap);
      }
    } else {
      setSelectedDate(null);
    }
  }, [value]);

  const updateDateTime = (newDate, newHour, newMin, newAmPm) => {
    if (!newDate) return;
    
    let h = parseInt(newHour, 10);
    if (newAmPm === "PM" && h < 12) h += 12;
    if (newAmPm === "AM" && h === 12) h = 0;

    const datePart = new Date(newDate);
    const updated = new Date(Date.UTC(
      datePart.getFullYear(),
      datePart.getMonth(),
      datePart.getDate(),
      h,
      parseInt(newMin, 10),
      0,
      0
    ));
    onChange(updated.toISOString());
  };

  const handleDateSelect = (d) => {
    if (!d) return;
    setSelectedDate(d);
    updateDateTime(d, hour, minute, ampm);
  };

  const handleHourChange = (e) => {
    const val = e.target.value;
    setHour(val);
    if (selectedDate) updateDateTime(selectedDate, val, minute, ampm);
  };

  const handleMinuteChange = (e) => {
    const val = e.target.value;
    setMinute(val);
    if (selectedDate) updateDateTime(selectedDate, hour, val, ampm);
  };

  const handleAmPmChange = (val) => {
    setAmPm(val);
    if (selectedDate) updateDateTime(selectedDate, hour, minute, val);
  };

  // Display text formatted nicely (timezone-agnostic UTC display)
  const displayText = value ? moment.utc(value).format("MMM DD, YYYY hh:mm A") : placeholder;

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id="datetime"
            type="button"
            disabled={disabled}
            className={cn(
              "form-input w-full flex items-center text-left font-normal bg-white dark:bg-gray-900/30 text-gray-800 dark:text-gray-100 rounded-lg transition-colors border border-gray-200 dark:border-gray-700/60 shadow-sm focus:outline-none h-[42px] px-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-gray-800/40",
              !value && "text-gray-400 dark:text-gray-500"
            )}
          >
            <svg className="fill-current text-gray-400 dark:text-gray-500 mr-2" width="16" height="16" viewBox="0 0 16 16">
              <path d="M5 4a1 1 0 0 0 0 2h6a1 1 0 1 0 0-2H5Z"></path>
              <path d="M4 0a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V4a4 4 0 0 0-4-4H4ZM2 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4Z"></path>
            </svg>
            <span>{displayText}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3 flex flex-col md:flex-row gap-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50" align={align} side={side} avoidCollisions={true}>
          <div className="border-r border-gray-100 dark:border-gray-700/50 pr-2">
            <Calendar
              mode="single"
              selected={selectedDate || undefined}
              onSelect={handleDateSelect}
              initialFocus
            />
          </div>
          <div className="flex flex-col justify-center items-center px-2 space-y-3 min-w-[150px]">
            <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center w-full">Select Time</div>
            
            <div className="flex items-center gap-1">
              {/* Hour Select */}
              <select
                value={hour}
                onChange={handleHourChange}
                className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 text-gray-800 dark:text-gray-100"
              >
                {Array.from({ length: 12 }, (_, i) => (i + 1).toString()).map(h => (
                  <option key={h} value={h}>{h.padStart(2, "0")}</option>
                ))}
              </select>

              <span className="text-gray-400 dark:text-gray-600">:</span>

              {/* Minute Select */}
              <select
                value={minute}
                onChange={handleMinuteChange}
                className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 text-gray-800 dark:text-gray-100"
              >
                {Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, "0")).map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* AM/PM Button Group */}
            <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 p-0.5 w-full bg-gray-50 dark:bg-gray-900">
              <button
                type="button"
                onClick={() => handleAmPmChange("AM")}
                className={cn(
                  "flex-1 text-center py-1 text-xs font-bold rounded-md transition-all",
                  ampm === "AM" 
                    ? "bg-violet-500 text-white shadow-sm" 
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                )}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => handleAmPmChange("PM")}
                className={cn(
                  "flex-1 text-center py-1 text-xs font-bold rounded-md transition-all",
                  ampm === "PM" 
                    ? "bg-violet-500 text-white shadow-sm" 
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                )}
              >
                PM
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full btn bg-violet-500 hover:bg-violet-600 text-white text-xs py-1.5 shadow-sm"
            >
              Done
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
