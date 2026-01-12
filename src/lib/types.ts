
import { Timestamp } from "firebase/firestore";

export type Complaint = {
  id: string;
  userId: string;
  userEmail: string;
  description: string;
  category: 'IT' | 'Maintenance' | 'Hostel' | 'Cleaning' | 'Others' | 'Mental Health' | string;
  createdAt: Timestamp;
  status: 'Submitted' | 'In Progress' | 'Resolved';
  imageURL?: string;
};

export type ChartData = {
  name: string;
  value: number;
};
