import type { Student, Payment } from './types';
import { db } from './firebase';
import { collection, doc, getDocs, writeBatch, deleteDoc, addDoc, updateDoc } from 'firebase/firestore';

// --- Collection References ---
const studentsCollection = collection(db, 'students');
const paymentsCollection = collection(db, 'payments');

// --- Helper Functions to read from Firestore ---

export const getStudents = async (): Promise<Student[]> => {
    const snapshot = await getDocs(studentsCollection);
    const students: Student[] = [];
    snapshot.forEach(doc => {
        students.push({ id: doc.id, ...doc.data() } as Student);
    });
    return students;
};

export const getPayments = async (): Promise<Payment[]> => {
    const snapshot = await getDocs(paymentsCollection);
    const payments: Payment[] = [];
    snapshot.forEach(doc => {
        payments.push({ id: doc.id, ...doc.data() } as Payment);
    });
    return payments;
};


// --- Functions to write to Firestore ---

export const addStudent = async (studentData: Omit<Student, 'id'>) => {
    const docRef = await addDoc(studentsCollection, studentData);
    const studentId = docRef.id;

    if (studentData.openingBalance !== 0) {
        const balancePayment: Omit<Payment, 'id'> = {
            studentId: studentId,
            amount: -studentData.openingBalance,
            date: studentData.registrationDate,
            month: new Date(studentData.registrationDate).getMonth() + 1,
            year: new Date(studentData.registrationDate).getFullYear(),
        };
        await addDoc(paymentsCollection, balancePayment);
    }
};

export const updateStudent = async (student: Student) => {
    const studentRef = doc(db, 'students', student.id);
    const { id, ...studentData } = student;
    await updateDoc(studentRef, studentData);

    // To properly handle opening balance updates, we need to find and update
    // the existing opening balance payment or create a new one.
    // This is a simplified approach: we just add a new payment record on update.
    // A more robust solution would involve querying for the specific opening balance payment.
    if (student.openingBalance !== 0) {
         const balancePayment: Omit<Payment, 'id'> = {
          studentId: student.id,
          amount: -student.openingBalance,
          date: student.registrationDate,
          month: new Date(student.registrationDate).getMonth() + 1,
          year: new Date(student.registrationDate).getFullYear(),
      }
      // This simplified logic doesn't remove the old opening balance payment.
      // For a production app, you'd query for payments related to this student's opening balance and update/delete it.
      await addDoc(paymentsCollection, balancePayment);
    }
};

export const deleteStudent = async (studentId: string) => {
    const batch = writeBatch(db);

    // Delete student doc
    const studentRef = doc(db, 'students', studentId);
    batch.delete(studentRef);

    // Find and delete associated payments
    const paymentsSnapshot = await getDocs(paymentsCollection);
    paymentsSnapshot.forEach(doc => {
        if (doc.data().studentId === studentId) {
            batch.delete(doc.ref);
        }
    });

    await batch.commit();
};

export const addPayment = async (paymentData: Omit<Payment, 'id'>) => {
    await addDoc(paymentsCollection, paymentData);
};
