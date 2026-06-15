export default function AdminBilling() {
  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Billing</h1>
      <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
        <p className="text-lg mb-2">Billing not configured</p>
        <p className="text-sm">Payment integration (Stripe) is planned for a future release.</p>
      </div>
    </div>
  );
}
