"use client"
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { type Student, type Payment } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { getPaymentStatus } from "@/lib/utils";
import { generatePaymentReminder } from "@/ai/flows/personalized-payment-reminders";
import { Loader2, Copy } from "lucide-react";

export function ReminderDialog({ student, payments }: { student: Student, payments: Payment[] }) {
    const { toast } = useToast();
    const [isOpen, setIsOpen] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const [reminder, setReminder] = React.useState("");

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    const { outstanding, totalPaid } = getPaymentStatus(student.id, student.monthlyFee, currentMonth, currentYear, payments);
    
    const hasOutstanding = outstanding > 0;

    const handleGenerateReminder = async () => {
        setIsLoading(true);
        setReminder("");
        try {
            const paymentHistory = `The student has paid ₹${totalPaid} for this month so far.`;
            const result = await generatePaymentReminder({
                studentName: student.name,
                outstandingBalance: outstanding,
                paymentHistory: paymentHistory,
                dueDate: new Date(currentYear, currentMonth, 0).toISOString().split('T')[0],
            });
            setReminder(result.reminderMessage);
        } catch (error) {
            console.error(error);
            toast({
                title: "Error Generating Reminder",
                description: "Could not generate a reminder. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = () => {
        if (reminder) {
            navigator.clipboard.writeText(reminder);
            toast({ title: "Copied to clipboard!" });
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button disabled={!hasOutstanding} className="w-full">
                    Generate AI Reminder
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>AI Payment Reminder</DialogTitle>
                    <DialogDescription>
                        Generate and copy a personalized reminder for {student.name}.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="text-sm">
                        <p><strong>Student:</strong> {student.name}</p>
                        <p><strong>Outstanding This Month:</strong> ₹{outstanding.toLocaleString()}</p>
                    </div>

                    <Button onClick={handleGenerateReminder} disabled={isLoading || !hasOutstanding} className="w-full">
                        {isLoading ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                        ) : "✨ Generate with AI"}
                    </Button>
                    
                    {reminder && (
                        <div className="space-y-2">
                             <Textarea value={reminder} readOnly rows={8} />
                             <Button variant="outline" size="sm" onClick={handleCopy} className="w-full">
                                <Copy className="mr-2 h-4 w-4" />
                                Copy Message
                             </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
