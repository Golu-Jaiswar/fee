import { AppShell } from "@/components/layout/app-shell";
import { students } from "@/lib/data";
import { StudentDataTable } from "@/components/students/student-data-table";
import { columns } from "@/components/students/columns";

export default function StudentsPage() {
    // In a real app, you'd fetch this data.
    const data = students;

    return (
        <AppShell>
            <StudentDataTable columns={columns} data={data} />
        </AppShell>
    );
}
