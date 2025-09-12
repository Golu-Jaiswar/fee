"use client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { StudentForm } from "./student-form"
import { PlusCircle } from "lucide-react"
import { useState } from "react"
import { Student, Payment } from "@/lib/types"

export function AddStudentDialog({ onStudentUpdate, students, payments }: { onStudentUpdate: (students: Student[], payments: Payment[]) => void, students: Student[], payments: Payment[] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1">
          <PlusCircle className="h-4 w-4" />
          Add Student
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Student</DialogTitle>
          <DialogDescription>
            Fill in the details below to add a new student to your roster.
          </DialogDescription>
        </DialogHeader>
        <StudentForm setDialogOpen={setIsOpen} onStudentUpdate={onStudentUpdate} students={students} payments={payments}/>
      </DialogContent>
    </Dialog>
  )
}
