import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { students } from "@/lib/data";
import { getPaymentStatus } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function OverdueStudents() {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const overdue = students.map(student => {
        const { outstanding } = getPaymentStatus(student.id, student.monthlyFee, currentMonth, currentYear);
        return { ...student, outstanding };
    }).filter(s => s.outstanding > 0).slice(0, 5);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Overdue Payments</CardTitle>
                <CardDescription>Students with outstanding fees for this month.</CardDescription>
            </CardHeader>
            <CardContent>
                {overdue.length > 0 ? (
                    <div className="space-y-4">
                        {overdue.map(student => (
                            <div key={student.id} className="flex items-center">
                                <div>{student.name}</div>
                                <div className="ml-auto">
                                    <Badge variant="destructive">₹{student.outstanding.toLocaleString()}</Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">All fees are settled for this month. Great job!</p>
                )}
            </CardContent>
        </Card>
    )
}
