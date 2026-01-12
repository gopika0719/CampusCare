
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { complaintsByCategory, resolutionPerformance } from "@/lib/mock-data";
import { ListFilter } from "lucide-react";
import type { Complaint } from "@/lib/types";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import type { ChartConfig } from "@/components/ui/chart";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, doc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { format } from 'date-fns';

const chartConfig: ChartConfig = {
  value: {
    label: "Count",
  },
  Maintenance: { label: "Maintenance", color: "hsl(var(--chart-1))" },
  IT: { label: "IT", color: "hsl(var(--chart-2))" },
  Hostel: { label: "Hostel", color: "hsl(var(--chart-3))" },
  Cleaning: { label: "Cleaning", color: "hsl(var(--chart-4))" },
  Others: { label: "Others", color: "hsl(var(--chart-5))" },
};

const resolutionChartConfig: ChartConfig = {
  days: {
    label: "Days",
    color: "hsl(var(--chart-1))",
  },
}

export default function AdminPage() {
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'complaints'));
  }, [firestore]);

  const { data: complaints, isLoading } = useCollection<Complaint>(complaintsQuery);

  const getStatusVariant = (status: Complaint["status"]) => {
    switch (status) {
      case "Submitted":
        return "outline";
      case "In Progress":
        return "secondary";
      case "Resolved":
        return "default";
      default:
        return "outline";
    }
  };

  const handleUpdateStatus = async (complaint: Complaint) => {
    if (!firestore || !complaint.id) return;

    const statusOrder: Complaint['status'][] = ['Submitted', 'In Progress', 'Resolved'];
    const currentStatusIndex = statusOrder.indexOf(complaint.status);
    let nextStatus = complaint.status;
    if(currentStatusIndex !== -1 && currentStatusIndex < statusOrder.length - 1) {
       nextStatus = statusOrder[currentStatusIndex + 1];
    } else if (currentStatusIndex === statusOrder.length - 1) {
      nextStatus = statusOrder[0]; // Loop back to submitted
    }
    
    const complaintRef = doc(firestore, 'complaints', complaint.id);
    await updateDoc(complaintRef, { status: nextStatus });
  };
  
  if (!mounted) {
    return null;
  }

  return (
    <Tabs defaultValue="complaints">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="complaints">All Complaints</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
      </TabsList>
      <TabsContent value="complaints">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>All Complaints</CardTitle>
              <CardDescription>
                View and manage all student-reported issues.
              </CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1">
                  <ListFilter className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Filter
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked>
                  Submitted
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked>
                  In Progress
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Resolved</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Complaint No</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">Loading complaints...</TableCell>
                    </TableRow>
                )}
                {complaints && complaints.map((complaint) => (
                  <TableRow key={complaint.id}>
                    <TableCell className="font-medium">{complaint.complaintNo}</TableCell>
                    <TableCell>{complaint.category}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(complaint.status)}>
                        {complaint.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {complaint.createdAt ? format(new Date(complaint.createdAt.seconds * 1000), 'dd MMM yyyy') : 'N/A'}
                    </TableCell>
                    <TableCell>
                       <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(complaint)}>Update</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!isLoading && complaints?.length === 0 && (
                     <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">No complaints found.</TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="analytics">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <div className="grid gap-4 col-span-1 lg:col-span-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Complaints by Category</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <BarChart accessibilityLayer data={complaintsByCategory}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                            />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="value" fill="var(--color-value)" radius={4} />
                        </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Average Resolution Time</CardTitle>
                        <CardDescription>Average number of days to resolve a complaint.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={resolutionChartConfig} className="min-h-[200px] w-full">
                        <LineChart data={resolutionPerformance}>
                            <CartesianGrid vertical={false} />
                            <XAxis dataKey="name" />
                            <YAxis/>
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} name="days" />
                        </LineChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 col-span-1 lg:col-span-3">
                 <Card>
                    <CardHeader>
                        <CardTitle>Pending Complaints</CardTitle>
                        <CardDescription>Total number of unresolved issues.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{complaints?.filter(c => c.status !== 'Resolved').length || 0}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Mental Health Usage</CardTitle>
                        <CardDescription>Anonymous usage trends for support system.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <p className="text-4xl font-bold">34 sessions</p>
                         <p className="text-sm text-muted-foreground">in the last 7 days</p>
                    </CardContent>
                </Card>
            </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
