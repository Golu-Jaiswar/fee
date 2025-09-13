"use client"

import { MoreVertical, Trash, Edit, IndianRupee } from "lucide-react"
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

import type { Student } from "@/lib/types"
import { StudentForm } from "./student-form"
import { PaymentManager } from "./payment-manager"
import { toast } from "@/hooks/use-toast"
import { deleteStudent } from "@/lib/data"

interface StudentActionsProps {
  student: Student;
  onUpdate: () => void;
}

export function StudentActions({ student, onUpdate }: StudentActionsProps) {
  const [isPaymentsOpen, setIsPaymentsOpen] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false);

  const handleDelete = async () => {
    try {
        await deleteStudent(student.id);
        toast({ title: "Student Deleted", description: `${student.name} has been deleted.`});
        onUpdate();
    } catch (error) {
        toast({ title: "Error", description: "Could not delete student.", variant: "destructive" });
    }
  }

  return (
    <>
      <AlertDialog>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreVertical className="h-4 w-4" />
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
            <PaymentManager student={student} onPaymentUpdate={onUpdate} />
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
            <StudentForm student={student} setDialogOpen={setIsEditOpen} onStudentUpdate={onUpdate} />
        </DialogContent>
      </Dialog>
    </>
  )
}
