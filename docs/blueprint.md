# **App Name**: Shraddha traders

## Core Features:

- Service Discovery: A homepage displaying all available services (PPF, Car Wash, Bike Wash, Spare Parts, Bike Maintenance, Car Maintenance, Engine Work, Puncture Repair, Wheel Alignment) in a card format, each with a 'Book Now' button.
- Service Booking Form: A comprehensive booking form to capture customer details including name, 10-digit mobile number (with validation), vehicle type, vehicle number, selected service, preferred date, and preferred time. Submits data to Firestore.
- Booking Confirmation & Storage: Displays a confirmation message to the customer after successful booking submission and securely stores the booking details in Firebase Firestore.
- Customer Booking Lookup: Allows customers to search and view all their past and upcoming bookings by entering their validated 10-digit mobile number, displaying service, date & time, vehicle number, payment status, and amount (if applicable).
- Admin Authentication: A secure login system for administrators using Firebase Authentication to restrict access to the Admin Dashboard.
- Admin Dashboard Overview: A dashboard for administrators providing an overview of key metrics such as total revenue (sum of completed bookings), total bookings, and most popular services, populated from Firestore data.
- Booking Management: Allows administrators to view all bookings in a table, update booking status (Pending/In Progress/Completed), enter service amounts, select payment methods (Cash/Online), and delete bookings from Firebase Firestore.

## Style Guidelines:

- Primary color: A deep, rich burgundy (#800020) to evoke a sense of luxury and automotive passion, providing strong contrast against the black background.
- Background color: A sleek, deep black (#000000) for a modern, high-contrast, and sophisticated aesthetic.
- Accent color: A deep, dark orange (#CC5500) used sparingly for calls to action and interactive elements, providing a striking and energetic highlight against the dark background.
- 'Inter' (sans-serif), for a modern, objective, and highly readable look suitable for both headlines and detailed information like forms and tables, ensuring clarity and efficiency.
- Embrace a card-based layout for services on the customer homepage, enhancing visual appeal and responsiveness. Utilize structured tables for administrative views, ensuring data is organized and easy to scan.
- Use clean, minimalistic line icons that align with the modern UI aesthetic, to represent services and dashboard functions. Prioritize clarity and intuitive understanding.
- Incorporate subtle transitions for form submissions and booking confirmations to provide visual feedback to the user without distracting from the main interaction flow.