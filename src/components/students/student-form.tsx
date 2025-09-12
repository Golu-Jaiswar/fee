"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import { type Student, type Payment } from "@/lib/types"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { addStudent, updateStudent } from "@/lib/data"

const studentFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  contact: z.string().min(10, "Please enter a valid contact number."),
  subjects: z.string().min(2, "Subjects are required."),
  monthlyFee: z.coerce.number().min(0, "Monthly fee must be a positive number."),
  registrationDate: z.date({
    required_error: "Admission date is required.",
  }),
  openingBalance: z.coerce.number().default(0).describe("Positive for amount due, negative for advance paid."),
})

type StudentFormValues = z.infer<typeof studentFormSchema>

interface StudentFormProps {
    student?: Student;
    setDialogOpen: (open: boolean) => void;
    onStudentUpdate: () => void;
    students: Student[];
    payments: Payment[];
}

export function StudentForm({ student, setDialogOpen, onStudentUpdate }: StudentFormProps) {
  const defaultValues: Partial<StudentFormValues> = student ? {
    ...student,
    registrationDate: new Date(student.registrationDate),
  } : {
    name: "",
    contact: "",
    subjects: "",
    monthlyFee: 0,
    registrationDate: new Date(),
    openingBalance: 0,
  };
  
  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues,
    mode: "onChange",
  })

  function onSubmit(data: StudentFormValues) {
    const formattedDate = format(data.registrationDate, "yyyy-MM-dd");
    let updatedData;
    
    if (student) {
        // Update existing student
        updatedData = updateStudent({ ...student, ...data, registrationDate: formattedDate });
    } else {
        // Add new student
        const newStudent: Student = {
            id: Date.now().toString(),
            ...data,
            registrationDate: formattedDate,
        };
        updatedData = addStudent(newStudent);
    }
    
    toast({
      title: `${student ? "Student Updated" : "Student Added"}`,
      description: `${data.name}'s information has been saved.`,
    });

    // This is a bit of a hack to re-fetch the data from the global scope in data.ts
    const { getStudents, getPayments } = require("@/lib/data");
    onStudentUpdate(getStudents(), getPayments());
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
              <FormLabel>Contact Phone</FormLabel>
              <FormControl>
                <Input placeholder="9876543210" {...field} />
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
        <FormField
          control={form.control}
          name="registrationDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Admission Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="openingBalance"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Opening Balance (INR)</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormDescription>
                Enter previous due (+) or advance paid (-).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">{student ? "Update Student" : "Add Student"}</Button>
      </form>
    </Form>
  )
}
