"use client";
import { useEffect, useState } from "react";
import { db, auth, storage } from "@/lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";

export default function Dashboard() {
  const [expenses, setExpenses] = useState<any[]>([]);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, "expenses"), where("userId", "==", auth.currentUser.uid));
    return onSnapshot(q, (snapshot) => {
      setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  const uploadReceipt = async (e: any) => {
    const file = e.target.files[0];
    if (!file || !auth.currentUser) return;
    const path = `receipts/${auth.currentUser.uid}/${Date.now()}_${file.name}`;
    await uploadBytes(ref(storage, path), file);
    alert("Upload successful! Processing...");
  };

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">TaxPilot Dashboard</h1>
      
      <div className="mb-8 p-6 border-2 border-dashed rounded-xl text-center bg-gray-50">
        <input type="file" onChange={uploadReceipt} className="hidden" id="upload" />
        <label htmlFor="upload" className="bg-blue-600 text-white px-6 py-2 rounded-lg cursor-pointer">
          Capture / Upload Receipt
        </label>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4">Vendor</th>
              <th className="p-4">Category</th>
              <th className="p-4">Total</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => (
              <tr key={exp.id} className="border-t">
                <td className="p-4 font-medium">{exp.vendor}</td>
                <td className="p-4 text-gray-600">{exp.category}</td>
                <td className="p-4 font-bold">${exp.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}