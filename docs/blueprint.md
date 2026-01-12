# **App Name**: CampusCare AI

## Core Features:

- AI Chatbot: An AI chatbot using Google Dialogflow to understand student messages about infrastructure or mental health issues, offering support and raising complaints when appropriate.
- Smart Issue Reporting: Allow students to upload photos/videos of issues; use Google Vision AI for object and environment detection; automatically classify issues (Hostel, IT, Maintenance, Cleaning, Others) and assign them to the relevant department.
- Mental Health Support System: Create an anonymous chat system; employ sentiment analysis (NLP) to detect stress levels (Normal, Moderate, High, Crisis) and suggest appropriate resources, including breathing exercises, counselor contacts, and emergency helplines.
- Smart Complaint Registration: Store complaints in Firestore, generate unique IDs, and save student details, complaint text, AI-detected category, image (if uploaded), timestamp, and status (Submitted, In Progress, Resolved).
- Complaint Tracking: Enable students to track complaint status using unique IDs with real-time updates.
- Admin Dashboard: Secure admin dashboard for viewing/filtering complaints, updating statuses, and viewing analytics (most common issues, average resolution time, pending complaints).
- Authentication and Notifications: Firebase Authentication (college email login, special admin access). Push notifications for complaint status changes. e.g. 'Your complaint CC-2026-00124 is now In Progress'

## Style Guidelines:

- Primary color: Light blue (#A7D1AB), evoking a sense of calmness and trust. The association of this color to sky and water also relates it to openness, which is relevant for student support.
- Background color: Light gray (#F0F0F0), providing a clean and neutral backdrop that keeps attention on the content.
- Accent color: Yellow (#EACA4F), an analogous color to the primary that's less saturated but significantly brighter, so it can bring a little joy to UI elements without clashing. Suitable for highlighting interactive elements.
- Headline font: 'Poppins', a geometric sans-serif to create a modern and fashionable look.
- Body font: 'PT Sans', a humanist sans-serif, offering both a contemporary look and a touch of warmth to ensure readability for a full-bodied reading experience.
- Use consistent and clear icons that visually represent the different categories of issues and departments. Consider a minimalist style for a modern look.
- Maintain a clean and organized layout, with clear visual hierarchy and intuitive navigation. Use a grid system to ensure consistency and responsiveness across different devices.
- Use subtle animations to provide feedback to user interactions and guide users through the app. Ensure animations are smooth and non-intrusive.