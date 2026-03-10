import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-gray-50">
      <h1 className="text-5xl font-bold text-blue-600 mb-4">TaxPilot</h1>
      <p className="text-xl text-gray-600 mb-8">Snap a photo. Categorize. Export.</p>
      <Link href="/dashboard" className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition">
        Go to Dashboard
      </Link>
    </div>
  );
}