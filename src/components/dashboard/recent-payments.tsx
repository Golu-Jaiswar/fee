import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { students, payments } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export function RecentPayments() {
    const recent = payments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

    const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unknown';
    const getStudentInitials = (name: string) => name.split(' ').map(n => n[0]).join('');

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Payments</CardTitle>
                <CardDescription>The 5 most recent payments received.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-8">
                {recent.map((payment) => {
                    const studentName = getStudentName(payment.studentId);
                    const placeholder = PlaceHolderImages.find(p => p.id === `avatar-${(parseInt(payment.studentId, 10) % 5) + 1}`)
                    return (
                        <div key={payment.id} className="flex items-center gap-4">
                            <Avatar className="hidden h-9 w-9 sm:flex">
                                <AvatarImage src={placeholder?.imageUrl} alt="Avatar" data-ai-hint={placeholder?.imageHint} />
                                <AvatarFallback>{getStudentInitials(studentName)}</AvatarFallback>
                            </Avatar>
                            <div className="grid gap-1">
                                <p className="text-sm font-medium leading-none">{studentName}</p>
                                <p className="text-sm text-muted-foreground">{new Date(payment.date).toLocaleDateString()}</p>
                            </div>
                            <div className="ml-auto font-medium">+₹{payment.amount.toLocaleString()}</div>
                        </div>
                    )
                })}
            </CardContent>
        </Card>
    );
}
