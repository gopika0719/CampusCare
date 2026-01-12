import { Timestamp } from "firebase/firestore";

export type Complaint = {
  id: string;
  studentId: string;
  description: string;
  aiDetectedCategory: 'IT' | 'Maintenance' | 'Hostel' | 'Cleaning' | 'Others' | 'Mental Health';
  timestamp: Timestamp;
  status: 'Submitted' | 'In Progress' | 'Resolved';
  imageUrl?: string;
};

export type ChartData = {
  name: string;
  value: number;
};
