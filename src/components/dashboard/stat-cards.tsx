import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, IndianRupee, Activity, AlertCircle } from "lucide-react";
import { students, payments } from "@/lib/data";
import { getPaymentStatus } from "@/lib/utils";

// Dummy functions to be replaced with real data fetching
const getTotalStudents = () => students.length;
const getMonthlyRevenue = () => {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  return payments
    .filter(p => p.month === currentMonth && p.year === currentYear)
    .reduce((acc, p) => acc + p.amount, 0);
};
const getTotalOutstanding = () => {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    let totalOutstanding = 0;

    students.forEach(student => {
        const { outstanding } = getPaymentStatus(student.id, student.monthlyFee, currentMonth, currentYear);
        if (outstanding > 0) {
            totalOutstanding += outstanding;
        }
    });

    return totalOutstanding;
};

export function StatCards() {
    const totalStudents = getTotalStudents();
    const monthlyRevenue = getMonthlyRevenue();
    const totalOutstanding = getTotalOutstanding();

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalStudents}</div>
                    <p className="text-xs text-muted-foreground">Currently active</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Revenue (This Month)</CardTitle>
                    <IndianRupee className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">₹{monthlyRevenue.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Based on collected fees</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Outstanding (This Month)</CardTitle>
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">₹{totalOutstanding.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Total pending fees</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Classes</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">+{students.map(s => s.subjects.split(',').length).reduce((a,b) => a+b, 0)}</div>
                    <p className="text-xs text-muted-foreground">Across all students</p>
                </CardContent>
            </Card>
        </>
    )
}
