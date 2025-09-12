import type { Student, Payment } from './types';

// Let's create some students
export const students: Student[] = [
  { id: '1', name: 'Aarav Sharma', contact: '9876543210', subjects: 'Math, Physics', monthlyFee: 2000, registrationDate: '2023-01-15', openingBalance: 0 },
  { id: '2', name: 'Diya Patel', contact: '9876543211', subjects: 'Chemistry, Biology', monthlyFee: 2200, registrationDate: '2023-02-01', openingBalance: -500 }, // 500 advance
  { id: '3', name: 'Rohan Gupta', contact: '9876543212', subjects: 'English, History', monthlyFee: 1800, registrationDate: '2023-03-10', openingBalance: 1000 }, // 1000 due
  { id: '4', name: 'Priya Singh', contact: '9876543213', subjects: 'Computer Science', monthlyFee: 2500, registrationDate: '2023-01-20', openingBalance: 0 },
  { id: '5', name: 'Aditya Kumar', contact: '9876543214', subjects: 'Math, Chemistry', monthlyFee: 2100, registrationDate: '2023-04-05', openingBalance: 0 },
];

// Let's create some payments. We'll simulate a few months of data.
// Let's assume current month is July 2024 for demonstration.
export const payments: Payment[] = [
  // Aarav Sharma (ID 1, Fee 2000)
  { id: 'p1', studentId: '1', amount: 2000, date: '2024-05-05', month: 5, year: 2024 },
  { id: 'p2', studentId: '1', amount: 2000, date: '2024-06-04', month: 6, year: 2024 },
  // Diya Patel (ID 2, Fee 2200)
  { id: 'p3', studentId: '2', amount: 2200, date: '2024-05-08', month: 5, year: 2024 },
  { id: 'p4', studentId: '2', amount: 1500, date: '2024-06-10', month: 6, year: 2024 }, // Partial payment
  { id: 'p5', studentId: '2', amount: 700, date: '2024-06-20', month: 6, year: 2024 }, // Completed partial payment
  { id: 'p10', studentId: '2', amount: 2200, date: '2024-07-05', month: 7, year: 2024 },
  // Rohan Gupta (ID 3, Fee 1800)
  { id: 'p6', studentId: '3', amount: 1800, date: '2024-05-02', month: 5, year: 2024 },
  { id: 'p11', studentId: '3', amount: 2800, date: '2024-07-06', month: 7, year: 2024 }, // Paid last month's due + current
  // Priya Singh (ID 4, Fee 2500)
  { id: 'p7', studentId: '4', amount: 2500, date: '2024-05-07', month: 5, year: 2024 },
  { id: 'p8', studentId: '4', amount: 1000, date: '2024-06-09', month: 6, year: 2024 }, // Partial payment for June
  // Aditya Kumar (ID 5, Fee 2100)
  { id: 'p9', studentId: '5', amount: 2100, date: '2024-07-01', month: 7, year: 2024 },
];
