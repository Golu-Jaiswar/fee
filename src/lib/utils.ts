import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { type Student, type Payment } from "./types";
import { getMonth, getYear, isAfter, startOfMonth, startOfYear, differenceInCalendarMonths } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


// Calculates payment status for a single student for a specific month.
export function getPaymentStatus(student: Student, month: number, year: number, payments: Payment[]) {
  const { id, monthlyFee, registrationDate } = student;
  const regDate = new Date(registrationDate);
  const monthStartDate = new Date(year, month - 1, 1);

  // If student registered after the selected month, no fee is due for this month
  if (getYear(regDate) > year || (getYear(regDate) === year && getMonth(regDate) + 1 > month)) {
    return { totalPaidForMonth: 0, dueForMonth: 0, status: "N/A" };
  }

  const { totalDue } = getOverallPaymentStatus(student, payments, new Date(year, month, 0));
  
  const paymentsForMonth = payments
    .filter(p => p.studentId === id && p.month === month && p.year === year)
    
  const totalPaidForMonth = paymentsForMonth.reduce((acc, p) => acc + p.amount, 0);

  // Fee is due if the student was registered in or before this month.
  const feeForThisMonth = monthlyFee;
  
  // Total due for this month is the fee for this month plus whatever was due up until the *end* of last month.
  const { totalDue: outstandingFromPrevious } = getOverallPaymentStatus(student, payments, new Date(year, month -1, 0));
  const dueForMonth = feeForThisMonth + outstandingFromPrevious;

  let status: "Paid" | "Partial" | "Unpaid" | "Overpaid" | "N/A" = "Unpaid";

  if (totalPaidForMonth >= dueForMonth) {
    status = "Paid";
  } else if (totalPaidForMonth > 0) {
    status = "Partial";
  }
  
  // Overpaid status if they paid more than what was due for the month
  if (totalPaidForMonth > dueForMonth) {
    status = "Overpaid";
  }
  
  // If the total due by the end of this month is zero or less (advance), it's Paid.
  if (totalDue <= 0) {
    status = "Paid";
    // Check if there was an overpayment this specific month compared to what was due for it
    if (totalPaidForMonth > dueForMonth) {
        status = "Overpaid";
    }
  }


  return { totalPaidForMonth, dueForMonth, status };
}


// Calculates the overall financial status of a student up to a given date
export function getOverallPaymentStatus(student: Student, payments: Payment[], upToDate: Date = new Date()) {
    const { id, registrationDate, monthlyFee } = student;

    const regDate = new Date(registrationDate);
    const startDate = startOfMonth(regDate);
    const endDate = startOfMonth(upToDate);
    
    // Total months between registration and the "upToDate", inclusive
    const totalMonths = differenceInCalendarMonths(endDate, startDate) + 1;
    
    // If student hadn't registered yet, their balance is just the opening balance
    if (totalMonths <= 0) {
      return { 
        totalPaid: 0, 
        totalDue: student.openingBalance > 0 ? student.openingBalance : 0, 
        totalAdvance: student.openingBalance < 0 ? -student.openingBalance : 0 
      };
    }

    const totalExpectedFee = totalMonths * monthlyFee;

    const allPaymentsToDate = payments
        .filter((p: Payment) => {
            const paymentDate = new Date(p.year, p.month - 1, 1);
            return p.studentId === id && !isAfter(paymentDate, endDate);
        });

    const totalPaid = allPaymentsToDate.reduce((sum: number, p: Payment) => sum + p.amount, 0);

    const totalBalance = (totalExpectedFee + student.openingBalance) - totalPaid;

    return {
        totalPaid,
        totalDue: totalBalance > 0 ? totalBalance : 0,
        totalAdvance: totalBalance < 0 ? -totalBalance : 0,
    };
}


// Get a summary for a specific month
export function getMonthlySummary(students: Student[], payments: Payment[], year: number, month: number) {
    let totalExpected = 0;
    let totalDueOutstanding = 0;

    students.forEach(student => {
        const regDate = new Date(student.registrationDate);
        const monthStartDate = startOfMonth(new Date(year, month - 1, 1));
        
        // If student registered after this month, don't count their fee
        if (isAfter(regDate, monthStartDate)) {
            return;
        }

        totalExpected += student.monthlyFee;
        const { totalDue } = getOverallPaymentStatus(student, payments, new Date(year, month-1, 0));
        totalDueOutstanding += totalDue;
    });

    const totalPaid = payments
        .filter(p => p.year === year && p.month === month)
        .reduce((sum, p) => sum + p.amount, 0);
        
    const totalDueForMonth = (totalExpected + totalDueOutstanding) - totalPaid;

    return { totalExpected, totalPaid, totalDue: totalDueForMonth > 0 ? totalDueForMonth : 0 };
}
