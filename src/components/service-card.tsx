"use client";

import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";
import { BookingDialog } from "@/components/booking-dialog";

interface ServiceCardProps {
  service: {
    id: string;
    name: string;
    description: string;
    icon: LucideIcon;
  };
}

export function ServiceCard({ service }: ServiceCardProps) {
  const [open, setOpen] = useState(false);
  const Icon = service.icon;

  return (
    <>
      <Card className="bg-card border-white/5 hover:border-primary/50 transition-all duration-300 group overflow-hidden flex flex-col">
        <CardHeader className="relative">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Icon size={80} />
          </div>
          <div className="bg-muted w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
            <Icon className="text-primary group-hover:text-white" size={24} />
          </div>
          <CardTitle className="text-xl group-hover:text-accent transition-colors">
            {service.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow">
          <p className="text-muted-foreground text-sm leading-relaxed">
            {service.description}
          </p>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full bg-primary hover:bg-primary/80 text-white font-semibold transition-transform active:scale-95"
            onClick={() => setOpen(true)}
          >
            Book Now
          </Button>
        </CardFooter>
      </Card>

      <BookingDialog 
        open={open} 
        onOpenChange={setOpen} 
        initialService={service.name} 
      />
    </>
  );
}