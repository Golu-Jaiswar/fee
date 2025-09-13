"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getPaymentStatus, getOverallPaymentStatus, getMonthlySummary } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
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

  return (
    <AppShell onStudentUpdate={fetchData}>
      {loading ? renderLoadingSkeletons() : (
          <>
            {/* Monthly Summary */}
            <div className="grid gap-4 md:grid-cols-3">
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
                <Card>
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
            
              {/* Student Cards Carousel */}
              {studentsWithStatus.length > 0 ? (
                <Carousel
                  opts={{
                    align: "start",
                  }}
                  className="w-full"
                >
                  <CarouselContent>
                    {studentsWithStatus.map((student) => (
                      <CarouselItem key={student.id} className="md:basis-1/2 lg:basis-1/3">
                        <div className="p-1">
                          <StudentCard 
                            student={student} 
                            onUpdate={fetchData}
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
              ) : (
                   <Card>
                      <CardContent className="pt-6">
                          <p className="text-center text-muted-foreground">
                              No students found. Add a new student to get started.
                          </p>
                      </CardContent>
                  </Card>
              )}
        </>
      )}
    </AppShell>
  );
}
