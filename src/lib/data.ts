
import type { Student, Payment } from './types';

const isClient = typeof window !== 'undefined';

// --- Data Hydration ---
let students: Student[] = [];
let payments: Payment[] = [];

if (isClient) {
    const storedStudents = localStorage.getItem('students');
    if (storedStudents) {
        students = JSON.parse(storedStudents);
    }
    const storedPayments = localStorage.getItem('payments');
    if (storedPayments) {
        payments = JSON.parse(storedPayments);
    }
}

// --- Helper functions ---

const saveStudents = () => {
    if (isClient) {
        localStorage.setItem('students', JSON.stringify(students));
    }
};

const savePayments = () => {
    if (isClient) {
        localStorage.setItem('payments', JSON.stringify(payments));
    }
};


// Functions to read the data
export const getStudents = () => students;
export const getPayments = () => payments;

// Functions to update the in-memory data
export const addStudent = (student: Student) => {
  students.push(student);
  saveStudents();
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
      savePayments();
  }
};

export const updateStudent = (student: Student) => {
    const index = students.findIndex(s => s.id === student.id);
    if (index !== -1) {
        students[index] = student;
        saveStudents();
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
      savePayments();
    } else {
      // If opening balance is set to 0, remove the record
      payments = payments.filter(p => p.id !== `ob-${student.id}`);
      savePayments();
    }
}

export const deleteStudent = (studentId: string) => {
    students = students.filter(s => s.id !== studentId);
    payments = payments.filter(p => p.studentId !== studentId);
    saveStudents();
    savePayments();
};

export const addPayment = (payment: Payment) => {
    payments.push(payment);
    savePayments();
}
