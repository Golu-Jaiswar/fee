"use client"

import type { ColumnDef } from "@tanstack/react-table"
import type { Student } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { getPaymentStatus, getOverallPaymentStatus } from "@/lib/utils"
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
    id: "totalPaid",
    header: "Total Paid",
    cell: ({ row }) => {
      const { totalPaid } = getOverallPaymentStatus(row.original);
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(totalPaid);
    },
  },
  {
    id: "totalDue",
    header: "Total Due",
    cell: ({ row }) => {
      const { totalDue } = getOverallPaymentStatus(row.original);
       const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(totalDue);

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
      if (status === "Unpaid" || status === "Partial") badgeVariant = "destructive";

      return <Badge variant={badgeVariant}>{status}</Badge>;
    }
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      const student = row.original;
      return <StudentActions student={student} onUpdate={table.options.meta?.updateData} />;
    },
  },
]
