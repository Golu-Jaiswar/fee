import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { type Student, type Payment } from "./types";
import { getMonth, getYear, isAfter, startOfMonth, startOfYear } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Calculates payment status for a single student for a specific month
export function getPaymentStatus(student: Student, month: number, year: number, payments: Payment[]) {
  const { id, monthlyFee, registrationDate } = student;
  const paymentsForMonth = payments.filter(p => p.studentId === id && p.month === month && p.year === year);
  const totalPaidForMonth = paymentsForMonth.reduce((acc, p) => acc + p.amount, 0);

  const regDate = new Date(registrationDate);
  const monthStartDate = new Date(year, month - 1, 1);

  // If student registered after the selected month, no fee is due
  if (isAfter(regDate, monthStartDate) && (getYear(regDate) > year || getMonth(regDate) + 1 > month)) {
    return { totalPaid: totalPaidForMonth, outstanding: 0, status: "N/A" };
  }
  
  // This is a simplified calculation for the month's status badge.
  // A more accurate "outstanding" requires summing up all past months.
  const outstandingForMonth = monthlyFee - totalPaidForMonth;

  let status: "Paid" | "Partial" | "Unpaid" | "Overpaid" | "N/A" = "Unpaid";
  if (totalPaidForMonth >= monthlyFee) {
    status = "Paid";
  } else if (totalPaidForMonth > 0) {
    status = "Partial";
  }
  
  if (totalPaidForMonth > monthlyFee) {
    status = "Overpaid";
  }

  return { totalPaid: totalPaidForMonth, outstanding: outstandingForMonth > 0 ? outstandingForMonth : 0, status };
}


// Calculates the overall financial status of a student since registration
export function getOverallPaymentStatus(student: Student, payments: Payment[]) {
    const { id, registrationDate, monthlyFee, openingBalance } = student;

    const regDate = new Date(registrationDate);
    const today = new Date();

    let months = (today.getFullYear() - regDate.getFullYear()) * 12;
    months -= regDate.getMonth();
    months += today.getMonth();
    
    // Only count full months passed. If registration was on 15th Jan, Jan is not counted until Feb.
    const totalMonths = months < 0 ? 0 : months;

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


// Get a summary for the entire year
export function getYearlySummary(students: Student[], payments: Payment[], year: number) {
    let totalExpected = 0;
    
    students.forEach(student => {
        const regDate = new Date(student.registrationDate);
        const yearStartDate = startOfYear(new Date(year, 0, 1));

        if (getYear(regDate) > year) return; // Student joined in a future year

        let monthsInYear = 12;
        if(getYear(regDate) === year) {
            monthsInYear = 12 - getMonth(regDate);
        }
        
        totalExpected += monthsInYear * student.monthlyFee;
        // Add opening balance if registration was in this year
        if(getYear(regDate) === year) {
             totalExpected += student.openingBalance;
        }
    });

    const totalPaid = payments
        .filter(p => p.year === year)
        .reduce((sum, p) => sum + p.amount, 0);

    const totalDue = totalExpected - totalPaid;

    return { totalExpected, totalPaid, totalDue: totalDue > 0 ? totalDue : 0 };
}


// Get a summary for a specific month
export function getMonthlySummary(students: Student[], payments: Payment[], year: number, month: number) {
    let totalExpected = 0;

    students.forEach(student => {
        const regDate = new Date(student.registrationDate);
        const monthStartDate = startOfMonth(new Date(year, month - 1, 1));
        
        // If student registered after this month, don't count their fee
        if (isAfter(regDate, monthStartDate)) {
            return;
        }

        totalExpected += student.monthlyFee;
    });

    const totalPaid = payments
        .filter(p => p.year === year && p.month === month)
        .reduce((sum, p) => sum + p.amount, 0);
        
    // simplified due for the month view
    const totalDue = totalExpected - totalPaid;

    return { totalExpected, totalPaid, totalDue: totalDue > 0 ? totalDue : 0 };
}
