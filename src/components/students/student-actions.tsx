"use client"

import { MoreHorizontal, Trash, Edit, IndianRupee } from "lucide-react"
import React from 'react'
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import type { Student, Payment } from "@/lib/types"
import { StudentForm } from "./student-form"
import { PaymentManager } from "./payment-manager"
import { toast } from "@/hooks/use-toast"
import { deleteStudent } from "@/lib/data"

interface StudentActionsProps {
  student: Student;
  students: Student[];
  payments: Payment[];
  onUpdate: (students: Student[], payments: Payment[]) => void;
}

export function StudentActions({ student, students, payments, onUpdate }: StudentActionsProps) {
  const [isPaymentsOpen, setIsPaymentsOpen] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false);

  const handleDelete = () => {
    const {students: updatedStudents, payments: updatedPayments} = deleteStudent(student.id, payments);
    toast({ title: "Student Deleted", description: `${student.name} has been deleted.`});
    onUpdate(updatedStudents, updatedPayments);
  }
  
  const handleDataUpdate = () => {
    // This is a bit of a hack to re-fetch the data from the global scope in data.ts
    const { getStudents, getPayments } = require("@/lib/data");
    onUpdate(getStudents(), getPayments());
  }


  return (
    <>
      <AlertDialog>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => setIsPaymentsOpen(true)}>
              <IndianRupee className="mr-2 h-4 w-4" />
              Manage Payments
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setIsEditOpen(true)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <AlertDialogTrigger asChild>
              <DropdownMenuItem className="text-destructive focus:text-destructive">
                <Trash className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </AlertDialogTrigger>
          </DropdownMenuContent>
        </DropdownMenu>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete {student.name}
              and all associated payment data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isPaymentsOpen} onOpenChange={setIsPaymentsOpen}>
        <DialogContent className="max-w-3xl">
            <DialogHeader>
                <DialogTitle>Manage Payments for {student.name}</DialogTitle>
                <DialogDescription>
                    Record new payments, view history, and send reminders.
                </DialogDescription>
            </DialogHeader>
            <PaymentManager student={student} onPaymentUpdate={handleDataUpdate} payments={payments} />
        </DialogContent>
      </Dialog>
      
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>Edit Student</DialogTitle>
                <DialogDescription>
                    Update the details for {student.name}.
                </DialogDescription>
            </DialogHeader>
            <StudentForm student={student} setDialogOpen={setIsEditOpen} onStudentUpdate={handleDataUpdate} students={students} payments={payments} />
        </DialogContent>
      </Dialog>
    </>
  )
}
