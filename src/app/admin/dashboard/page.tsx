
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, orderBy } from "firebase/firestore";
import { useFirestore, useAuth, useUser } from "@/firebase";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { LogOut, Trash2, TrendingUp, CalendarCheck, IndianRupee, CheckCircle2, FileDown, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const auth = useAuth();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/admin/login");
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    if (!firestore) return;

    const q = query(collection(firestore, "bookings"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      const permissionError = new FirestorePermissionError({
        path: "bookings",
        operation: "list"
      });
      errorEmitter.emit("permission-error", permissionError);
    });

    return () => unsubscribe();
  }, [firestore]);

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

  const exportAllToPDF = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString();

    doc.setFontSize(22);
    doc.setTextColor(180, 0, 45);
    doc.text("Shraddha Traders", 14, 20);
    
    doc.setFontSize(14);
    doc.setTextColor(100);
    doc.text("All Bookings Report", 14, 30);
    doc.text(`Generated on: ${date}`, 14, 38);

    const tableData = bookings.map(b => [
      b.fullName,
      b.mobileNumber,
      b.service,
      b.vehicleNumber,
      b.preferredDate,
      b.status,
      b.amount ? `Rs. ${b.amount}` : "0"
    ]);

    autoTable(doc, {
      startY: 50,
      head: [["Customer", "Mobile", "Service", "Vehicle", "Date", "Status", "Amount"]],
      body: tableData,
      headStyles: { fillColor: [180, 0, 45] },
      styles: { fontSize: 9 }
    });

    doc.save(`Shraddha-Traders-Report-${date}.pdf`);
  };

  const exportSingleBooking = (booking: any) => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString();

    // Brand Header
    doc.setFontSize(24);
    doc.setTextColor(180, 0, 45);
    doc.text("SHRADDHA TRADERS", 14, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text("Premium Automotive Services", 14, 28);
    
    doc.setDrawColor(180, 0, 45);
    doc.setLineWidth(1);
    doc.line(14, 35, 196, 35);

    // Title
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text("SERVICE RECEIPT", 14, 50);

    // Details Table
    const details = [
      ["Customer Name", booking.fullName],
      ["Mobile Number", booking.mobileNumber],
      ["Vehicle Details", `${booking.vehicleType} - ${booking.vehicleNumber}`],
      ["Service Selected", booking.service],
      ["Booking Date", booking.preferredDate],
      ["Current Status", booking.status],
      ["Payment Method", booking.paymentMethod || "N/A"],
      ["Total Amount", booking.amount ? `Rs. ${booking.amount.toLocaleString()}` : "Pending"]
    ];

    autoTable(doc, {
      startY: 60,
      body: details,
      theme: 'plain',
      styles: { fontSize: 12, cellPadding: 5 },
      columnStyles: { 0: { fontStyle: 'bold', width: 60 } }
    });

    // Footer
    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("Thank you for choosing Shraddha Traders!", 14, finalY);
    doc.text("For any queries, contact us with your mobile number.", 14, finalY + 6);
    
    doc.save(`Receipt-${booking.vehicleNumber}.pdf`);
  };

  const updateStatus = async (id: string, status: string) => {
    if (!firestore) return;
    updateDoc(doc(firestore, "bookings", id), { status })
      .then(() => toast({ title: "Status updated" }))
      .catch((err) => {
        const permissionError = new FirestorePermissionError({
          path: `bookings/${id}`,
          operation: "update",
          requestResourceData: { status }
        });
        errorEmitter.emit("permission-error", permissionError);
      });
  };

  const updateAmount = async (id: string, amount: string) => {
    if (!firestore) return;
    const val = parseFloat(amount) || 0;
    updateDoc(doc(firestore, "bookings", id), { amount: val })
      .catch((err) => {
        const permissionError = new FirestorePermissionError({
          path: `bookings/${id}`,
          operation: "update",
          requestResourceData: { amount: val }
        });
        errorEmitter.emit("permission-error", permissionError);
      });
  };

  const updatePayment = async (id: string, paymentMethod: string) => {
    if (!firestore) return;
    updateDoc(doc(firestore, "bookings", id), { paymentMethod })
      .then(() => toast({ title: "Payment method updated" }))
      .catch((err) => {
        const permissionError = new FirestorePermissionError({
          path: `bookings/${id}`,
          operation: "update",
          requestResourceData: { paymentMethod }
        });
        errorEmitter.emit("permission-error", permissionError);
      });
  };

  const deleteBooking = async (id: string) => {
    if (!firestore) return;
    if (confirm("Are you sure you want to delete this booking?")) {
      deleteDoc(doc(firestore, "bookings", id))
        .then(() => toast({ title: "Booking deleted" }))
        .catch((err) => {
          const permissionError = new FirestorePermissionError({
            path: `bookings/${id}`,
            operation: "delete"
          });
          errorEmitter.emit("permission-error", permissionError);
        });
    }
  };

  if (loading || userLoading) return <div className="min-h-screen bg-background flex items-center justify-center text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card py-4">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-headline font-bold text-accent">Admin Dashboard</h1>
            <Button variant="outline" size="sm" onClick={exportAllToPDF} className="gap-2 border-accent/20 text-accent hover:bg-accent/10">
              <FileDown className="h-4 w-4" /> Export All
            </Button>
          </div>
          <Button variant="ghost" className="text-muted-foreground hover:text-white" onClick={() => auth && signOut(auth)}>
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 space-y-12">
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
                      {booking.preferredDate}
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
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="text-accent hover:bg-accent/10" title="Download Receipt" onClick={() => exportSingleBooking(booking)}>
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => deleteBooking(booking.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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
