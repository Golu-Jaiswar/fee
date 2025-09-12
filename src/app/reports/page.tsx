import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportsPage() {
    return (
        <AppShell>
            <Card>
                <CardHeader>
                    <CardTitle>Reports</CardTitle>
                    <CardDescription>
                        Detailed reports and analytics. This feature is under construction.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex h-96 items-center justify-center rounded-md border-2 border-dashed">
                        <p className="text-muted-foreground">Coming Soon!</p>
                    </div>
                </CardContent>
            </Card>
        </AppShell>
    );
}
