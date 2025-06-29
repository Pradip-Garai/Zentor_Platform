import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function DatePicker({ value, onChange, className }) {
  // Try to parse the date string into a Date object if it's in "Month YYYY" format
  const parseInitialDate = () => {
    if (!value) return undefined;

    // If value is already a Date object
    if (value instanceof Date) return value;

    try {
      // Try standard date parsing
      const dateObj = new Date(value);
      if (!isNaN(dateObj.getTime())) return dateObj;

      // If that fails, try to parse "Month YYYY" format
      const parts = value.split(" ");
      if (parts.length === 2) {
        const monthNames = [
          "January",
          "February",
          "March",
          "April",
          "May",
          "June",
          "July",
          "August",
          "September",
          "October",
          "November",
          "December",
        ];
        const monthIndex = monthNames.findIndex(
          (m) => m.toLowerCase() === parts[0].toLowerCase()
        );
        if (monthIndex !== -1) {
          const year = parseInt(parts[1], 10);
          if (!isNaN(year)) {
            return new Date(year, monthIndex);
          }
        }
      }
    } catch (e) {
      console.error("Error parsing date:", e);
    }

    return undefined;
  };

  const [date, setDate] = React.useState(parseInitialDate());

  const handleSelect = (newDate) => {
    setDate(newDate);
    if (onChange) {
      // Format the date as "Month YYYY" (e.g., "June 2025")
      const formattedDate = format(newDate, "MMMM yyyy");
      onChange({ target: { value: formattedDate } });
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal bg-black/40 text-white border-gray-600 hover:bg-black/60 hover:text-white",
            !date && "text-gray-400",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "MMMM yyyy") : <span>Select date...</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0 bg-black border border-gray-600"
        align="start"
      >
        <Calendar
          mode="single"
          selected={date}
          onSelect={handleSelect}
          initialFocus
          disabled={(date) => {
            // Disable future dates beyond the current date
            return date > new Date();
          }}
          // Set the default view to the current month and year
          defaultMonth={date || new Date()}
          className="bg-black text-white"
          classNames={{
            day_selected:
              "bg-white text-black hover:bg-gray-200 hover:text-black",
            day_today: "bg-gray-800 text-white",
            head_cell: "text-gray-400",
            caption_label: "text-white",
            nav_button: "text-gray-400 hover:text-white",
            cell: "text-center text-sm p-0 relative data-[selected]:text-black data-[selected]:bg-white",
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
