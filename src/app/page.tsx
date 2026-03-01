
"use client";

import { Navbar } from "@/components/navbar";
import { ServiceCard } from "@/components/service-card";
import { ShieldCheck, Droplets, Gauge, Disc, Zap, Car, Bike } from "lucide-react";

export default function Home() {
  const SERVICES = [
    { id: "ppf", name: "PPF (Paint Protection Film)", icon: ShieldCheck, description: "Ultimate protection for your vehicle's paint." },
    { id: "car-wash", name: "Car Wash", icon: Droplets, description: "Premium deep cleaning and wax finish." },
    { id: "bike-wash", name: "Bike Wash", icon: Droplets, description: "Meticulous cleaning for your two-wheeler." },
    { id: "spare-parts", name: "Spare Parts", icon: Zap, description: "Genuine spare parts for all major brands." },
    { id: "bike-maint", name: "Bike Maintenance", icon: Bike, description: "Regular service and thorough inspection." },
    { id: "car-maint", name: "Car Maintenance", icon: Car, description: "Comprehensive periodic service packages." },
    { id: "engine-work", name: "Engine Work", icon: Gauge, description: "Expert diagnostics and engine repairs." },
    { id: "puncture-repair", name: "Puncture Repair", icon: Disc, description: "Quick and reliable tire repair services." },
    { id: "wheel-alignment", name: "Wheel Alignment", icon: Zap, description: "Precision alignment for a smoother ride." },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-white">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-5xl md:text-7xl font-headline font-bold text-white tracking-tight">
            SHRADDHA <span className="text-accent">TRADERS</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Your premium destination for expert automotive care. Quality service, professional technicians, and reliable repairs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SERVICES.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </main>

      <footer className="bg-card border-t border-white/5 py-8 mt-20">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          © {new Date().getFullYear()} Shraddha Traders. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
