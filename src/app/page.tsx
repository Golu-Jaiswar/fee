"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getPaymentStatus, getOverallPaymentStatus, getMonthlySummary } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Student, Payment } from "@/lib/types";
import { format } from "date-fns";
import { StudentCard } from "@/components/students/student-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { getStudents, getPayments } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { Download } from "lucide-react";

export default function DashboardPage() {
  const [students, setStudents] = React.useState<Student[]>([]);
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchData = async () => {
    setLoading(true);
    const [studentsData, paymentsData] = await Promise.all([getStudents(), getPayments()]);
    setStudents(studentsData);
    setPayments(paymentsData);
    setLoading(false);
  };
  
  React.useEffect(() => {
    fetchData();
  }, []);

  const [selectedYear, setSelectedYear] = React.useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState<number>(new Date().getMonth() + 1);
  const [searchTerm, setSearchTerm] = React.useState("");
  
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
  
  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const studentsWithStatus = filteredStudents.map(student => ({
    ...student,
    ...getPaymentStatus(student, selectedMonth, selectedYear, payments),
    ...getOverallPaymentStatus(student, payments)
  }));
  
  const monthlySummary = getMonthlySummary(students, payments, selectedYear, selectedMonth);

  const renderLoadingSkeletons = () => (
    <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
    </div>
  );

  const exportToCsv = (data: any[], filename: string) => {
    if (data.length === 0) {
      return;
    }
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => JSON.stringify(row[header])).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = async () => {
    const allStudents = await getStudents();
    const allPayments = await getPayments();

    // Sanitize data for CSV
    const studentsForCsv = allStudents.map(({ id, ...s }) => s);
    const paymentsForCsv = allPayments.map(({ id, ...p }) => p);

    exportToCsv(studentsForCsv, 'students.csv');
    exportToCsv(paymentsForCsv, 'payments.csv');
  };

  return (
    <AppShell onStudentUpdate={fetchData}>
      {loading ? renderLoadingSkeletons() : (
          <>
            {/* Monthly Summary */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Expected Fees</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹{monthlySummary.totalExpected.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">for {format(new Date(selectedYear, selectedMonth - 1), "MMMM yyyy")}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">₹{monthlySummary.totalPaid.toLocaleString()}</div>
                         <p className="text-xs text-muted-foreground">in {format(new Date(selectedYear, selectedMonth - 1), "MMMM yyyy")}</p>
                    </CardContent>
                </Card>
                <Card className="md:col-span-2 lg:col-span-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Dues</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-destructive">₹{monthlySummary.totalDue.toLocaleString()}</div>
                         <p className="text-xs text-muted-foreground">outstanding for the month</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
              <CardHeader>
                  <CardTitle>Student Overview</CardTitle>
                  <CardDescription>Filter students, view status, and export data.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                  <Input 
                      placeholder="Search by student name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full sm:max-w-sm"
                  />
                   <div className="flex flex-col sm:flex-row gap-4">
                       <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(Number(value))}>
                          <SelectTrigger className="w-full sm:w-[180px]">
                              <SelectValue placeholder="Select Year" />
                          </SelectTrigger>
                          <SelectContent>
                              {yearOptions.map(year => (
                                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                      <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(Number(value))}>
                          <SelectTrigger className="w-full sm:w-[180px]">
                              <SelectValue placeholder="Select Month" />
                          </SelectTrigger>
                          <SelectContent>
                              {monthOptions.map(month => (
                                  <SelectItem key={month.value} value={month.value.toString()}>{month.label}</SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                       <Button onClick={handleExport} variant="outline" className="w-full sm:w-auto">
                        <Download className="mr-2 h-4 w-4" />
                        Export All Data
                      </Button>
                  </div>
              </CardContent>
            </Card>
            
              {/* Student Cards Carousel */}
              {studentsWithStatus.length > 0 ? (
                <Carousel
                  opts={{
                    align: "start",
                  }}
                  className="w-full"
                >
                  <CarouselContent className="-ml-2 md:-ml-4">
                    {studentsWithStatus.map((student) => (
                      <CarouselItem key={student.id} className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3">
                        <StudentCard 
                          student={student} 
                          onUpdate={fetchData}
                        />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="hidden sm:flex" />
                  <CarouselNext className="hidden sm:flex" />
                </Carousel>
              ) : (
                   <Card>
                      <CardContent className="pt-6">
                          <p className="text-center text-muted-foreground">
                              {students.length > 0 ? "No students match your search." : "No students found. Add one to get started."}
                          </p>
                      </CardContent>
                  </Card>
              )}
        </>
      )}
    </AppShell>
  );
}
