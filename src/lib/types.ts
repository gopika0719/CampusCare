
import { Timestamp } from "firebase/firestore";

export type Complaint = {
  id: string;
  studentId: string;
  complaintText: string;
  aiDetectedCategory: 'IT' | 'Maintenance' | 'Hostel' | 'Cleaning' | 'Others' | 'Mental Health' | string;
  timestamp: Timestamp;
  status: 'Submitted' | 'In Progress' | 'Resolved';
  imageUri?: string;
};

export type ChartData = {
  name: string;
  value: number;
};
