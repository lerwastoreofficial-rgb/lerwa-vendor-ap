"use client";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

type Lang = "hi" | "en";

const T = {
  hi: {
    brandSub: "Seller & Vendor Portal",
    chooseLangTitle: "अपनी भाषा चुनें",
    chooseLangSub: "आगे बढ़ने के लिए अपनी पसंदीदा भाषा पर क्लिक करें",
    loginTitle: "वेंडर लॉगिन",
    loginSub: "केवल Lerwa Store द्वारा रजिस्टर्ड दुकानदार लॉगिन करें",
    phoneLabel: "मोबाइल नंबर",
    phonePh: "रजिस्टर्ड 10 अंकों का मोबाइल नंबर",
    passLabel: "पासवर्ड",
    passPh: "अपना पासवर्ड डालें",
    loginBtn: "लॉगिन करें",
    loggingIn: "जाँच हो रही है...",
    invalidCred: "मोबाइल नंबर या पासवर्ड गलत है! कृपया सही जानकारी डालें या एडमिन से संपर्क करें।",
    changeLang: "भाषा बदलें",
    logout: "लॉगआउट",
    tabProducts: "मेरे कपड़े (Products)",
    tabOrders: "ऑर्डर (Orders)",
    addProductBtn: "+ नया कपड़ा जोड़ें (Add Product)",
    closeFormBtn: "फॉर्म बंद करें",
    formHeader: "नया कपड़ा लिस्ट करें (4 से 5 फ़ोटो अपलोड करें)",
    uploadLabel: "कपड़े की फ़ोटो चुनें (अधिकतम 5 फ़ोटो) *",
    uploadHint: "एक साथ 4–5 फ़ोटो चुन सकते हैं। पहली फ़ोटो मुख्य तस्वीर बनेगी।",
    nameLabel: "कपड़े का नाम *",
    namePh: "जैसे: बनारसी सिल्क साड़ी, कॉटन कुर्ती...",
    catLabel: "कैटेगरी *",
    colorLabel: "कलर (रंग लिखें) *",
    colorPh: "जैसे: Maroon, Red, Navy Blue, Black...",
    sizeLabel: "साइज (मैनुअल लिखें) *",
    sizePh: "जैसे: S, M, L, XL या Free Size",
    mrpLabel: "MRP (असली दाम ₹) *",
    mrpPh: "जैसे: 1299",
    priceLabel: "Selling Price (बेचने का दाम ₹) *",
    pricePh: "जैसे: 799",
    discountLive: "कस्टमर ऐप में दिखेगा:",
    offText: "% OFF",
    publishBtn: "Publish Product (लिस्ट करें)",
    publishing: "फ़ोटो अपलोड और सेव हो रही है...",
    addedListTitle: "पहले से लिस्ट किए गए कपड़े",
    noProducts: "अभी आपकी दुकान का कोई कपड़ा लिस्ट नहीं है। ऊपर '+ नया कपड़ा जोड़ें' पर क्लिक करके पहला कपड़ा डालें।",
    inStock: "In Stock",
    outOfStock: "Out of Stock",
    editPrice: "दाम बदलें",
    savePrice: "सेव करें",
    cancel: "रद्द करें",
    deleteBtn: "डिलीट",
    confirmDelete: "क्या आप पक्का इस कपड़े को हटाना चाहते हैं?",
    ordersTitle: "ग्राहकों के लाइव ऑर्डर",
    noOrders: "अभी आपकी दुकान के लिए कोई ऑर्डर नहीं आया है।",
    markPacked: "Mark Packed (पैक हो गया)",
    markDispatched: "Mark Dispatched (भेज दिया)",
    deliveredDone: "Delivered (डिलीवर हो गया)",
    cancelledText: "Cancelled (रद्द)",
    alertMax5: "आप एक बार में अधिकतम 5 फ़ोटो ही अपलोड कर सकते हैं।",
    alertNeedPhoto: "कृपया कपड़े की कम से कम 1 फ़ोटो ज़रूर चुनें।",
    alertSuccess: "बधाई हो! आपका कपड़ा Lerwa Store पर लाइव हो गया है।",
  },
  en: {
    brandSub: "Seller & Vendor Portal",
    chooseLangTitle: "Select Your Language",
    chooseLangSub: "Choose your preferred language to continue",
    loginTitle: "Vendor Sign In",
    loginSub: "Only vendors registered by Lerwa Store Admin can sign in",
    phoneLabel: "Mobile Number",
    phonePh: "Enter registered 10-digit mobile number",
    passLabel: "Password",
    passPh: "Enter your password",
    loginBtn: "Sign In",
    loggingIn: "Verifying...",
    invalidCred: "Invalid mobile number or password! Please check or contact Admin.",
    changeLang: "Language",
    logout: "Logout",
    tabProducts: "Added Products",
    tabOrders: "Orders",
    addProductBtn: "+ Add Product",
    closeFormBtn: "Close Form",
    formHeader: "List New Product (Upload 4 to 5 Images)",
    uploadLabel: "Select Product Photos (Max 5 Images) *",
    uploadHint: "Select 4–5 photos at once. The first photo will be the main cover image.",
    nameLabel: "Product Name *",
    namePh: "e.g., Banarasi Silk Saree, Cotton Kurti...",
    catLabel: "Category *",
    colorLabel: "Color (Type Manually) *",
    colorPh: "e.g., Maroon, Red, Navy Blue, Black...",
    sizeLabel: "Sizes (Type Manually) *",
    sizePh: "e.g., S, M, L, XL or Free Size",
    mrpLabel: "MRP (₹) *",
    mrpPh: "e.g., 1299",
    priceLabel: "Selling Price (₹) *",
    pricePh: "e.g., 799",
    discountLive: "Customer App Badge:",
    offText: "% OFF",
    publishBtn: "Publish Product",
    publishing: "Uploading photos & publishing...",
    addedListTitle: "Added Products (Your Catalog)",
    noProducts: "No products listed yet. Click '+ Add Product' above to publish your first item.",
    inStock: "In Stock",
    outOfStock: "Out of Stock",
    editPrice: "Edit Price",
    savePrice: "Save",
    cancel: "Cancel",
    deleteBtn: "Delete",
    confirmDelete: "Are you sure you want to delete this product permanently?",
    ordersTitle: "Customer Live Orders",
    noOrders: "No customer orders received yet.",
    markPacked: "Mark Packed",
    markDispatched: "Mark Dispatched",
    deliveredDone: "Delivered",
    cancelledText: "Cancelled",
    alertMax5: "You can upload a maximum of 5 images per product.",
    alertNeedPhoto: "Please select at least 1 product image.",
    alertSuccess: "Success! Your product is now live on Lerwa Store.",
  },
};

function BrandLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const [imgError, setImgError] = useState(false);
  const dims =
    size === "lg"
      ? "w-24 h-24 text-2xl"
      : size === "md"
      ? "w-20 h-20 text-xl"
      : "w-10 h-10 text-sm";

  if (imgError) {
    return (
      <div
        className={`${dims} rounded-full bg-gradient-to-br from-[#D4AF37] to-amber-500 text-[#0B192C] font-black flex items-center justify-center border-2 border-white shadow-md mx-auto`}
      >
        LS
      </div>
    );
  }

  return (
    <img
      src="/logo.jpg"
      alt="Lerwa Store Logo"
      onError={() => setImgError(true)}
      className={`${dims} rounded-full object-cover border-2 border-[#D4AF37] bg-white shadow-md mx-auto`}
    />
  );
}

export default function VendorDashboard() {
  const [lang, setLang] = useState<Lang | null>(null);
  const [vendor, setVendor] = useState<any>(null);
  const [initializing, setInitializing] = useState(true);

  // Login states
  const [phoneInput, setPhoneInput] = useState("");
  const [passInput, setPassInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard states
  const [activeTab, setActiveTab] = useState<"products" | "orders">("products");
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Add Product form states
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Saree");
  const [color, setColor] = useState("");
  const [sizes, setSizes] = useState("");
  const [mrp, setMrp] = useState("");
  const [price, setPrice] = useState("");
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  // Inline Edit Price states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMrp, setEditMrp] = useState("");
  const [editPrice, setEditPrice] = useState("");

  useEffect(() => {
    const savedLang = localStorage.getItem("lerwa_vendor_lang") as Lang | null;
    if (savedLang === "hi" || savedLang === "en") {
      setLang(savedLang);
    }

    const savedVendor = localStorage.getItem("lerwa_vendor_session");
    if (savedVendor) {
      try {
        const parsed = JSON.parse(savedVendor);
        if (parsed?.id) {
          setVendor(parsed);
          fetchVendorData(parsed.id);
        }
      } catch {
        localStorage.removeItem("lerwa_vendor_session");
      }
    }
    setInitializing(false);
  }, []);

  function selectLanguage(chosen: Lang) {
    setLang(chosen);
    localStorage.setItem("lerwa_vendor_lang", chosen);
  }

  async function handleVendorLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);

    const cleanPhone = phoneInput.trim();
    const cleanPass = passInput.trim();

    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("phone", cleanPhone)
      .eq("password", cleanPass)
      .maybeSingle();

    if (error || !data) {
      setLoginError(T[lang || "hi"].invalidCred);
      setLoggingIn(false);
      return;
    }

    setVendor(data);
    localStorage.setItem("lerwa_vendor_session", JSON.stringify(data));
    await fetchVendorData(data.id);
    setLoggingIn(false);
  }

  function handleLogout() {
    localStorage.removeItem("lerwa_vendor_session");
    setVendor(null);
    setProducts([]);
    setOrders([]);
    setPhoneInput("");
    setPassInput("");
  }

  async function fetchVendorData(vendorId: string) {
    const [pRes, oRes] = await Promise.all([
      supabase
        .from("products")
        .select("*")
        .eq("vendor_id", vendorId)
        .order("created_at", { ascending: false }),
      supabase
        .from("orders")
        .select("*, products(name, price, image_url)")
        .eq("vendor_id", vendorId)
        .order("created_at", { ascending: false }),
    ]);

    if (pRes.data) setProducts(pRes.data);
    if (oRes.data) setOrders(oRes.data);
  }

  function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const combined = [...photoFiles, ...selected];
    if (combined.length > 5) {
      alert(T[lang || "hi"].alertMax5);
    }
    const finalFiles = combined.slice(0, 5);
    setPhotoFiles(finalFiles);
    setPreviewUrls(finalFiles.map((f) => URL.createObjectURL(f)));
  }

  function removeSelectedPhoto(idx: number) {
    const updatedFiles = photoFiles.filter((_, i) => i !== idx);
    setPhotoFiles(updatedFiles);
    setPreviewUrls(updatedFiles.map((f) => URL.createObjectURL(f)));
  }

  function calculateDiscountPercent(mrpVal: string | number, priceVal: string | number) {
    const m = Number(mrpVal);
    const p = Number(priceVal);
    if (!m || !p || m <= p) return 0;
    return Math.round(((m - p) / m) * 100);
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    const text = T[lang || "hi"];
    if (!vendor?.id) return;
    if (photoFiles.length === 0) {
      alert(text.alertNeedPhoto);
      return;
    }

    setLoading(true);
    const uploadedUrls: string[] = [];

    for (let i = 0; i < photoFiles.length; i++) {
      const file = photoFiles[i];
      const fileExt = file.name.split(".").pop() || "jpg";
      const fileName = `${vendor.id}_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, file);

      if (uploadError) {
        setLoading(false);
        alert("Photo upload error: " + uploadError.message);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);

      if (urlData?.publicUrl) {
        uploadedUrls.push(urlData.publicUrl);
      }
    }

    const { error: insertError } = await supabase.from("products").insert([
      {
        vendor_id: vendor.id,
        name: name.trim(),
        category,
        color: color.trim(),
        sizes: sizes.trim() || "Free Size",
        mrp: Number(mrp),
        price: Number(price),
        image_url: uploadedUrls[0],
        images: uploadedUrls,
        in_stock: true,
      },
    ]);

    setLoading(false);
    if (insertError) {
      alert("Error: " + insertError.message);
    } else {
      alert(text.alertSuccess);
      setName("");
      setColor("");
      setSizes("");
      setMrp("");
      setPrice("");
      setPhotoFiles([]);
      setPreviewUrls([]);
      setShowAddForm(false);
      fetchVendorData(vendor.id);
    }
  }

  async function toggleStock(productId: string, currentStock: boolean) {
    const { error } = await supabase
      .from("products")
      .update({ in_stock: !currentStock })
      .eq("id", productId);
    if (!error && vendor?.id) fetchVendorData(vendor.id);
  }

  async function saveUpdatedPrice(productId: string) {
    if (!editPrice || !editMrp) return;
    const { error } = await supabase
      .from("products")
      .update({
        mrp: Number(editMrp),
        price: Number(editPrice),
      })
      .eq("id", productId);

    if (!error && vendor?.id) {
      setEditingId(null);
      fetchVendorData(vendor.id);
    } else if (error) {
      alert("Price update error: " + error.message);
    }
  }

  async function deleteProduct(productId: string) {
    if (!confirm(T[lang || "hi"].confirmDelete)) return;
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (!error && vendor?.id) {
      fetchVendorData(vendor.id);
    } else if (error) {
      alert("Delete error: " + error.message);
    }
  }

  async function updateOrderStatus(orderId: string, newStatus: string) {
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);
    if (!error && vendor?.id) {
      fetchVendorData(vendor.id);
    } else if (error) {
      alert("Order status error: " + error.message);
    }
  }

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#0B192C] flex items-center justify-center text-[#D4AF37] font-bold">
        LERWA STORE...
      </div>
    );
  }

  // SCREEN 1: LANGUAGE SELECTION
  if (!lang) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#071120] via-[#0B192C] to-[#13294B] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-[#D4AF37] overflow-hidden text-center">
          <div className="bg-[#0B192C] p-6 border-b border-[#D4AF37]/40">
            <BrandLogo size="lg" />
            <h1 className="text-2xl font-extrabold text-white tracking-wide mt-3">
              LERWA <span className="text-[#D4AF37]">STORE</span>
            </h1>
            <p className="text-xs text-[#D4AF37] uppercase tracking-widest mt-1">
              Seller & Vendor Portal
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#0B192C]">
                अपनी भाषा चुनें / Select Language
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                आगे बढ़ने के लिए अपनी भाषा पर क्लिक करें
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <button
                onClick={() => selectLanguage("hi")}
                className="p-4 rounded-xl border-2 border-[#0B192C] bg-[#0B192C] text-[#D4AF37] hover:bg-[#13294B] transition shadow-md cursor-pointer"
              >
                <div className="text-xl font-extrabold">हिंदी</div>
                <div className="text-xs text-slate-200 mt-1">Hindi mein chalayein</div>
              </button>

              <button
                onClick={() => selectLanguage("en")}
                className="p-4 rounded-xl border-2 border-[#D4AF37] bg-white text-[#0B192C] hover:bg-amber-50 transition shadow-md cursor-pointer"
              >
                <div className="text-xl font-extrabold">English</div>
                <div className="text-xs text-slate-500 mt-1">Continue in English</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const text = T[lang];

  // SCREEN 2: VENDOR SIGN IN
  if (!vendor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#071120] via-[#0B192C] to-[#13294B] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-[#D4AF37] overflow-hidden">
          <div className="bg-[#0B192C] p-6 text-center border-b border-[#D4AF37]/40 relative">
            <button
              onClick={() => setLang(null)}
              className="absolute top-3 right-3 px-2.5 py-1 rounded bg-white/10 text-[#D4AF37] text-xs font-semibold hover:bg-white/20 cursor-pointer"
            >
              {lang === "hi" ? "English" : "हिंदी"}
            </button>

            <BrandLogo size="md" />
            <h1 className="text-2xl font-extrabold text-white tracking-wide mt-3">
              LERWA <span className="text-[#D4AF37]">STORE</span>
            </h1>
            <p className="text-xs text-[#D4AF37] font-semibold mt-1">{text.loginTitle}</p>
            <p className="text-[11px] text-slate-300 mt-0.5">{text.loginSub}</p>
          </div>

          <form onSubmit={handleVendorLogin} className="p-6 space-y-4">
            {loginError && (
              <div className="bg-red-50 border border-red-300 text-red-700 text-xs p-3 rounded-lg font-semibold">
                {loginError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#0B192C] uppercase mb-1">
                {text.phoneLabel}
              </label>
              <input
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder={text.phonePh}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#0B192C] focus:ring-2 focus:ring-[#D4AF37]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B192C] uppercase mb-1">
                {text.passLabel}
              </label>
              <input
                type="password"
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder={text.passPh}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#0B192C] focus:ring-2 focus:ring-[#D4AF37]/40"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-lg bg-[#0B192C] hover:bg-[#13294B] text-[#D4AF37] font-bold tracking-wide border border-[#D4AF37] transition cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? text.loggingIn : text.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // SCREEN 3: VENDOR DASHBOARD
  const liveDiscount = calculateDiscountPercent(mrp, price);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-10">
      {/* Top Navbar */}
      <header className="bg-[#0B192C] text-white border-b-2 border-[#D4AF37] sticky top-0 z-20 shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-wide leading-tight">
                LERWA <span className="text-[#D4AF37]">STORE</span>
              </h1>
              <p className="text-xs text-[#D4AF37] font-semibold">
                {vendor.shop_name} • {vendor.owner_name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => selectLanguage(lang === "hi" ? "en" : "hi")}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#D4AF37] text-xs font-bold border border-[#D4AF37]/40 cursor-pointer"
            >
              {lang === "hi" ? "English" : "हिंदी"}
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
            >
              {text.logout}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-5 space-y-5">
        {/* Top Action Bar: Tabs + Add Product Button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("products")}
              className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition ${
                activeTab === "products"
                  ? "bg-[#0B192C] text-[#D4AF37] border border-[#D4AF37]"
                  : "bg-white text-slate-700 border border-slate-300"
              }`}
            >
              {text.tabProducts} ({products.length})
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition ${
                activeTab === "orders"
                  ? "bg-[#0B192C] text-[#D4AF37] border border-[#D4AF37]"
                  : "bg-white text-slate-700 border border-slate-300"
              }`}
            >
              {text.tabOrders} ({orders.length})
            </button>
          </div>

          <button
            onClick={() => {
              setActiveTab("products");
              setShowAddForm(!showAddForm);
            }}
            className="px-4 py-2.5 rounded-lg bg-[#0B192C] hover:bg-[#13294B] text-[#D4AF37] border border-[#D4AF37] text-sm font-extrabold shadow cursor-pointer"
          >
            {showAddForm ? text.closeFormBtn : text.addProductBtn}
          </button>
        </div>

        {/* ADD PRODUCT FORM */}
        {showAddForm && (
          <div className="bg-white rounded-2xl shadow-lg border-2 border-[#D4AF37] overflow-hidden">
            <div className="bg-[#0B192C] px-4 py-3 text-[#D4AF37] font-bold text-sm">
              {text.formHeader}
            </div>

            <form onSubmit={handleAddProduct} className="p-4 sm:p-6 space-y-4">
              {/* 4-5 Images Upload Box */}
              <div className="p-4 rounded-xl border-2 border-dashed border-[#0B192C]/40 bg-slate-50">
                <label className="block text-xs font-extrabold text-[#0B192C] uppercase mb-1">
                  {text.uploadLabel}
                </label>
                <p className="text-xs text-slate-500 mb-3">{text.uploadHint}</p>

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFilesChange}
                  className="block w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#0B192C] file:text-[#D4AF37] hover:file:bg-[#13294B] cursor-pointer"
                />

                {previewUrls.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
                    {previewUrls.map((url, idx) => (
                      <div key={idx} className="relative rounded-lg overflow-hidden border border-slate-300 bg-white">
                        <img src={url} alt="preview" className="w-full h-24 object-cover" />
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 bg-[#0B192C] text-[#D4AF37] text-[10px] font-bold px-1.5 py-0.5 rounded">
                            Main
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeSelectedPhoto(idx)}
                          className="absolute top-1 right-1 bg-red-600 text-white w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {text.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={text.namePh}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0B192C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {text.catLabel}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
                  >
                    <option value="Saree">Saree (साड़ी)</option>
                    <option value="Suit & Kurti">Suit & Kurti (सूट / कुर्ती)</option>
                    <option value="Lehenga">Lehenga (लहंगा)</option>
                    <option value="Men Shirt & T-Shirt">Men Shirt & T-Shirt (शर्ट / टी-शर्ट)</option>
                    <option value="Men Jeans & Trouser">Men Jeans & Trouser (जींस / पैंट)</option>
                    <option value="Kids Wear">Kids Wear (बच्चों के कपड़े)</option>
                    <option value="Home & Bedsheet">Home & Bedsheet (चादर / पर्दे)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {text.colorLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder={text.colorPh}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0B192C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {text.sizeLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={sizes}
                    onChange={(e) => setSizes(e.target.value)}
                    placeholder={text.sizePh}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0B192C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {text.mrpLabel}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    placeholder={text.mrpPh}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0B192C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {text.priceLabel}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder={text.pricePh}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>

              {/* Automatic % OFF Preview Banner */}
              {liveDiscount > 0 && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">{text.discountLive}</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold">
                    {liveDiscount}
                    {text.offText}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#0B192C] hover:bg-[#13294B] text-[#D4AF37] border border-[#D4AF37] font-extrabold text-sm tracking-wide shadow-md cursor-pointer disabled:opacity-60"
              >
                {loading ? text.publishing : text.publishBtn}
              </button>
            </form>
          </div>
        )}

        {/* ADDED PRODUCTS LIST */}
        {activeTab === "products" && (
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-[#0B192C]">{text.addedListTitle}</h2>

            {products.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center text-slate-500 text-sm border border-slate-200">
                {text.noProducts}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((p) => {
                  const disc = calculateDiscountPercent(p.mrp, p.price);
                  const photoCount = Array.isArray(p.images) ? p.images.length : p.image_url ? 1 : 0;

                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex gap-4"
                    >
                      <div className="relative w-24 h-28 flex-shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                        <img
                          src={p.image_url || "/logo.jpg"}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                        {photoCount > 1 && (
                          <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[10px] px-1.5 py-0.5 rounded font-semibold">
                            +{photoCount - 1}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-slate-900 text-sm truncate">{p.name}</h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold flex-shrink-0 ${
                              p.in_stock
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {p.in_stock ? text.inStock : text.outOfStock}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500">
                          {p.category} • Color: <span className="font-semibold text-slate-700">{p.color || "—"}</span> • Size:{" "}
                          <span className="font-semibold text-slate-700">{p.sizes || "Free"}</span>
                        </p>

                        {/* Price or Inline Edit Price */}
                        {editingId === p.id ? (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="number"
                              value={editMrp}
                              onChange={(e) => setEditMrp(e.target.value)}
                              placeholder="MRP"
                              className="w-20 px-2 py-1 text-xs border border-slate-300 rounded"
                            />
                            <input
                              type="number"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              placeholder="Price"
                              className="w-20 px-2 py-1 text-xs border border-slate-300 rounded"
                            />
                            <button
                              onClick={() => saveUpdatedPrice(p.id)}
                              className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                            >
                              {text.savePrice}
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-2 py-1 rounded bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                            >
                              {text.cancel}
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-base font-extrabold text-emerald-700">₹{p.price}</span>
                            {p.mrp && (
                              <span className="text-xs line-through text-slate-400">₹{p.mrp}</span>
                            )}
                            {disc > 0 && (
                              <span className="text-[11px] font-extrabold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                                {disc}% OFF
                              </span>
                            )}
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2 pt-2">
                          <button
                            onClick={() => toggleStock(p.id, p.in_stock)}
                            className="px-2.5 py-1 rounded-md border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            {p.in_stock ? text.outOfStock : text.inStock}
                          </button>

                          <button
                            onClick={() => {
                              setEditingId(p.id);
                              setEditMrp(String(p.mrp || p.price));
                              setEditPrice(String(p.price));
                            }}
                            className="px-2.5 py-1 rounded-md border border-[#0B192C] text-xs font-bold text-[#0B192C] hover:bg-slate-100 cursor-pointer"
                          >
                            {text.editPrice}
                          </button>

                          <button
                            onClick={() => deleteProduct(p.id)}
                            className="px-2.5 py-1 rounded-md bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 cursor-pointer"
                          >
                            {text.deleteBtn}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-[#0B192C]">{text.ordersTitle}</h2>

            {orders.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center text-slate-500 text-sm border border-slate-200">
                {text.noOrders}
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-sm">
                          {order.products?.name || "Product"} (x{order.quantity})
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                          {order.status || "Pending"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">
                        Customer: <span className="font-bold">{order.customer_name}</span> • {order.customer_phone}
                      </p>
                      <p className="text-xs text-slate-500">
                        Address: {order.customer_address} ({order.pincode})
                      </p>
                      <p className="text-sm font-extrabold text-emerald-700">
                        ₹{order.total_amount} ({order.payment_method || "COD"})
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => updateOrderStatus(order.id, "Packed")}
                        disabled={order.status === "Packed" || order.status === "Dispatched" || order.status === "Delivered"}
                        className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer disabled:opacity-40"
                      >
                        {text.markPacked}
                      </button>
                      <button
                        onClick={() => updateOrderStatus(order.id, "Dispatched")}
                        disabled={order.status === "Dispatched" || order.status === "Delivered"}
                        className="px-3 py-2 rounded-lg bg-[#0B192C] hover:bg-[#13294B] text-[#D4AF37] border border-[#D4AF37] text-xs font-bold cursor-pointer disabled:opacity-40"
                      >
                        {text.markDispatched}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
