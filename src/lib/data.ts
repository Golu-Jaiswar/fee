import type { Student, Payment } from './types';

// In a real app, this would be a database.
// For this example, we use in-memory arrays.
let students: Student[] = [];
let payments: Payment[] = [];

// Functions to read the data
export const getStudents = () => [...students];
export const getPayments = () => [...payments];

// Functions to update the in-memory data
export const addStudent = (student: Student) => {
  students.push(student);
  // If there's an opening balance, create a payment record for it
  if (student.openingBalance !== 0) {
      const balancePayment: Payment = {
          id: `ob-${student.id}`,
          studentId: student.id,
          // Negative balance is an advance (payment), positive is a due (negative payment)
          amount: -student.openingBalance, 
          date: student.registrationDate,
          month: new Date(student.registrationDate).getMonth() + 1,
          year: new Date(student.registrationDate).getFullYear(),
      }
      // Remove existing opening balance payment if it exists, to avoid duplicates on update
      payments = payments.filter(p => p.id !== `ob-${student.id}`);
      payments.push(balancePayment);
  }
  return { students, payments };
};

export const updateStudent = (student: Student) => {
    const index = students.findIndex(s => s.id === student.id);
    if (index !== -1) {
        students[index] = student;
    }
    // Also handle opening balance update
    if (student.openingBalance !== 0) {
         const balancePayment: Payment = {
          id: `ob-${student.id}`,
          studentId: student.id,
          amount: -student.openingBalance,
          date: student.registrationDate,
          month: new Date(student.registrationDate).getMonth() + 1,
          year: new Date(student.registrationDate).getFullYear(),
      }
      payments = payments.filter(p => p.id !== `ob-${student.id}`);
      payments.push(balancePayment);
    } else {
      // If opening balance is set to 0, remove the record
      payments = payments.filter(p => p.id !== `ob-${student.id}`);
    }

    return { students, payments };
}

export const deleteStudent = (studentId: string, currentPayments: Payment[]) => {
    students = students.filter(s => s.id !== studentId);
    payments = currentPayments.filter(p => p.studentId !== studentId);
    return { students, payments };
};

export const addPayment = (payment: Payment) => {
    payments.push(payment);
    return { students, payments };
}
