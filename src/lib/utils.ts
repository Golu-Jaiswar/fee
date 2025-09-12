import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { payments } from "@/lib/data";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getPaymentStatus(studentId: string, monthlyFee: number, month: number, year: number) {
  const paymentsForMonth = payments.filter(p => p.studentId === studentId && p.month === month && p.year === year);
  const totalPaid = paymentsForMonth.reduce((acc, p) => acc + p.amount, 0);
  const outstanding = monthlyFee - totalPaid;

  let status: "Paid" | "Partial" | "Unpaid" | "Overpaid" = "Unpaid";
  if (totalPaid >= monthlyFee) {
    status = "Paid";
  } else if (totalPaid > 0) {
    status = "Partial";
  }
  
  if (totalPaid > monthlyFee) {
    status = "Overpaid";
  }

  return { totalPaid, outstanding, status };
}
