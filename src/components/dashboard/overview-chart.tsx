"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { students, payments } from "@/lib/data"

const getChartData = () => {
    const data: { month: string, collected: number, expected: number }[] = [];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    for(let i = 0; i <= currentMonth; i++) {
        const monthName = months[i];
        const monthIndex = i + 1;

        const collected = payments
            .filter(p => p.month === monthIndex && p.year === currentYear)
            .reduce((sum, p) => sum + p.amount, 0);

        const expected = students.reduce((sum, s) => {
            const regDate = new Date(s.registrationDate);
            if (regDate.getFullYear() < currentYear || (regDate.getFullYear() === currentYear && regDate.getMonth() <= i)) {
                return sum + s.monthlyFee;
            }
            return sum;
        }, 0);

        data.push({ month: monthName, collected, expected });
    }

    return data;
}

const chartData = getChartData();
const chartConfig = {
  collected: {
    label: "Collected",
    color: "hsl(var(--primary))",
  },
  expected: {
    label: "Expected",
    color: "hsl(var(--accent))",
  },
} satisfies ChartConfig

export function OverviewChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Overview</CardTitle>
        <CardDescription>Monthly fee collection for {new Date().getFullYear()}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis
                tickFormatter={(value) => `₹${Number(value) / 1000}k`}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="collected" fill="var(--color-collected)" radius={4} />
            <Bar dataKey="expected" fill="var(--color-expected)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
