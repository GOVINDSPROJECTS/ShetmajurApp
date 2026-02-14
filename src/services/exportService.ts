import Share from 'react-native-share';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import { GroupEntry, Labourer } from '../types'; // Adjusted path
import { format, parseISO } from 'date-fns';

export const exportService = {

    async shareCSV(entries: GroupEntry[], labourers: Labourer[]) {
        try {
            // 1. Create CSV Header
            let csvContent = "Date,Labourer,Type,Weight (Kg),Amount (Rs),Status\n";

            // 2. Add Rows
            entries.forEach(entry => {
                const labourer = labourers.find(l => l.id === entry.labourId);
                const name = labourer ? labourer.name : 'Unknown';
                const date = format(parseISO(entry.date), 'yyyy-MM-dd HH:mm');
                const type = entry.weight > 0 ? 'Production' : 'Payment';
                const status = entry.paid ? 'Paid' : 'Unpaid';

                // Escape commas in names
                const safeName = name.includes(',') ? `"${name}"` : name;

                csvContent += `${date},${safeName},${type},${entry.weight},${entry.amount},${status}\n`;
            });

            // 3. Save to File
            const path = `${RNFS.DocumentDirectoryPath}/ShetMajur_Report.csv`;
            await RNFS.writeFile(path, csvContent, 'utf8');

            // 4. Share
            await Share.open({
                url: `file://${path}`,
                type: 'text/csv',
                title: 'Share Report',
                message: 'Here is the labour report from ShetMajur.',
            });

        } catch (error) {
            console.error("CSV Export Failed", error);
            throw error;
        }
    },

    async sharePDF(entries: GroupEntry[], labourers: Labourer[]) {
        try {
            // 1. Generate HTML
            let html = `
                <html>
                <head>
                    <style>
                        body { font-family: Helvetica, sans-serif; padding: 20px; }
                        h1 { color: #065F46; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th { background-color: #065F46; color: white; padding: 10px; text-align: left; }
                        td { border-bottom: 1px solid #ddd; padding: 10px; }
                        .payment { color: #D97706; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <h1>ShetMajur Report</h1>
                    <p>Generated: ${new Date().toLocaleString()}</p>
                    
                    <table>
                        <tr>
                            <th>Date</th>
                            <th>Labourer</th>
                            <th>Details</th>
                            <th>Amount</th>
                        </tr>
            `;

            entries.forEach(entry => {
                const labourer = labourers.find(l => l.id === entry.labourId);
                const name = labourer ? labourer.name : 'Unknown';
                const date = format(parseISO(entry.date), 'dd MMM yyyy');
                const isPayment = entry.weight === 0;

                html += `
                    <tr>
                        <td>${date}</td>
                        <td>${name}</td>
                        <td>${isPayment ? 'Cash Payment' : `${entry.weight} Kg Cotton`}</td>
                        <td class="${isPayment ? 'payment' : ''}">₹${entry.amount}</td>
                    </tr>
                `;
            });

            html += `
                    </table>
                </body>
                </html>
            `;

            // 2. Convert to PDF
            const options = {
                html,
                fileName: 'ShetMajur_Report',
                directory: 'Documents',
            };

            const file = await RNHTMLtoPDF.convert(options);

            // 3. Share
            await Share.open({
                url: `file://${file.filePath}`,
                type: 'application/pdf',
                title: 'Share Report',
                message: 'Here is the labour report PDF.',
            });

        } catch (error) {
            console.error("PDF Export Failed", error);
            throw error;
        }
    }
};
