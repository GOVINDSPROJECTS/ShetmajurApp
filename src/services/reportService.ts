import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { generatePDF } from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import { GroupEntry, CottonGroup, Labourer } from '../types';

export class ReportService {
    static async requestStoragePermission() {
        if (Platform.OS !== 'android') return true;

        // On Android 10 (API 29) and above, we don't strictly need WRITE_EXTERNAL_STORAGE
        // for app-specific directories, but react-native-html-to-pdf might use public ones.
        if (Platform.Version >= 33) return true; // Photos/Docs permissions are separate on Android 13+

        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                {
                    title: 'Storage Permission Required',
                    message: 'ShetMajur needs access to your storage to save report files.',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'OK',
                }
            );
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
            console.warn(err);
            return false;
        }
    }

    static async generateGroupCSV(group: CottonGroup, entries: GroupEntry[], labourers: Labourer[]) {
        if (!(await this.requestStoragePermission())) return;

        const header = 'Date,Labourer,Weight (KG),Amount (₹),Status\n';
        const rows = entries.map(e => {
            const labourer = labourers.find(l => l.id === e.labourId);
            return `${e.date},${labourer?.name || 'Unknown'},${e.weight},${e.amount},${e.paid ? 'Paid' : 'Pending'}`;
        }).join('\n');

        const csvContent = header + rows;
        const safeName = group.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        // Use CachesDirectoryPath which is safer for temporary sharing and often whitelisted in FileProvider
        const filePath = `${RNFS.CachesDirectoryPath}/${safeName}_report_${Date.now()}.csv`;

        try {
            await RNFS.writeFile(filePath, csvContent, 'utf8');

            const fileExists = await RNFS.exists(filePath);
            if (!fileExists) {
                Alert.alert('Export Error', 'Failed to save CSV file.');
                return;
            }

            await Share.open({
                title: `Report - ${group.name}`,
                url: `file://${filePath}`,
                type: 'text/csv',
                failOnCancel: false,
            });
        } catch (error: any) {
            console.error('Share CSV Error:', error);
            if (error?.message !== 'User did not share') {
                Alert.alert('Export Error', `Could not share CSV file. ${error?.message}`);
            }
        }
    }

    static async generateLabourerCSV(labourer: Labourer, entries: GroupEntry[], groups: CottonGroup[]) {
        if (!(await this.requestStoragePermission())) return;
        const header = 'Date,Group,Weight (KG),Amount (₹),Status\n';
        const rows = entries.map(e => {
            const group = groups.find(g => g.id === e.groupId);
            return `${e.date},${group?.name || 'Unknown'},${e.weight},${e.amount},${e.paid ? 'Paid' : 'Pending'}`;
        }).join('\n');

        const csvContent = header + rows;
        const safeName = labourer.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const filePath = `${RNFS.CachesDirectoryPath}/${safeName}_report_${Date.now()}.csv`;

        try {
            await RNFS.writeFile(filePath, csvContent, 'utf8');

            const fileExists = await RNFS.exists(filePath);
            if (!fileExists) {
                Alert.alert('Export Error', 'Failed to save CSV file.');
                return;
            }

            await Share.open({
                title: `Report - ${labourer.name}`,
                url: `file://${filePath}`,
                type: 'text/csv',
                failOnCancel: false,
            });
        } catch (error: any) {
            console.error('Share CSV Error:', error);
            if (error?.message !== 'User did not share') {
                Alert.alert('Export Error', `Could not share CSV file. ${error?.message}`);
            }
        }
    }

    static async generateGroupPDF(group: CottonGroup, entries: GroupEntry[], labourers: Labourer[]) {
        if (!(await this.requestStoragePermission())) return;
        const safeName = group.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const html = `
            <html>
                <head>
                    <style>
                        body { font-family: 'Helvetica'; padding: 20px; }
                        h1 { color: #2E7D32; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .summary { margin-top: 30px; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <h1>Group Work Report: ${group.name}</h1>
                    <p>Rate: ₹${group.ratePerKg}/KG</p>
                    <table>
                        <tr>
                            <th>Date</th>
                            <th>Labourer</th>
                            <th>Weight (KG)</th>
                            <th>Amount (₹)</th>
                            <th>Status</th>
                        </tr>
                        ${entries.map(e => {
            const labourer = labourers.find(l => l.id === e.labourId);
            return `
                                <tr>
                                    <td>${e.date}</td>
                                    <td>${labourer?.name || 'Unknown'}</td>
                                    <td>${e.weight}</td>
                                    <td>${e.amount}</td>
                                    <td>${e.paid ? 'Paid' : 'Pending'}</td>
                                </tr>
                            `;
        }).join('')}
                    </table>
                    <div class="summary">
                        <p>Total Cotton: ${group.totalCotton} KG</p>
                    </div>
                </body>
            </html>
        `;

        try {
            const options = {
                html,
                fileName: `${safeName}_report_${Date.now()}`,
                base64: false, // Using file path is much more stable on Android
            };

            const file = await generatePDF(options);

            if (file && file.filePath) {
                const shareUrl = file.filePath.startsWith('file://') ? file.filePath : `file://${file.filePath}`;

                await Share.open({
                    title: `Report - ${group.name}`,
                    url: shareUrl,
                    type: 'application/pdf',
                    failOnCancel: false
                });
            } else {
                Alert.alert('Error', 'PDF file could not be created on storage.');
            }
        } catch (error: any) {
            console.error('PDF Share Error:', error);
            if (error?.message !== 'User did not share') {
                Alert.alert('Report Error', 'Could not open share menu. If you are on Android 13+, this may be a system restriction.');
            }
        }
    }

    static async generateLabourerPDF(labourer: Labourer, entries: GroupEntry[], groups: CottonGroup[]) {
        if (!(await this.requestStoragePermission())) return;
        const safeName = labourer.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const html = `
            <html>
                <head>
                    <style>
                        body { font-family: 'Helvetica'; padding: 20px; }
                        h1 { color: #2E7D32; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .summary { margin-top: 30px; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <h1>Labourer History: ${labourer.name}</h1>
                    <table>
                        <tr>
                            <th>Date</th>
                            <th>Group</th>
                            <th>Weight (KG)</th>
                            <th>Amount (₹)</th>
                            <th>Status</th>
                        </tr>
                        ${entries.map(e => {
            const group = groups.find(g => g.id === e.groupId);
            return `
                                <tr>
                                    <td>${e.date}</td>
                                    <td>${group?.name || 'Unknown'}</td>
                                    <td>${e.weight}</td>
                                    <td>${e.amount}</td>
                                    <td>${e.paid ? 'Paid' : 'Pending'}</td>
                                </tr>
                            `;
        }).join('')}
                    </table>
                    <div class="summary">
                        <p>Total Earnings: ₹${labourer.totalEarnings}</p>
                        <p>Total Paid: ₹${labourer.totalPaid}</p>
                        <p>Pending Amount: ₹${labourer.pendingAmount}</p>
                    </div>
                </body>
            </html>
        `;

        try {
            const options = {
                html,
                fileName: `${safeName}_report_${Date.now()}`,
                base64: false,
            };

            const file = await generatePDF(options);

            if (file && file.filePath) {
                const shareUrl = file.filePath.startsWith('file://') ? file.filePath : `file://${file.filePath}`;

                await Share.open({
                    title: `Report - ${labourer.name}`,
                    url: shareUrl,
                    type: 'application/pdf',
                    failOnCancel: false
                });
            } else {
                Alert.alert('Error', 'Labourer report could not be saved.');
            }
        } catch (error: any) {
            console.error('Labourer PDF Share Error:', error);
            if (error?.message !== 'User did not share') {
                Alert.alert('Report Error', 'An error occurred while sharing the report.');
            }
        }
    }
}
