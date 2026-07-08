import { getAccessToken } from './firebase';

const DRIVE_FOLDER_ID = '1z86JdOPPK8oITDhVnnxpuDT92NNKRpAW';
const SHEET_ID = '17TQmn2BmnCdfsiU6KFF99GciwpZ9ho91HY5eAnf0v_c';

export async function uploadPhotoToDrive(file: File): Promise<string> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  // Step 1: Create file metadata
  const metadata = {
    name: file.name,
    parents: [DRIVE_FOLDER_ID],
  };

  const metaRes = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });

  if (!metaRes.ok) {
    const errorText = await metaRes.text();
    console.error('Drive metadata error:', errorText);
    throw new Error('Drive metadata error: ' + errorText);
  }

  const metaData = await metaRes.json();
  const fileId = metaData.id;

  // Step 2: Upload file content
  const uploadRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': file.type,
    },
    body: file,
  });

  if (!uploadRes.ok) {
    const errorText = await uploadRes.text();
    console.error('Drive upload error:', errorText);
    throw new Error('Drive upload error: ' + errorText);
  }

  return metaData.webViewLink || `https://drive.google.com/file/d/${fileId}/view`;
}

export async function appendReportToSheet(report: {
  transformerNumber: string;
  dateTime: string;
  result: string;
  location: string;
  photoUrl: string;
}): Promise<void> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const values = [
    [
      report.transformerNumber,
      report.dateTime,
      report.result,
      report.location,
      report.photoUrl,
    ],
  ];

  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/A1:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error('Sheet append error:', errorText);
    throw new Error('Sheet error: ' + errorText);
  }
}
