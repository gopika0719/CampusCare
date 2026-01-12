
import { Timestamp } from "firebase/firestore";

export type Complaint = {
  id: string;
  userId: string;
  userEmail: string;
  complaintNo: string;
  description: string;
  category: 'IT' | 'Maintenance' | 'Hostel' | 'Cleaning' | 'Others' | 'Mental Health' | string;
  createdAt: Timestamp;
  status: 'Submitted' | 'In Progress' | 'Resolved';
  imageURL?: string;
};

export type UserProfile = {
  id: string;
  uid: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  createdAt: Timestamp;
};


export type ChartData = {
  name: string;
  value: number;
};
