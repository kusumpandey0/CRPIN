import { DateRange, DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

interface ModernCalendarProps {
  selectedRange: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
  disabledDates: Date[];
  fromDate: Date;
  defaultMonth?: Date; // Use defaultMonth to set initial displayed month
}

export default function ModernCalendar({
  selectedRange,
  onSelect,
  disabledDates,
  fromDate,
  defaultMonth,
}: ModernCalendarProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <DayPicker
        mode="range"
        selected={selectedRange}
        onSelect={onSelect}
        disabled={[{ before: fromDate }, ...disabledDates]}
        fromDate={fromDate}
        defaultMonth={defaultMonth} // Set the default month to show start date
        className="w-full"
        classNames={{
          months: "flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4",
          month: "space-y-4",
          caption: "flex justify-center pt-1 relative items-center",
          caption_label: "text-sm font-medium text-gray-900",
          nav: "space-x-1 flex items-center",
          nav_button: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
          nav_button_previous: "absolute left-1",
          nav_button_next: "absolute right-1",
          table: "w-full border-collapse",
          head_row: "flex",
          head_cell: "text-gray-600 rounded-md w-9 font-normal text-[0.8rem]",
          row: "flex w-full mt-2",
          cell: "text-gray-900 rounded-md w-9 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
          day: "h-9 w-9 p-0 font-normal hover:bg-teal-100 hover:text-teal-700 rounded-md transition-colors",
          day_selected: "bg-teal-600 text-white !important",
          day_today: "bg-gray-100 text-gray-900",
          day_outside: "text-gray-400 opacity-50",
          day_disabled: "text-gray-400 opacity-50",
          day_range_middle: "bg-teal-600 text-white !important",
          day_range_start: "bg-teal-600 text-white rounded-l-md !important",
          day_range_end: "bg-teal-600 text-white rounded-r-md !important",
        }}
      />
    </div>
  );
}