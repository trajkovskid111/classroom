import React, { useState } from 'react';
import { format } from 'date-fns';
import { DayPicker } from 'react-day-picker';
import { Calendar, Clock, X } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from './Popover';
import Input from './Input';
import Button from './Button';
import 'react-day-picker/style.css';

const DateTimePicker = ({ 
  value, 
  onChange, 
  placeholder = 'Select date and time',
  error,
  disabled,
  minDate,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(value ? new Date(value) : null);
  const [timeValue, setTimeValue] = useState(
    value ? format(new Date(value), 'HH:mm') : '23:59'
  );

  const handleDateSelect = (date) => {
    if (date) {
      setSelectedDate(date);
      // Combine date with current time
      const [hours, minutes] = timeValue.split(':');
      const newDate = new Date(date);
      newDate.setHours(parseInt(hours), parseInt(minutes));
      
      // Format to datetime-local format for compatibility
      const formattedDate = format(newDate, "yyyy-MM-dd'T'HH:mm");
      onChange(formattedDate);
    }
  };

  const handleTimeChange = (e) => {
    const newTime = e.target.value;
    setTimeValue(newTime);

    if (selectedDate) {
      const [hours, minutes] = newTime.split(':');
      const newDate = new Date(selectedDate);
      newDate.setHours(parseInt(hours), parseInt(minutes));
      
      const formattedDate = format(newDate, "yyyy-MM-dd'T'HH:mm");
      onChange(formattedDate);
    }
  };

  const handleClear = () => {
    setSelectedDate(null);
    setTimeValue('23:59');
    onChange('');
    setIsOpen(false);
  };

  const handleDone = () => {
    setIsOpen(false);
  };

  const displayValue = selectedDate 
    ? format(selectedDate, 'MMM dd, yyyy') + ' at ' + timeValue
    : '';

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={`
            flex items-center justify-between w-full px-3 py-2 border rounded-md shadow-sm
            text-left
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            disabled:bg-gray-100 disabled:cursor-not-allowed
            ${error ? 'border-red-500' : 'border-gray-300'}
            ${!displayValue && 'text-gray-400'}
            ${className}
          `}
        >
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {displayValue || placeholder}
          </span>
          {displayValue && !disabled && (
            <X 
              className="w-4 h-4 hover:text-red-500" 
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
            />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="p-4 space-y-4">
          {/* Calendar */}
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            disabled={minDate ? { before: minDate } : undefined}
            className="rdp-custom"
            classNames={{
              root: 'rdp',
              months: 'flex flex-col sm:flex-row gap-4',
              month: 'space-y-4',
              caption: 'flex justify-center pt-1 relative items-center',
              caption_label: 'text-sm font-medium',
              nav: 'flex items-center gap-1',
              nav_button: 'h-7 w-7 bg-transparent p-0 hover:bg-gray-100 rounded-md',
              nav_button_previous: 'absolute left-1',
              nav_button_next: 'absolute right-1',
              table: 'w-full border-collapse',
              head_row: 'flex',
              head_cell: 'text-gray-500 rounded-md w-9 font-normal text-[0.8rem]',
              row: 'flex w-full mt-2',
              cell: 'text-center text-sm p-0 relative',
              day: 'h-9 w-9 p-0 font-normal hover:bg-blue-100 rounded-md',
              day_selected: 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white',
              day_today: 'bg-gray-100 text-gray-900',
              day_outside: 'text-gray-400 opacity-50',
              day_disabled: 'text-gray-400 opacity-50 cursor-not-allowed',
              day_hidden: 'invisible',
            }}
          />

          {/* Time Picker */}
          <div className="border-t pt-4">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4" />
              Time
            </label>
            <Input
              type="time"
              value={timeValue}
              onChange={handleTimeChange}
              className="w-full"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              className="flex-1"
              size="sm"
            >
              Clear
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleDone}
              className="flex-1"
              size="sm"
            >
              Done
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DateTimePicker;
