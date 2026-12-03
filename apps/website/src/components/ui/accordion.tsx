"use client";

import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn("border-b border-slate-200 transition-colors", className)}
    {...props}
  />
));
AccordionItem.displayName = "AccordionItem";

interface AccordionTriggerProps
  extends React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger> {
  iconVariant?: "chevron" | "plus-minus";
}

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  AccordionTriggerProps
>(({ className, children, iconVariant = "chevron", ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "group flex flex-1 items-center justify-between py-5 text-left font-semibold text-slate-900 transition-all hover:text-primary",
        iconVariant === "chevron" && "[&[data-state=open]>svg]:rotate-180",
        className,
      )}
      {...props}
    >
      {children}
      {iconVariant === "plus-minus" ? (
        <span
          aria-hidden="true"
          className="relative ml-3 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors duration-200 group-hover:bg-primary/10 group-hover:text-primary group-data-[state=open]:bg-primary/15 group-data-[state=open]:text-primary"
        >
          {/* Horizontal bar (always visible) */}
          <span className="h-0.5 w-3 rounded-full bg-current transition-transform duration-300" />
          {/* Vertical bar (rotates & fades out when open) */}
          <span className="absolute h-3 w-0.5 rounded-full bg-current transition-all duration-300 ease-out group-data-[state=open]:rotate-90 group-data-[state=open]:opacity-0" />
        </span>
      ) : (
        <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200" />
      )}
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className={cn(
      "nexora-accordion-content overflow-hidden text-sm text-slate-600 leading-relaxed",
      className,
    )}
    {...props}
  >
    <div className="pt-1 pb-5">{children}</div>
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
