"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { students as initialStudents, payments as initialPayments } from "@/lib/data";
import { StudentDataTable } from "@/components/students/student-data-table";
import { columns } from "@/components/students/columns";
import { getPaymentStatus } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Student, Payment } from "@/lib/types";

export default function DashboardPage() {
  const [students, setStudents] = React.useState<Student[]>(initialStudents);
  const [payments, setPayments] = React.useState<Payment[]>(initialPayments);

  // This function will be passed to child components to update the state
  const updateStudents = (newStudents: Student[]) => {
    setStudents(newStudents);
  };

  const updatePayments = (newPayments: Payment[]) => {
    setPayments(newPayments);
  };

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const studentsWithStatus = students.map(student => ({
    ...student,
    ...getPaymentStatus(student.id, student.monthlyFee, currentMonth, currentYear, payments)
  }));

  const paidStudents = studentsWithStatus.filter(s => s.status === 'Paid' || s.status === 'Overpaid');
  const unpaidStudents = studentsWithStatus.filter(s => s.status === 'Unpaid' || s.status === 'Partial');

  return (
    <AppShell onStudentUpdate={() => setStudents([...initialStudents])}>
       <Card>
        <CardHeader>
          <CardTitle>Student Fee Status</CardTitle>
          <CardDescription>
            Overview of students' fee payments for the current month.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="unpaid">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="unpaid">Unpaid ({unpaidStudents.length})</TabsTrigger>
              <TabsTrigger value="paid">Paid ({paidStudents.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="unpaid">
                <StudentDataTable columns={columns} data={unpaidStudents} onDataUpdate={() => setStudents([...initialStudents])} />
            </TabsContent>
            <TabsContent value="paid">
                <StudentDataTable columns={columns} data={paidStudents} onDataUpdate={() => setStudents([...initialStudents])} />
            </TabsContent>
          </Tabs>
        </CardContent>
       </Card>
    </AppShell>
  );
}
