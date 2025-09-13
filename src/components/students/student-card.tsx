"use client"

import * as React from "react"
import { format } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { Student, Payment } from "@/lib/types"
import { StudentActions } from "./student-actions"
import { Phone, Calendar, IndianRupee } from "lucide-react"

interface StudentCardProps {
    student: Student & { totalPaid: number, totalDue: number, status: string };
    onUpdate: (students: Student[], payments: Payment[]) => void;
    students: Student[];
    payments: Payment[];
}

export function StudentCard({ student, onUpdate, students, payments }: StudentCardProps) {
    let statusBadge: "default" | "secondary" | "destructive" = "secondary";
    if (student.status === "Paid" || student.status === "Overpaid") statusBadge = "default";
    if (student.status === "Unpaid" || student.status === "Partial") statusBadge = "destructive";
    
    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="text-xl">{student.name}</CardTitle>
                    <StudentActions student={student} onUpdate={onUpdate} students={students} payments={payments} />
                </div>
                <CardDescription>Status for this month: <Badge variant={statusBadge}>{student.status}</Badge></CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                <div className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span>{student.contact}</span>
                    </div>
                     <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Joined: {format(new Date(student.registrationDate), "do MMM yyyy")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <IndianRupee className="h-4 w-4" />
                        <span>Monthly Fee: ₹{student.monthlyFee.toLocaleString()}</span>
                    </div>
                </div>
                <Separator className="my-4" />
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <p className="text-xs text-muted-foreground">Total Paid to Date</p>
                        <p className="font-semibold text-base text-green-600">₹{student.totalPaid.toLocaleString()}</p>
                    </div>
                     <div>
                        <p className="text-xs text-muted-foreground">Remaining Dues</p>
                        <p className="font-semibold text-base text-destructive">₹{student.totalDue.toLocaleString()}</p>
                    </div>
                </div>
            </CardContent>
             <CardFooter className="text-xs text-muted-foreground">
                <p>Subjects: {student.subjects}</p>
            </CardFooter>
        </Card>
    )
}
