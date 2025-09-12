import type { Student, Payment } from './types';

// Let's create some students
export let students: Student[] = [];

// Let's create some payments. We'll simulate a few months of data.
// Let's assume current month is July 2024 for demonstration.
export let payments: Payment[] = [];

// Functions to update the in-memory data
// In a real app, these would be API calls
export const addStudent = (student: Student) => {
  students.push(student);
};

export const updateStudent = (student: Student) => {
    const index = students.findIndex(s => s.id === student.id);
    if (index !== -1) {
        students[index] = student;
    }
}

export const deleteStudent = (studentId: string) => {
    const index = students.findIndex(s => s.id === studentId);
    if (index !== -1) {
        students.splice(index, 1);
    }
};

export const addPayment = (payment: Payment) => {
    payments.push(payment);
}
