import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import QRCode from 'qrcode';

export const generateTicketPDF = async (booking) => {
    const doc = new jsPDF();

    // Header
    doc.setFillColor(15, 23, 42); // dark slate
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(14, 165, 233); // primary-500
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('RideSmart', 20, 25);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text('Smart Intercity Bus Ticket', 20, 32);

    // Booking Ref
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.text(`Booking Reference: ${booking.booking_ref}`, 20, 55);
    doc.text(`Passenger: ${booking.passenger_name}`, 20, 62);

    // QR Code
    const qrData = JSON.stringify({
        ref: booking.booking_ref,
        seats: booking.seats,
        schedule: booking.id
    });
    const qrCodeDataUrl = await QRCode.toDataURL(qrData);
    doc.addImage(qrCodeDataUrl, 'PNG', 150, 45, 40, 40);

    // Journey Details
    doc.autoTable({
        startY: 90,
        head: [['From', 'To', 'Departure Time', 'Bus Number']],
        body: [[
            booking.from_name,
            booking.to_name,
            new Date(booking.departure_datetime).toLocaleString(),
            booking.bus_number
        ]],
        theme: 'grid',
        headStyles: { fillStyle: [14, 165, 233] }
    });

    // Seats and Pricing
    doc.autoTable({
        startY: doc.lastAutoTable.finalY + 10,
        head: [['Selected Seats', 'Status', 'Total Amount']],
        body: [[
            booking.seats.join(', '),
            booking.status,
            `LKR ${booking.total_amount}`
        ]],
        theme: 'striped'
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text('Please arrive 15 minutes before departure.', 20, 280);
    doc.text('This is a computer-generated ticket.', 20, 285);

    doc.save(`Ticket_${booking.booking_ref}.pdf`);
};
