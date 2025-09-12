"use client"

import type { ColumnDef } from "@tanstack/react-table"
import type { Student } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { getPaymentStatus } from "@/lib/utils"
import { StudentActions } from "./student-actions"
import { ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"

export const columns: ColumnDef<Student>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
  },
  {
    accessorKey: "contact",
    header: "Contact",
  },
  {
    accessorKey: "subjects",
    header: "Subjects",
  },
  {
    accessorKey: "monthlyFee",
    header: ({ column }) => {
        return (
          <div className="text-right">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Monthly Fee
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("monthlyFee"))
      const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(amount)
 
      return <div className="text-right font-medium">{formatted}</div>
    },
  },
  {
    id: "status",
    header: "This Month's Status",
    cell: ({ row }) => {
      const student = row.original;
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      const { status } = getPaymentStatus(student.id, student.monthlyFee, currentMonth, currentYear);

      let badgeVariant: "default" | "secondary" | "destructive" = "secondary";
      if (status === "Paid" || status === "Overpaid") badgeVariant = "default";
      if (status === "Unpaid") badgeVariant = "destructive";

      return <Badge variant={badgeVariant}>{status}</Badge>;
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const student = row.original;
      return <StudentActions student={student} />;
    },
  },
]
