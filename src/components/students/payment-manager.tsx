"use client"
import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { format } from "date-fns"

import { type Student, type Payment } from "@/lib/types"
import { getPaymentStatus } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { toast } from "@/hooks/use-toast"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { ReminderDialog } from "./reminder-dialog"
import { addPayment, getPayments } from "@/lib/data"
import { Select as ShadcnSelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"

const paymentFormSchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive."),
  month: z.coerce.number(),
  year: z.coerce.number(),
})
type PaymentFormValues = z.infer<typeof paymentFormSchema>

export function PaymentManager({ student, onPaymentUpdate }: { student: Student, onPaymentUpdate: () => void }) {
  const [displayYear, setDisplayYear] = React.useState(new Date().getFullYear())
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const fetchPayments = async () => {
    setLoading(true);
    const paymentsData = await getPayments();
    setPayments(paymentsData.filter(p => p.studentId === student.id));
    setLoading(false);
  }

  React.useEffect(() => {
    fetchPayments();
  }, [student.id]);

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { 
        amount: student.monthlyFee,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
    },
  })

  async function onSubmit(data: PaymentFormValues) {
    setIsSubmitting(true);
    const newPayment = {
        studentId: student.id,
        amount: data.amount,
        date: new Date(data.year, data.month - 1, 1).toISOString().split('T')[0],
        month: data.month,
        year: data.year,
    };
    try {
        await addPayment(newPayment);
        toast({
          title: "Payment Recorded",
          description: `₹${data.amount} for ${student.name} for ${format(new Date(data.year, data.month - 1), "MMMM yyyy")}.`,
        })
        form.reset({ 
            amount: student.monthlyFee,
            month: new Date().getMonth() + 1,
            year: new Date().getFullYear(),
        });
        fetchPayments();
        onPaymentUpdate();
    } catch(error) {
        toast({ title: "Error", description: "Could not record payment.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  }
  
  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: format(new Date(form.watch('year'), i), "MMMM"),
  }));

  const getYearOptions = () => {
    const firstYear = new Date(student.registrationDate).getFullYear();
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let y = currentYear + 1; y >= firstYear; y--) {
        years.push(y);
    }
    return years;
  }
  const yearOptions = getYearOptions();
  const paymentYearOptions = getYearOptions();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ScrollArea className="h-96 pr-4">
            <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium text-lg">Payments for</h4>
                     <ShadcnSelect value={displayYear.toString()} onValueChange={(value) => setDisplayYear(Number(value))}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Select Year" />
                        </SelectTrigger>
                        <SelectContent>
                            {paymentYearOptions.map(year => (
                                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                            ))}
                        </SelectContent>
                    </ShadcnSelect>
                </div>
                {loading ? <p>Loading payment history...</p> : months.map(month => {
                    const { totalPaidForMonth, dueForMonth, status } = getPaymentStatus(student, month, displayYear, payments);
                    let badgeVariant: "default" | "secondary" | "destructive" = "secondary";
                    
                    const isFutureMonth = new Date(displayYear, month - 1) > new Date();

                    if (status === "Paid" || status === "Overpaid") {
                        badgeVariant = "default";
                    } else if (status === "Unpaid" && !isFutureMonth) {
                        badgeVariant = "destructive";
                    } else if (status === "Partial") {
                        badgeVariant = "destructive";
                    } else if (status === "N/A"){
                        return null;
                    }

                    return (
                        <div key={month} className="mb-2 p-2 rounded-md border bg-muted/50">
                            <div className="flex items-center justify-between">
                                <span className="font-medium">{format(new Date(displayYear, month - 1), "MMMM")}</span>
                                <Badge variant={badgeVariant}>{status}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Paid: ₹{totalPaidForMonth.toLocaleString()} / Due: ₹{dueForMonth > 0 ? dueForMonth.toLocaleString() : 0}
                            </p>
                        </div>
                    )
                })}
            </div>
        </ScrollArea>

        <div className="space-y-6">
            <div>
                <h4 className="font-medium text-lg">Record a Payment</h4>
                <p className="text-sm text-muted-foreground">Record a payment for a specific month.</p>
                <Separator className="my-2" />
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                         <FormField
                            control={form.control}
                            name="amount"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Amount</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="Enter amount" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex gap-2">
                            <FormField
                                control={form.control}
                                name="month"
                                render={({ field }) => (
                                    <FormItem className="w-1/2">
                                        <FormLabel>Month</FormLabel>
                                        <ShadcnSelect onValueChange={(value) => field.onChange(Number(value))} defaultValue={field.value.toString()}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select month" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {monthOptions.map(m => <SelectItem key={m.value} value={m.value.toString()}>{m.label}</SelectItem>)}
                                            </SelectContent>
                                        </ShadcnSelect>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="year"
                                render={({ field }) => (
                                    <FormItem className="w-1/2">
                                        <FormLabel>Year</FormLabel>
                                        <ShadcnSelect onValueChange={(value) => field.onChange(Number(value))} defaultValue={field.value.toString()}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select year" />
                                                </Trigger>
                                            </FormControl>
                                            <SelectContent>
                                                {yearOptions.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
                                            </SelectContent>
                                        </ShadcnSelect>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                         <Button type="submit" disabled={isSubmitting}>
                           {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                           Record Payment
                         </Button>
                    </form>
                </Form>
            </div>
             <div>
                <h4 className="font-medium text-lg">Generate Reminder</h4>
                <p className="text-sm text-muted-foreground">
                    Use AI to create a personalized payment reminder for any outstanding dues.
                </p>
                <Separator className="my-2" />
                <ReminderDialog student={student} payments={payments} />
            </div>
        </div>
    </div>
  );
}
