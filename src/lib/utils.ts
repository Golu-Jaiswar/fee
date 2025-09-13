import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { type Student, type Payment } from "./types";
import { getMonth, getYear, isAfter, startOfMonth, startOfYear, differenceInCalendarMonths } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


// Calculates payment status for a single student for a specific month, considering past balances.
export function getPaymentStatus(student: Student, month: number, year: number, payments: Payment[]) {
  const { id, monthlyFee, registrationDate } = student;
  const regDate = new Date(registrationDate);
  const monthStartDate = new Date(year, month - 1, 1);

  // If student registered after the selected month, no fee is due for this month
  if (isAfter(regDate, monthStartDate) && (getYear(regDate) > year || getMonth(regDate) + 1 > month)) {
    return { totalPaidForMonth: 0, dueForMonth: 0, status: "N/A" };
  }

  const { totalDue } = getOverallPaymentStatus(student, payments, new Date(year, month - 1, 1));
  const { totalDue: duePreviousMonth } = getOverallPaymentStatus(student, payments, new Date(year, month - 2, 1));

  const totalPaidForMonth = payments
    .filter(p => p.studentId === id && p.month === month && p.year === year)
    .reduce((acc, p) => acc + p.amount, 0);

  // Fee is due if the student was registered in or before this month.
  const isEnrolled = !isAfter(regDate, monthStartDate);
  const feeForThisMonth = isEnrolled ? monthlyFee : 0;
  
  // The amount due for just this month is the fee plus any outstanding balance from previous months.
  const dueForMonth = feeForThisMonth + (duePreviousMonth > 0 ? duePreviousMonth : 0);

  let status: "Paid" | "Partial" | "Unpaid" | "Overpaid" | "N/A" = "Unpaid";
  if (!isEnrolled) {
    status = "N/A";
  } else if (totalPaidForMonth >= dueForMonth) {
    status = "Paid";
  } else if (totalPaidForMonth > 0) {
    status = "Partial";
  }
  
  // Overpaid status if they paid more than what was due for the month (fee + previous dues)
  if (totalPaidForMonth > dueForMonth) {
    status = "Overpaid";
  }


  return { totalPaidForMonth, dueForMonth, status };
}


// Calculates the overall financial status of a student up to a given date
export function getOverallPaymentStatus(student: Student, payments: Payment[], upToDate: Date = new Date()) {
    const { id, registrationDate, monthlyFee, openingBalance } = student;

    const regDate = new Date(registrationDate);
    const startDate = startOfMonth(regDate);
    const endDate = startOfMonth(upToDate);
    
    // Only calculate for months student has been enrolled
    if (isAfter(startDate, endDate)) {
       return {
        totalPaid: 0,
        totalDue: openingBalance > 0 ? openingBalance : 0,
        totalAdvance: openingBalance < 0 ? -openingBalance : 0,
      };
    }

    const totalMonths = differenceInCalendarMonths(endDate, startDate) + 1;

    const totalExpected = (totalMonths * monthlyFee) + openingBalance;

    const allPaymentsToDate = payments
        .filter((p: Payment) => {
            const paymentDate = new Date(p.year, p.month - 1, 1);
            return p.studentId === id && !isAfter(paymentDate, endDate);
        });

    const totalPaid = allPaymentsToDate.reduce((sum: number, p: Payment) => sum + p.amount, 0);

    const totalBalance = totalExpected - totalPaid;

    return {
        totalPaid,
        totalDue: totalBalance > 0 ? totalBalance : 0,
        totalAdvance: totalBalance < 0 ? -totalBalance : 0,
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
