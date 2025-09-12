import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { students } from "@/lib/data";
import { type Student, type Payment } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getPaymentStatus(studentId: string, monthlyFee: number, month: number, year: number, payments: Payment[]) {
  const paymentsForMonth = payments.filter(p => p.studentId === studentId && p.month === month && p.year === year);
  const totalPaid = paymentsForMonth.reduce((acc, p) => acc + p.amount, 0);
  
  // For the current month's status, we also need to consider the balance from previous months.
  const student = students.find(s => s.id === studentId);
  if (!student) return { totalPaid: 0, outstanding: 0, status: "Unpaid" };

  const overallStatus = getOverallPaymentStatus(student);
  const outstanding = monthlyFee - totalPaid + Math.max(0, overallStatus.totalDue - (monthlyFee - totalPaid));
  

  let status: "Paid" | "Partial" | "Unpaid" | "Overpaid" = "Unpaid";
  const regDate = new Date(student.registrationDate);
  const monthStartDate = new Date(year, month - 1, 1);

  if (regDate > monthStartDate) {
    // Student registered after this month started, so no fee is due for this month.
    return { totalPaid, outstanding: 0, status: "Paid" };
  }
  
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

export function getOverallPaymentStatus(student: Student) {
    const { id, registrationDate, monthlyFee, openingBalance } = student;
    const { payments } = require("./data");

    const regDate = new Date(registrationDate);
    const today = new Date();

    let months = (today.getFullYear() - regDate.getFullYear()) * 12;
    months -= regDate.getMonth();
    months += today.getMonth();
    const totalMonths = months <= 0 ? 0 : months + (today.getDate() >= regDate.getDate() ? 1 : 0);

    const totalExpected = (totalMonths * monthlyFee) + openingBalance;

    const totalPaid = payments
        .filter((p: Payment) => p.studentId === id)
        .reduce((sum: number, p: Payment) => sum + p.amount, 0);

    const totalDue = totalExpected - totalPaid;

    return {
        totalPaid,
        totalDue: totalDue > 0 ? totalDue : 0,
        totalAdvance: totalDue < 0 ? -totalDue : 0,
    };
}
