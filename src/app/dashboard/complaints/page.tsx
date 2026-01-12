
"use client";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Complaint } from "@/lib/types";
import { useUser, useCollection, useMemoFirebase, useFirestore } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { format } from 'date-fns';

export default function ComplaintsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const complaintsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, `complaints`), where("userId", "==", user.uid));
  }, [firestore, user]);

  const { data: userComplaints, isLoading } = useCollection<Complaint>(complaintsQuery);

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
  
  if (!mounted) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Complaints</CardTitle>
        <CardDescription>
          Here's a list of all the issues you've reported.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Complaint No</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {isLoading && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center h-24">
                        Loading your complaints...
                    </TableCell>
                </TableRow>
            )}
            {userComplaints && userComplaints.length > 0 ? (
                userComplaints.map((complaint) => (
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
                    </TableRow>
                ))
            ) : (
                !isLoading && (
                    <TableRow>
                        <TableCell colSpan={4} className="text-center h-24">
                            You haven't reported any issues yet.
                        </TableCell>
                    </TableRow>
                )
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
