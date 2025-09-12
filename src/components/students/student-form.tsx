"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import { type Student } from "@/lib/types"

const studentFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  contact: z.string().min(5, "Contact information is required."),
  subjects: z.string().min(2, "Subjects are required."),
  monthlyFee: z.coerce.number().min(0, "Monthly fee must be a positive number."),
})

type StudentFormValues = z.infer<typeof studentFormSchema>

interface StudentFormProps {
    student?: Student;
    setDialogOpen: (open: boolean) => void;
}

export function StudentForm({ student, setDialogOpen }: StudentFormProps) {
  const defaultValues: Partial<StudentFormValues> = student ? {
    name: student.name,
    contact: student.contact,
    subjects: student.subjects,
    monthlyFee: student.monthlyFee,
  } : {};
  
  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues,
    mode: "onChange",
  })

  function onSubmit(data: StudentFormValues) {
    // In a real app, this would be a server action call
    toast({
      title: `${student ? "Student Updated" : "Student Added"}`,
      description: "The student's information has been saved successfully.",
    });
    setDialogOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Aarav Sharma" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="contact"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contact (Email/Phone)</FormLabel>
              <FormControl>
                <Input placeholder="aarav.sharma@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="subjects"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subjects</FormLabel>
              <FormControl>
                <Input placeholder="Math, Physics" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="monthlyFee"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Monthly Fee (INR)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="2000" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">{student ? "Update Student" : "Add Student"}</Button>
      </form>
    </Form>
  )
}
