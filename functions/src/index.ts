import * as functions from "firebase-functions/v2";
import * as admin from "firebase-admin";
import vision from "@google-cloud/vision";

admin.initializeApp();
const client = new vision.ImageAnnotatorClient();

export const processReceipt = functions.storage.onObjectFinalized({
  cpu: 1, 
  memory: "1GiB"
}, async (event) => {
  const filePath = event.data.name; 
  if (!filePath.startsWith("receipts/")) return;

  const bucket = admin.storage().bucket(event.data.bucket);
  const [result] = await client.textDetection(`gs://${event.data.bucket}/${filePath}`);
  const text = result.fullTextAnnotation?.text || "";

  // Regex logic for Step 6: Simple Categorization
  const totalMatch = text.match(/(Total|Amount|Due)[:\s]*\$?([\d,.]+)/i);
  const userId = filePath.split('/')[1];

  await admin.firestore().collection("expenses").add({
    userId,
    vendor: text.split('\n')[0], // Usually the first line is the store name
    total: totalMatch ? parseFloat(totalMatch[2].replace(',', '')) : 0,
    date: new Date().toISOString(),
    category: text.toLowerCase().includes("home depot") ? "Materials" : "General",
    imageUrl: `https://storage.googleapis.com/${event.data.bucket}/${filePath}`,
    status: "pending",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
});