"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, orderBy } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { LogOut, Trash2, TrendingUp, CalendarCheck, IndianRupee, PieChart, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push("/admin/login");
      } else {
        setUser(currentUser);
      }
    });

    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
    const unsubscribeData = onSnapshot(q, (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeData();
    };
  }, [router]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, "bookings", id), { status });
      toast({ title: "Status updated" });
    } catch (error) {
      toast({ variant: "destructive", title: "Update failed" });
    }
  };

  const updateAmount = async (id: string, amount: string) => {
    try {
      await updateDoc(doc(db, "bookings", id), { amount: parseFloat(amount) || 0 });
    } catch (error) {}
  };

  const updatePayment = async (id: string, paymentMethod: string) => {
    try {
      await updateDoc(doc(db, "bookings", id), { paymentMethod });
      toast({ title: "Payment method updated" });
    } catch (error) {}
  };

  const deleteBooking = async (id: string) => {
    if (confirm("Are you sure you want to delete this booking?")) {
      try {
        await deleteDoc(doc(db, "bookings", id));
        toast({ title: "Booking deleted" });
      } catch (error) {}
    }
  };

  const stats = {
    totalRevenue: bookings.filter(b => b.status === "Completed").reduce((sum, b) => sum + (b.amount || 0), 0),
    totalBookings: bookings.length,
    popularService: bookings.reduce((acc, b) => {
      acc[b.service] = (acc[b.service] || 0) + 1;
      return acc;
    }, {} as any)
  };

  const sortedServices = Object.entries(stats.popularService).sort((a, b) => (b[1] as number) - (a[1] as number));
  const mostPopular = sortedServices.length > 0 ? sortedServices[0][0] : "None";

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card py-4">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className="text-2xl font-headline font-bold text-accent">Admin Dashboard</h1>
          <Button variant="ghost" className="text-muted-foreground hover:text-white" onClick={() => signOut(auth)}>
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 space-y-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="bg-card border-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
              <IndianRupee className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">₹{stats.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">From completed bookings</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Bookings</CardTitle>
              <CalendarCheck className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">All time requests</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Top Service</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white truncate">{mostPopular}</div>
              <p className="text-xs text-muted-foreground">Most frequently booked</p>
            </CardContent>
          </Card>
        </div>

        {/* Manage Bookings Table */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-headline font-bold text-white">Manage Bookings</h2>
            <CheckCircle2 className="text-muted-foreground" />
          </div>
          <div className="rounded-xl border border-white/10 bg-card overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="text-white">Customer</TableHead>
                  <TableHead className="text-white">Mobile</TableHead>
                  <TableHead className="text-white">Service</TableHead>
                  <TableHead className="text-white">Vehicle</TableHead>
                  <TableHead className="text-white">Date</TableHead>
                  <TableHead className="text-white">Status</TableHead>
                  <TableHead className="text-white">Payment</TableHead>
                  <TableHead className="text-white">Amount</TableHead>
                  <TableHead className="text-right text-white">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-medium text-white">{booking.fullName}</TableCell>
                    <TableCell className="text-muted-foreground">{booking.mobileNumber}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-accent border-accent/30">{booking.service}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{booking.vehicleNumber}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {booking.preferredDate} {booking.preferredTime}
                    </TableCell>
                    <TableCell>
                      <Select value={booking.status} onValueChange={(val) => updateStatus(booking.id, val)}>
                        <SelectTrigger className="w-[130px] h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select value={booking.paymentMethod || ""} onValueChange={(val) => updatePayment(booking.id, val)}>
                        <SelectTrigger className="w-[110px] h-8 text-xs">
                          <SelectValue placeholder="Method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Cash">Cash</SelectItem>
                          <SelectItem value="Online">Online</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input 
                        type="number" 
                        defaultValue={booking.amount || ""} 
                        onBlur={(e) => updateAmount(booking.id, e.target.value)}
                        className="w-[80px] h-8 text-xs bg-muted/50"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => deleteBooking(booking.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </div>
  );
}