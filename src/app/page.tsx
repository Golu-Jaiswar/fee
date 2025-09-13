"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { StudentDataTable } from "@/components/students/student-data-table";
import { columns } from "@/components/students/columns";
import { getPaymentStatus, getOverallPaymentStatus, getMonthlySummary } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Student, Payment } from "@/lib/types";
import { format } from "date-fns";
import { IndianRupee, Users, CheckCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";


export default function DashboardPage() {
  const [students, setStudents] = React.useState<Student[]>([]);
  const [payments, setPayments] = React.useState<Payment[]>([]);

  const [selectedYear, setSelectedYear] = React.useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState<number>(new Date().getMonth() + 1);
  const [searchTerm, setSearchTerm] = React.useState("");

  const onDataUpdate = (newStudents: Student[], newPayments: Payment[]) => {
    setStudents(newStudents);
    setPayments(newPayments);
  };
  
  const getYearOptions = () => {
    if (students.length === 0) {
      return [new Date().getFullYear()];
    }
    const firstYear = students.reduce((year, s) => {
        const regYear = new Date(s.registrationDate).getFullYear();
        return regYear < year ? regYear : year;
    }, new Date().getFullYear());
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let y = currentYear; y >= firstYear; y--) {
        years.push(y);
    }
    return years;
  }
  const yearOptions = getYearOptions();
  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: format(new Date(selectedYear, i), "MMMM"),
  }));
  
  const monthlySummary = getMonthlySummary(students, payments, selectedYear, selectedMonth);

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const studentsWithStatus = filteredStudents.map(student => ({
    ...student,
    ...getPaymentStatus(student, selectedMonth, selectedYear, payments),
    ...getOverallPaymentStatus(student, payments)
  }));
  
  const unpaidStudents = studentsWithStatus.filter(s => s.status === 'Unpaid' || s.status === 'Partial');
  const paidStudents = studentsWithStatus.filter(s => s.status === 'Paid' || s.status === 'Overpaid');


  const newAdmissions = students.filter(s => {
      const regDate = new Date(s.registrationDate);
      return regDate.getFullYear() === selectedYear && regDate.getMonth() + 1 === selectedMonth;
  });

  return (
    <AppShell onStudentUpdate={(newStudents, newPayments) => onDataUpdate(newStudents, newPayments)} students={students} payments={payments}>
      {/* Filters */}
      <Card>
        <CardHeader>
            <CardTitle>Student Overview</CardTitle>
            <CardDescription>Filter students by name and view status for a specific month.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4">
            <Input 
                placeholder="Search by student name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
            />
             <div className="flex gap-4">
                 <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(Number(value))}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select Year" />
                    </SelectTrigger>
                    <SelectContent>
                        {yearOptions.map(year => (
                            <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(Number(value))}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select Month" />
                    </SelectTrigger>
                    <SelectContent>
                        {monthOptions.map(month => (
                            <SelectItem key={month.value} value={month.value.toString()}>{month.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </CardContent>
      </Card>
      
      {/* Monthly Summary */}
      <Card>
        <CardHeader>
            <CardTitle>Monthly Summary for {format(new Date(selectedYear, selectedMonth - 1), "MMMM yyyy")}</CardTitle>
            <CardDescription>An overview of your finances for the selected month.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expected This Month</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{monthlySummary.totalExpected.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collected This Month</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{monthlySummary.totalPaid.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Due This Month</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{monthlySummary.totalDue.toLocaleString()}</div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
      
      <div className="grid md:grid-cols-2 gap-8">
        {/* Unpaid Students */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <XCircle className="h-6 w-6 text-destructive" />
              <CardTitle>Unpaid Students ({unpaidStudents.length})</CardTitle>
            </div>
            <CardDescription>
              Students with outstanding fees for {format(new Date(selectedYear, selectedMonth - 1), "MMMM yyyy")}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {unpaidStudents.length > 0 ? (
              <ul className="space-y-3">
                {unpaidStudents.map(student => (
                  <li key={student.id} className="flex items-center justify-between p-2 rounded-md border">
                    <div className="font-medium">{student.name}</div>
                    <Badge variant="destructive">Due: ₹{(student.dueForMonth - student.totalPaidForMonth).toLocaleString()}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No outstanding fees. Everyone has paid!</p>
            )}
          </CardContent>
        </Card>

        {/* Paid Students */}
        <Card>
          <CardHeader>
             <div className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <CardTitle>Paid Students ({paidStudents.length})</CardTitle>
            </div>
            <CardDescription>
              Students who have cleared their fees for {format(new Date(selectedYear, selectedMonth - 1), "MMMM yyyy")}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {paidStudents.length > 0 ? (
              <ul className="space-y-3">
                {paidStudents.map(student => (
                  <li key={student.id} className="flex items-center justify-between p-2 rounded-md border">
                    <div className="font-medium">{student.name}</div>
                     <Badge variant="default">{student.status}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No students have paid their fees yet.</p>
            )}
          </CardContent>
        </Card>
      </div>


      {/* Student Data Table */}
       <Card>
        <CardHeader>
          <CardTitle>Detailed Fee Status</CardTitle>
          <CardDescription>
            Complete payment details for all students for {format(new Date(selectedYear, selectedMonth - 1), "MMMM yyyy")}.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <StudentDataTable columns={columns} data={studentsWithStatus} onDataUpdate={(newStudents, newPayments) => onDataUpdate(newStudents, newPayments)} students={students} payments={payments} />
        </CardContent>
       </Card>

        {/* New Admissions */}
        <Card>
            <CardHeader>
                <CardTitle>New Admissions in {format(new Date(selectedYear, selectedMonth - 1), "MMMM yyyy")}</CardTitle>
                <CardDescription>Students who joined in the selected month.</CardDescription>
            </CardHeader>
            <CardContent>
                {newAdmissions.length > 0 ? (
                    <ul className="space-y-2">
                        {newAdmissions.map(student => (
                            <li key={student.id} className="flex items-center justify-between p-2 rounded-md border">
                                <div className="font-medium">{student.name}</div>
                                <div className="text-sm text-muted-foreground">Joined on {format(new Date(student.registrationDate), "do MMMM")}</div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No new admissions this month.</p>
                )}
            </CardContent>
        </Card>

    </AppShell>
  );
}
