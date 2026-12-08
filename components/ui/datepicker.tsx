"use client"

import * as React from "react"
import { format } from "date-fns"
import { enUS, es } from "date-fns/locale"
import { useLocale, useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { CalendarDays } from "lucide-react"

interface DatePickerSimpleProps {
  label?: string
  name: string
  defaultValue?: Date | undefined
}

export function DatePickerSimple({
  label,
  name,

  /*   defaultValue, */
}: DatePickerSimpleProps) {
  const locale = useLocale()
  const tCommon = useTranslations("Common")
  const dateFnsLocale = locale === "es" ? es : enUS
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<Date | undefined>(new Date())

  return (
    <Field className="mx-auto w-44">
      <FieldLabel htmlFor={name}>
        {label ? label : tCommon("selectDate")}
      </FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            id={name}
            type="button"
            className="justify-between font-normal"
          >
            <span>
              {date
                ? format(date, "dd/MM/yyyy", { locale: dateFnsLocale })
                : tCommon("selectDate")}{" "}
            </span>
            <CalendarDays />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date}
            captionLayout="dropdown"
            locale={dateFnsLocale}
            onSelect={(date) => {
              setDate(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>

      <input
        type="hidden"
        name={name}
        value={date ? format(date, "yyyy-MM-dd") : ""}
      />
    </Field>
  )
}
