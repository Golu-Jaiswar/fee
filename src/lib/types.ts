export interface Student {
  id: string;
  name: string;
  contact: string;
  subjects: string;
  monthlyFee: number;
  registrationDate: string; // YYYY-MM-DD
  openingBalance: number; // Positive for due, negative for advance
}

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  month: number; // 1-12
  year: number;
}
