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
import { addPayment } from "@/lib/data"

const paymentFormSchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive."),
})
type PaymentFormValues = z.infer<typeof paymentFormSchema>

export function PaymentManager({ student, onPaymentUpdate, payments }: { student: Student, onPaymentUpdate: () => void, payments: Payment[] }) {
  const [year, setYear] = React.useState(new Date().getFullYear())
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { amount: student.monthlyFee },
  })

  function onSubmit(data: PaymentFormValues) {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const newPayment: Payment = {
        id: Date.now().toString(),
        studentId: student.id,
        amount: data.amount,
        date: new Date().toISOString().split('T')[0],
        month: currentMonth,
        year: currentYear,
    };
    addPayment(newPayment);

    toast({
      title: "Payment Recorded",
      description: `₹${data.amount} for ${student.name}.`,
    })
    form.reset({ amount: student.monthlyFee });
    onPaymentUpdate();
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ScrollArea className="h-96 pr-4">
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h4 className="font-medium text-lg">Payments for {year}</h4>
                    {/* Year navigation can be added here */}
                </div>
                {months.map(month => {
                    const { totalPaid, outstanding, status } = getPaymentStatus(student.id, student.monthlyFee, month, year, payments);
                    let badgeVariant: "default" | "secondary" | "destructive" = "secondary";
                    if (status === "Paid" || status === "Overpaid") badgeVariant = "default";
                    if (status === "Unpaid" && new Date(year, month-1) < new Date()) badgeVariant = "destructive";

                    return (
                        <div key={month}>
                            <div className="flex items-center justify-between">
                                <span className="font-medium">{format(new Date(year, month - 1), "MMMM")}</span>
                                <Badge variant={badgeVariant}>{status}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Paid: ₹{totalPaid.toLocaleString()} / Due: ₹{outstanding > 0 ? outstanding.toLocaleString() : 0}
                            </p>
                        </div>
                    )
                })}
            </div>
        </ScrollArea>

        <div className="space-y-6">
            <div>
                <h4 className="font-medium text-lg">Record a Payment</h4>
                <p className="text-sm text-muted-foreground">Quickly record a payment for the current month.</p>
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
                         <Button type="submit">Record for {format(new Date(), "MMMM")}</Button>
                    </form>
                </Form>
            </div>
             <div>
                <h4 className="font-medium text-lg">Generate Reminder</h4>
                <p className="text-sm text-muted-foreground">
                    Use AI to create a personalized payment reminder.
                </p>
                <Separator className="my-2" />
                <ReminderDialog student={student} payments={payments} />
            </div>
        </div>
    </div>
  )
}
