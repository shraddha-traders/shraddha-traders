
"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFirestore } from "@/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Calendar, Car as CarIcon, Bike as BikeIcon, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MyBookings() {
  const [mobile, setMobile] = useState("");
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [indexError, setIndexError] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  async function handleSearch() {
    if (mobile.length !== 10 || !firestore) return;
    
    setLoading(true);
    setHasSearched(true);
    setIndexError(false);
    
    // We remove the orderBy here to avoid requiring a composite index in Firestore.
    // Simple queries like equality on a single field do not require manual indexing.
    const q = query(
      collection(firestore, "bookings"),
      where("mobileNumber", "==", mobile)
    );

    try {
      const querySnapshot = await getDocs(q);
      const results = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Sort results manually by creation date (newest first)
      results.sort((a: any, b: any) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });

      setBookings(results);
    } catch (error: any) {
      console.error("Search error:", error);
      // Even with the fix, we check for index errors just in case
      if (error.code === 'failed-precondition' || error.message?.includes('index')) {
        setIndexError(true);
      }
      toast({
        variant: "destructive",
        title: "Search failed",
        description: "Something went wrong while retrieving your bookings.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-white">
      <Navbar />
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="space-y-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-headline font-bold text-white">Track Your Bookings</h1>
            <p className="text-muted-foreground text-lg">Enter your 10-digit mobile number to see all your service requests.</p>
          </div>

          <div className="flex gap-4 max-w-md mx-auto">
            <Input 
              type="tel" 
              placeholder="Enter 10-digit mobile" 
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              className="text-lg py-6 bg-card border-white/10"
            />
            <Button 
              size="lg"
              className="bg-accent hover:bg-accent/80 px-8"
              onClick={handleSearch}
              disabled={mobile.length !== 10 || loading}
            >
              {loading ? <Loader2 className="animate-spin" /> : <Search className="h-5 w-5" />}
            </Button>
          </div>

          {indexError && (
            <Card className="bg-destructive/10 border-destructive/20 p-6 flex items-start gap-4">
              <AlertCircle className="text-destructive h-6 w-6 mt-1 flex-shrink-0" />
              <div className="space-y-2">
                <h3 className="font-bold text-white">Database Index Required</h3>
                <p className="text-sm text-muted-foreground">
                  The search feature requires a specific index to be created in the Firebase Console. 
                  Please check the browser console and follow the link to enable this query.
                </p>
              </div>
            </Card>
          )}

          <div className="space-y-6">
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : hasSearched && bookings.length === 0 && !indexError ? (
              <div className="text-center py-20 bg-card rounded-xl border border-dashed border-white/10">
                <p className="text-muted-foreground text-lg">No bookings found for this number.</p>
              </div>
            ) : (
              bookings.map((booking) => (
                <Card key={booking.id} className="bg-card border-white/10 overflow-hidden">
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row justify-between gap-4 items-start">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          {booking.vehicleType === "Car" ? <CarIcon className="text-accent h-5 w-5" /> : <BikeIcon className="text-accent h-5 w-5" />}
                          <h3 className="text-xl font-semibold text-white">{booking.service}</h3>
                        </div>
                        <p className="text-muted-foreground font-mono">{booking.vehicleNumber}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={
                          booking.status === "Completed" ? "bg-green-600" : 
                          booking.status === "In Progress" ? "bg-blue-600" : "bg-yellow-600"
                        }>
                          {booking.status}
                        </Badge>
                        {booking.amount && (
                          <span className="text-2xl font-bold text-accent">₹{booking.amount}</span>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/5 flex flex-wrap gap-6 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {booking.preferredDate}
                      </div>
                      {booking.paymentMethod && (
                        <div className="ml-auto flex items-center gap-2 font-medium">
                          Paid via: <span className="text-white">{booking.paymentMethod}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
