"use client";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function VendorDashboard() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  // फॉर्म के लिए स्टेट
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Sarees");
  const [price, setPrice] = useState("");
  const [mrp, setMrp] = useState("");
  const [sizes, setSizes] = useState("Free Size");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVendors();
  }, []);

  useEffect(() => {
    if (selectedVendorId) {
      fetchVendorData(selectedVendorId);
    }
  }, [selectedVendorId]);

  async function fetchVendors() {
    const { data } = await supabase.from("vendors").select("*");
    if (data && data.length > 0) {
      setVendors(data);
      setSelectedVendorId(data[0].id);
    }
  }

  async function fetchVendorData(vendorId: string) {
    const { data: prodData } = await supabase
      .from("products")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });
    if (prodData) setProducts(prodData);

    const { data: orderData } = await supabase
      .from("orders")
      .select("*, products(name, price)")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });
    if (orderData) setOrders(orderData);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedVendorId) return alert("पहले ऊपर से दुकान चुनें!");
    if (!name || !price) return alert("कपड़े का नाम और कीमत ज़रूर भरें!");
    if (!photoFile) return alert("कृपया कपड़े की एक असली फोटो चुनें!");

    setLoading(true);

    // 1. पहले फोटो को Supabase Storage (product-image) में अपलोड करें
    const fileExt = photoFile.name.split(".").pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("product-image")
      .upload(fileName, photoFile);

    if (uploadError) {
      setLoading(false);
      return alert("फोटो अपलोड एरर: " + uploadError.message);
    }

    // 2. अपलोड हुई फोटो का पब्लिक लिंक निकालें
    const { data: urlData } = supabase.storage
      .from("product-image")
      .getPublicUrl(fileName);

    const uploadedImageUrl = urlData.publicUrl;

    // 3. अब कपड़ा और फोटो लिंक डेटाबेस में सेव करें
    const { error } = await supabase.from("products").insert([
      {
        vendor_id: selectedVendorId,
        name,
        category,
        price: Number(price),
        mrp: mrp ? Number(mrp) : null,
        sizes,
        image_url: uploadedImageUrl,
      },
    ]);

    setLoading(false);
    if (error) {
      alert("एरर: " + error.message);
    } else {
      alert("बधाई हो! असली फोटो के साथ कपड़ा लाइव हो गया है!");
      setName("");
      setPrice("");
      setMrp("");
      setPhotoFile(null);
      setPreviewUrl("");
      fetchVendorData(selectedVendorId);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* हेडर */}
        <div className="bg-blue-700 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Lerwa Store — विक्रेता पैनल (Vendor App)</h1>
            <p className="text-blue-100 text-sm">सीधे गैलरी से फोटो चुनकर कपड़े लाइव करें और ऑर्डर देखें</p>
          </div>
          <div className="bg-blue-800 px-4 py-2 rounded-xl">
            <label className="text-xs block text-blue-200">दुकान चुनें:</label>
            <select
              value={selectedVendorId}
              onChange={(e) => setSelectedVendorId(e.target.value)}
              className="bg-white text-gray-900 font-semibold px-3 py-1 rounded mt-1 text-sm"
            >
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.shop_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* बायां हिस्सा: नया कपड़ा जोड़ें */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <h2 className="text-lg font-bold text-gray-800 mb-4">+ नया कपड़ा / साड़ी जोड़ें</h2>
            <form onSubmit={handleAddProduct} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-600">कपड़े की असली फोटो चुनें *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full border border-dashed border-blue-400 bg-blue-50 rounded-lg p-2.5 mt-1 text-sm text-gray-800 cursor-pointer"
                  required
                />
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="mt-2 h-32 w-32 object-cover rounded-xl border shadow-sm"
                  />
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600">कपड़े का नाम *</label>
                <input
                  type="text"
                  placeholder="जैसे: कटन सिल्क साड़ी (हरा)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border rounded-lg p-2.5 mt-1 text-gray-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600">कैटेगरी</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border rounded-lg p-2.5 mt-1 text-gray-900"
                  >
                    <option value="Sarees">साड़ी (Sarees)</option>
                    <option value="Mens">मेन्स वियर (Mens)</option>
                    <option value="Kids">किड्स वियर (Kids)</option>
                    <option value="Girls">गर्ल्स वियर (Girls)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">साइज (Sizes)</label>
                  <input
                    type="text"
                    placeholder="S, M, L, XL या Free Size"
                    value={sizes}
                    onChange={(e) => setSizes(e.target.value)}
                    className="w-full border rounded-lg p-2.5 mt-1 text-gray-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600">बिक्री कीमत (₹) *</label>
                  <input
                    type="number"
                    placeholder="899"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full border rounded-lg p-2.5 mt-1 text-gray-900"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">असली MRP (₹)</label>
                  <input
                    type="number"
                    placeholder="1499"
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    className="w-full border rounded-lg p-2.5 mt-1 text-gray-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition"
              >
                {loading ? "फोटो अपलोड और लाइव हो रहा है..." : "फोटो के साथ कपड़ा लाइव करें"}
              </button>
            </form>
          </div>

          {/* दायां हिस्सा: लाइव कपड़े और ऑर्डर */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border">
              <h2 className="text-lg font-bold text-gray-800 mb-3">आपके लाइव कपड़े ({products.length})</h2>
              {products.length === 0 ? (
                <p className="text-sm text-gray-500">अभी तक कोई कपड़ा नहीं जोड़ा गया है।</p>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {products.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 border p-2.5 rounded-xl">
                      <img src={p.image_url} alt={p.name} className="w-14 h-14 object-cover rounded-lg" />
                      <div className="flex-1">
                        <p className="font-bold text-gray-900 text-sm">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.category} • Size: {p.sizes}</p>
                        <p className="text-sm font-bold text-green-700">
                          ₹{p.price} {p.mrp && <span className="line-through text-gray-400 text-xs">₹{p.mrp}</span>}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border">
              <h2 className="text-lg font-bold text-gray-800 mb-3">आए हुए ऑर्डर ({orders.length})</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-gray-500">अभी कोई नया ऑर्डर नहीं आया है।</p>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {orders.map((o) => (
                    <div key={o.id} className="border p-3 rounded-xl bg-amber-50/50 text-sm">
                      <p className="font-bold text-gray-900">
                        {o.products?.name} (Qty: {o.quantity}) — ₹{o.total_amount}
                      </p>
                      <p className="text-gray-700 text-xs mt-1">
                        ग्राहक: <strong>{o.customer_name}</strong> ({o.customer_phone})
                      </p>
                      <p className="text-gray-600 text-xs">पता: {o.customer_address} - {o.pincode}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}