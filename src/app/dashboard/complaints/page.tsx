
"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useUser, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";

export default function ComplaintsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const complaintsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    // Query where the 'userId' field matches the current user's UID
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
              <TableHead>ID</TableHead>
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
                    <TableCell colSpan={5} className="text-center h-24">
                        Loading your complaints...
                    </TableCell>
                </TableRow>
            )}
            {userComplaints && userComplaints.length > 0 ? (
                userComplaints.map((complaint) => (
                    <TableRow key={complaint.id}>
                        <TableCell className="font-medium">{complaint.id}</TableCell>
                        <TableCell>{complaint.category}</TableCell>
                        <TableCell>
                        <Badge variant={getStatusVariant(complaint.status)}>
                            {complaint.status}
                        </Badge>
                        </TableCell>
                        <TableCell>
                        {complaint.createdAt ? new Date(complaint.createdAt.seconds * 1000).toLocaleDateString("en-GB") : 'N/A'}
                        </TableCell>
                        <TableCell className="text-right">
                            <Button variant="ghost" size="icon" asChild>
                                <Link href="#"><ArrowRight className="h-4 w-4" /></Link>
                            </Button>
                        </TableCell>
                    </TableRow>
                ))
            ) : (
                !isLoading && (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">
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
