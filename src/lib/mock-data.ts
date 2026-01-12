import type { Complaint, ChartData } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';


export const mockComplaints: Omit<Complaint, 'timestamp'> & { timestamp: Date }[] = [
  {
    id: 'CC-2026-00124',
    studentId: 'user123',
    description: 'The Wi-Fi in Block C has been down for three days straight. We cannot attend online classes.',
    aiDetectedCategory: 'IT',
    timestamp: new Date('2024-07-21T09:00:00Z'),
    status: 'In Progress',
  },
  {
    id: 'CC-2026-00123',
    studentId: 'user456',
    description: 'Leaky faucet in the 2nd-floor washroom of the library. It is wasting a lot of water.',
    aiDetectedCategory: 'Maintenance',
    timestamp: new Date('2024-07-20T14:30:00Z'),
    status: 'Resolved',
  },
  {
    id: 'CC-2026-00122',
    studentId: 'user789',
    description: 'The study room on the 4th floor has a broken light fixture. It is very dark in the evening.',
    aiDetectedCategory: 'Maintenance',
    timestamp: new Date('2024-07-19T11:00:00Z'),
    status: 'Submitted',
  },
  {
    id: 'CC-2026-00121',
    studentId: 'user101',
    description: 'Corridor on the 3rd floor of the science building has not been cleaned this week.',
    aiDetectedCategory: 'Cleaning',
    timestamp: new Date('2024-07-18T16:45:00Z'),
    status: 'Resolved',
  },
  {
    id: 'CC-2026-00120',
    studentId: 'user123',
    description: 'My room key card is not working for the main hostel entrance after 10 PM.',
    aiDetectedCategory: 'Hostel',
    timestamp: new Date('2024-07-17T22:15:00Z'),
    status: 'In Progress',
  },
  {
    id: 'CC-2026-00119',
    studentId: 'user789',
    description: 'Projector in lecture hall 5 is not turning on. We have a presentation tomorrow.',
    aiDetectedCategory: 'IT',
    timestamp: new Date('2024-07-17T10:00:00Z'),
    status: 'Resolved',
  },
];

export const complaintsByCategory: ChartData[] = [
  { name: 'IT', value: 15 },
  { name: 'Maintenance', value: 25 },
  { name: 'Hostel', value: 18 },
  { name: 'Cleaning', value: 12 },
  { name: 'Others', value: 8 },
];

export const resolutionPerformance: ChartData[] = [
    { name: "Jan", value: 2.5 },
    { name: "Feb", value: 2.1 },
    { name: "Mar", value: 2.8 },
    { name: "Apr", value: 3.2 },
    { name: "May", value: 2.9 },
    { name: "Jun", value: 2.4 },
];
