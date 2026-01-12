export type Complaint = {
  id: string;
  studentId: string;
  description: string;
  category: 'IT' | 'Maintenance' | 'Hostel' | 'Cleaning' | 'Others';
  timestamp: Date;
  status: 'Submitted' | 'In Progress' | 'Resolved';
  imageUrl?: string;
};

export type ChartData = {
  name: string;
  value: number;
};
