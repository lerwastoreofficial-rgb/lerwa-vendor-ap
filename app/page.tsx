"use client";

import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../lib/supabase";

type Lang = "hi" | "en";
type MainCategory = "Mens" | "Women" | "Kids" | "Home" | "Winter";
type KidsGender = "Boys" | "Girls";
type VendorFilterKey =
  | "All"
  | "Winter"
  | "Mens"
  | "Women"
  | "Boys Kids"
  | "Girls Kids"
  | "Home"
  | "Out of Stock";

interface SizeStockItem {
  size: string;
  in_stock: boolean;
  stock?: number;
}

interface ColorVariant {
  id: string;
  color_name: string;
  image_url: string;
  images?: string[];
  in_stock: boolean;
  stock?: number;
  sizes: SizeStockItem[];
}

interface SizeRowItem {
  id: string;
  size: string;
  mrp: string;
  price: string;
  stock?: string;
}

interface DraftVariant {
  stockQty?: string;
  id: string;
  colorName: string;
  sizesStr: string;
  variantMrp?: string;
  variantPrice?: string;
  sizeRows?: SizeRowItem[];
  files: File[];
  previews: string[];
}

const VENDOR_PRODUCT_FILTERS: {
  key: VendorFilterKey;
  hi: string;
  en: string;
}[] = [
  { key: "All", hi: "सभी", en: "All" },
  { key: "Winter", hi: "❄️ विंटर", en: "❄️ Winter" },
  { key: "Mens", hi: "मेन्स", en: "Mens" },
  { key: "Women", hi: "विमेंस", en: "Women" },
  { key: "Boys Kids", hi: "बॉय किड्स", en: "Boys Kids" },
  { key: "Girls Kids", hi: "गर्ल किड्स", en: "Girls Kids" },
  { key: "Home", hi: "होम", en: "Home" },
  { key: "Out of Stock", hi: "Out of Stock", en: "Out of Stock" },
];

const SUBCATEGORIES_BY_MAIN: Record<
  Exclude<MainCategory, "Kids">,
  { value: string; labelHi: string; labelEn: string; freeSize?: boolean }[]
> = {
  Mens: [
    { value: "Men Jeans & Trouser", labelHi: "जींस / पैंट / ट्राउज़र", labelEn: "Jeans & Trouser" },
    { value: "Men Shirt & T-Shirt", labelHi: "शर्ट / टी-शर्ट", labelEn: "Shirt & T-Shirt" },
    { value: "Men Kurta & Ethnic", labelHi: "कुर्ता / एथनिक वियर", labelEn: "Kurta & Ethnic" },
    { value: "Dhoti", labelHi: "धोती (बिना साइज़)", labelEn: "Dhoti (Free Size)", freeSize: true },
    { value: "Gamcha & Lungi", labelHi: "लुंगी / गमछा (बिना साइज़)", labelEn: "Gamcha & Lungi (Free Size)", freeSize: true },
    { value: "Men Undergarments", labelHi: "मेन्स अंडरगारमेंट्स / बनियान", labelEn: "Men Undergarments" },
  ],
  Women: [
    { value: "Saree", labelHi: "साड़ी (बिना साइज़)", labelEn: "Saree (Free Size)", freeSize: true },
    { value: "Suit & Kurti", labelHi: "सूट / कुर्ती", labelEn: "Suit & Kurti" },
    { value: "Lehenga", labelHi: "लहंगा", labelEn: "Lehenga" },
    { value: "Dupatta & Petticoat", labelHi: "दुपट्टा / पेटीकोट (बिना साइज़)", labelEn: "Dupatta & Petticoat (Free Size)", freeSize: true },
    { value: "Girls Jeans & Trouser", labelHi: "गर्ल्स / विमेंस जींस व ट्राउज़र", labelEn: "Jeans & Trouser" },
    { value: "Women Undergarments", labelHi: "वूमेंस अंडरगारमेंट्स", labelEn: "Women Undergarments" },
  ],
  Home: [
    { value: "Home & Bedsheet", labelHi: "बेडशीट / चादर (बिना साइज़)", labelEn: "Bedsheet (Free Size)", freeSize: true },
    { value: "Curtains", labelHi: "पर्दे (बिना साइज़)", labelEn: "Curtains (Free Size)", freeSize: true },
    { value: "Pillow & Home Linen", labelHi: "तकिया कवर / घरेलू कपड़ा (बिना साइज़)", labelEn: "Pillow Cover & Linen (Free Size)", freeSize: true },
  ],
  Winter: [
    { value: "Winter Jacket & Hoodie", labelHi: "जैकेट / हुडी / स्वेटशर्ट", labelEn: "Jacket, Hoodie & Sweatshirt" },
    { value: "Winter Sweater & Cardigan", labelHi: "स्वेटर / कार्डिगन", labelEn: "Sweater & Cardigan" },
    { value: "Winter Shawl & Muffler", labelHi: "शॉल / मफलर (बिना साइज़)", labelEn: "Shawl & Muffler (Free Size)", freeSize: true },
    { value: "Winter Thermal Wear", labelHi: "थर्मल वियर", labelEn: "Thermal Wear" },
    { value: "Winter Blanket & Quilt", labelHi: "कंबल / ब्लैंकेट / रज़ाई (बिना साइज़)", labelEn: "Blanket & Quilt (Free Size)", freeSize: true },
  ],
};

const KIDS_SUBCATEGORIES: Record<
  KidsGender,
  { value: string; labelHi: string; labelEn: string; freeSize?: boolean }[]
> = {
  Boys: [
    { value: "Boys Jeans & Pant", labelHi: "बॉयज जींस / पैंट", labelEn: "Boys Jeans & Pant" },
    { value: "Boys Shirt & T-Shirt", labelHi: "बॉयज शर्ट / टी-शर्ट", labelEn: "Boys Shirt & T-Shirt" },
    { value: "Boys Kurta & Set", labelHi: "बॉयज कुर्ता / सेट", labelEn: "Boys Kurta & Set" },
  ],
  Girls: [
    { value: "Girls Frock & Dress", labelHi: "गर्ल्स फ्रॉक / ड्रेस", labelEn: "Girls Frock & Dress" },
    { value: "Girls Jeans & Trouser", labelHi: "गर्ल्स जींस / ट्राउज़र", labelEn: "Girls Jeans & Trouser" },
    { value: "Girls Top & Kurti Set", labelHi: "गर्ल्स टॉप / कुर्ती सेट", labelEn: "Girls Top & Kurti Set" },
  ],
};

const FREE_SIZE_CATEGORIES = [
  "Saree",
  "Gamcha & Lungi",
  "Dhoti & Dupatta",
  "Dupatta & Petticoat",
  "Dhoti",
  "Home & Bedsheet",
  "Curtains",
  "Pillow & Home Linen",
  "Winter Shawl & Muffler",
  "Winter Blanket & Quilt",
];

function matchesVendorProductFilter(p: any, filter: VendorFilterKey): boolean {
  if (filter === "All") return true;

  if (filter === "Out of Stock") {
    const vars: any[] = Array.isArray(p?.variants) ? p.variants : [];
    const anyVariantZero = vars.some((v) => !v?.in_stock || Number(v?.stock ?? 1) <= 0);
    return !p?.in_stock || anyVariantZero;
  }

  const mainCat = String(p?.variant_pricing?.mainCategory || "").toLowerCase().trim();
  const kidsGen = String(p?.variant_pricing?.kidsGender || "").toLowerCase().trim();
  const cat = String(p?.category || "").toLowerCase().trim();
  const hay = `${mainCat} ${kidsGen} ${cat} ${String(p?.name || "").toLowerCase()}`;

  if (filter === "Winter") {
    return (
      mainCat === "winter" ||
      cat.includes("winter") ||
      hay.includes("winter") ||
      hay.includes("jacket") ||
      hay.includes("sweater") ||
      hay.includes("hoodie") ||
      hay.includes("shawl") ||
      hay.includes("blanket") ||
      hay.includes("thermal")
    );
  }

  if (filter === "Mens") {
    if (mainCat === "mens") return true;
    if (mainCat && mainCat !== "mens") return false;
    return (
      (cat === "mens" ||
        cat.includes("men") ||
        cat.includes("gamcha") ||
        cat.includes("dhoti")) &&
      !cat.includes("women")
    );
  }

  if (filter === "Women") {
    if (mainCat === "women") return true;
    if (mainCat && mainCat !== "women") return false;
    return (
      cat.includes("women") ||
      cat.includes("saree") ||
      cat.includes("suit") ||
      cat.includes("kurti") ||
      cat.includes("lehenga") ||
      cat.includes("dupatta")
    );
  }

  if (filter === "Boys Kids") {
    if (mainCat === "kids" && kidsGen === "boys") return true;
    return cat.includes("kids - boys") || hay.includes("kids - boys");
  }

  if (filter === "Girls Kids") {
    if (mainCat === "kids" && kidsGen === "girls") return true;
    return cat.includes("kids - girls") || hay.includes("kids - girls");
  }

  if (filter === "Home") {
    if (mainCat === "home") return true;
    return (
      cat.includes("home") ||
      cat.includes("bedsheet") ||
      cat.includes("curtain") ||
      cat.includes("pillow")
    );
  }

  return true;
}

const DELIVERY_QR_PREFIX = "LERWA_DELIVERY_QR";

export function buildDeliveryQrPayload(orderId: string) {
  const cleanId = String(orderId || "").trim();
  let hash = 2166136261;
  const seed = `${DELIVERY_QR_PREFIX}:${cleanId.toUpperCase()}:LERWA_STORE_SECRET`;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const sig = (hash >>> 0).toString(16).toUpperCase().padStart(8, "0");
  return `${DELIVERY_QR_PREFIX}|${cleanId}|${sig}`;
}

function isOrderDelivered(statusRaw?: string | null) {
  const low = String(statusRaw || "").toLowerCase().trim();
  return low === "delivered" || low.includes("delivered");
}

function isDispatchedOrOutForDelivery(statusRaw?: string | null) {
  const low = String(statusRaw || "").toLowerCase().trim();
  if (!low || low.includes("cancel") || low.includes("return") || low.includes("exchange")) {
    return false;
  }
  if (isOrderDelivered(low)) {
    return false;
  }
  return (
    low === "dispatched" ||
    low.includes("dispatch") ||
    low.includes("ship") ||
    low === "out_for_delivery" ||
    low === "out for delivery" ||
    low.includes("out for delivery") ||
    low.includes("out_for_delivery") ||
    low.includes("picked")
  );
}

function sortOrdersNewestFirst(list: any[]) {
  return [...list].sort((a, b) => {
    const tA = a?.created_at ? new Date(a.created_at).getTime() : 0;
    const tB = b?.created_at ? new Date(b.created_at).getTime() : 0;
    return tB - tA;
  });
}

const T = {
  hi: {
    brandSub: "Seller & Vendor Portal",
    loginTitle: "वेंडर लॉगिन",
    loginSub: "केवल Lerwa Store द्वारा रजिस्टर्ड दुकानदार लॉगिन करें",
    phoneLabel: "मोबाइल नंबर",
    phonePh: "रजिस्टर्ड 10 अंकों का मोबाइल नंबर",
    passLabel: "पासवर्ड",
    passPh: "अपना पासवर्ड डालें",
    loginBtn: "लॉगिन करें",
    loggingIn: "जाँच हो रही है...",
    invalidCred:
      "मोबाइल नंबर या पासवर्ड गलत है! कृपया सही जानकारी डालें या एडमिन से संपर्क करें।",
    logout: "लॉगआउट",
    tabProducts: "मेरे कपड़े (Products)",
    tabOrders: "ऑर्डर (Orders)",
    addProductBtn: "+ नया कपड़ा जोड़ें (Add Product)",
    closeFormBtn: "फॉर्म बंद करें",
    formHeader: "नया कपड़ा लिस्ट करें (हर रंग की फ़ोटो और साइज़-स्टॉक के साथ)",
    nameLabel: "कपड़े का नाम (लंबाई-चौड़ाई सहित लिख सकते हैं) *",
    namePh: "जैसे: बनारसी सिल्क साड़ी (5.5m) या Men Slim Fit Jeans",
    catLabel: "मुख्य कैटेगरी *",
    subCatLabel: "सब-कैटेगरी *",
    kidsGenderLabel: "Kids में कौन-सा वर्ग? *",
    mrpLabel: "MRP (असली दाम ₹) *",
    mrpPh: "जैसे: 1299",
    priceLabel: "Selling Price (बेचने का दाम ₹) *",
    pricePh: "जैसे: 799",
    variantSectionTitle: "रंग और फ़ोटो जोड़ें (Color Variants) *",
    variantHintFreeSize:
      "साड़ी/गमछा/लुंगी/चादर/कंबल में हर रंग की फ़ोटो और नाम डालें — ग्राहक जिस थंबनेल पर क्लिक करेगा वही ऑर्डर होगा।",
    variantHintSized:
      "जींस/शर्ट/बच्चों के कपड़ों में हर रंग की फ़ोटो, नाम और साइज़ (जैसे: 28, 30, 32 या S, M, L) लिखें।",
    addVariantBtn: "+ एक और रंग जोड़ें",
    colorNameLabel: "रंग का नाम *",
    colorNamePh: "जैसे: Turquoise Blue, Dark Black, Maroon...",
    sizesInputLabel: "उपलब्ध साइज़ (कॉमा लगाकर लिखें) *",
    sizesInputPh: "जैसे: 28, 30, 32, 34 या S, M, L, XL",
    photoLabel: "इस रंग की फ़ोटो चुनें *",
    discountLive: "कस्टमर ऐप में दिखेगा:",
    offText: "% OFF",
    publishBtn: "Publish Product (लिस्ट करें)",
    publishing: "फ़ोटो अपलोड और सेव हो रही है...",
    addedListTitle: "पहले से लिस्ट किए गए कपड़े (रंग व साइज़ स्टॉक कंट्रोल)",
    noProducts:
      "अभी आपकी दुकान का कोई कपड़ा लिस्ट नहीं है। ऊपर '+ नया कपड़ा जोड़ें' पर क्लिक करें।",
    inStock: "In Stock",
    outOfStock: "Out of Stock",
    editPrice: "दाम बदलें",
    savePrice: "सेव करें",
    cancel: "रद्द करें",
    deleteBtn: "डिलीट",
    confirmDelete: "क्या आप पक्का इस कपड़े को हटाना चाहते हैं?",
    ordersTitle: "ग्राहकों के लाइव ऑर्डर (क्लिक करके डिटेल व बिल देखें)",
    noOrders: "अभी आपकी दुकान के लिए कोई ऑर्डर नहीं आया है।",
    viewOrderBtn: "ऑर्डर डिटेल और बिल देखें →",
    markPacked: "Mark Packed (पैक हो गया)",
    markDispatched: "Mark Dispatched (भेज दिया)",
    alertNeedVariant: "कृपया कम से कम 1 रंग और उसकी फ़ोटो ज़रूर चुनें।",
    alertSuccess:
      "बधाई हो! आपका कपड़ा रंग और साइज़ विकल्पों के साथ लाइव हो गया है।",
  },
  en: {
    brandSub: "Seller & Vendor Portal",
    loginTitle: "Vendor Sign In",
    loginSub: "Only vendors registered by Lerwa Store Admin can sign in",
    phoneLabel: "Mobile Number",
    phonePh: "Enter registered 10-digit mobile number",
    passLabel: "Password",
    passPh: "Enter your password",
    loginBtn: "Sign In",
    loggingIn: "Verifying...",
    invalidCred:
      "Invalid mobile number or password! Please check or contact Admin.",
    logout: "Logout",
    tabProducts: "Added Products",
    tabOrders: "Orders",
    addProductBtn: "+ Add Product",
    closeFormBtn: "Close Form",
    formHeader: "List New Product (With Color Thumbnails & Size Stock)",
    nameLabel: "Product Name (Include length/width if needed) *",
    namePh: "e.g., Banarasi Silk Saree (5.5m) or Men Straight Fit Jeans",
    catLabel: "Main Category *",
    subCatLabel: "Sub-Category *",
    kidsGenderLabel: "Kids Segment *",
    mrpLabel: "MRP (₹) *",
    mrpPh: "e.g., 1299",
    priceLabel: "Selling Price (₹) *",
    pricePh: "e.g., 799",
    variantSectionTitle: "Add Color Variants & Photos *",
    variantHintFreeSize:
      "For Saree/Gamcha/Lungi/Bedsheet/Blanket: add each color photo & name. Whatever thumbnail customer clicks gets ordered.",
    variantHintSized:
      "For Jeans/Shirts/Kids: add each color photo, name & sizes (e.g., 28, 30, 32 or S, M, L).",
    addVariantBtn: "+ Add Another Color",
    colorNameLabel: "Color Name *",
    colorNamePh: "e.g., Turquoise Blue, Dark Black, Maroon...",
    sizesInputLabel: "Available Sizes (comma separated) *",
    sizesInputPh: "e.g., 28, 30, 32, 34 or S, M, L, XL",
    photoLabel: "Select Photo for this Color *",
    discountLive: "Customer App Badge:",
    offText: "% OFF",
    publishBtn: "Publish Product",
    publishing: "Uploading photos & publishing...",
    addedListTitle: "Added Products (Color & Size Stock Control)",
    noProducts:
      "No products listed yet. Click '+ Add Product' above to publish your first item.",
    inStock: "In Stock",
    outOfStock: "Out of Stock",
    editPrice: "Edit Price",
    savePrice: "Save",
    cancel: "Cancel",
    deleteBtn: "Delete",
    confirmDelete: "Are you sure you want to delete this product permanently?",
    ordersTitle: "Customer Live Orders (Click any order for Details & Label/Bill)",
    noOrders: "No customer orders received yet.",
    viewOrderBtn: "View Details & Generate Bill →",
    markPacked: "Mark Packed",
    markDispatched: "Mark Dispatched",
    alertNeedVariant: "Please add at least 1 color with its photo.",
    alertSuccess:
      "Success! Your product is now live with color & size options.",
  },
};

const getVendorDisplaySizes = (prod: any, v: any) => {
  const mode = prod?.variant_pricing?.mode;
  const customKeys = Object.keys(
    prod?.variant_pricing?.sizes || prod?.size_prices || {}
  )
    .map((k) => String(k).trim())
    .filter(Boolean);
  const baseSizes = Array.isArray(v?.sizes) ? v.sizes : [];
  if (mode === "size" && customKeys.length > 0) {
    return customKeys.map((sz: string) => {
      const found = baseSizes.find(
        (x: any) => String(x?.size || "").trim() === sz
      );
      return found
        ? { ...found, size: sz }
        : { size: sz, in_stock: Boolean(v?.in_stock), stock: v?.stock };
    });
  }
  return baseSizes;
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

  const [phoneInput, setPhoneInput] = useState("");
  const [passInput, setPassInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [authIdentity, setAuthIdentity] = useState<{
    email?: string;
    phone?: string;
  }>({});

  const [actionOrderId, setActionOrderId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setAuthIdentity({
          email: data.user.email || "",
          phone: data.user.phone || "",
        });
      }
    });
  }, []);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("lerwa_sound_enabled");
      return saved === null ? true : saved === "true";
    }
    return true;
  });
  const hasInitializedOrdersRef = useRef(false);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("lerwa_sound_enabled", String(next));
      }
      return next;
    });
  };

  const [activePopup, setActivePopup] = useState<{
    type: "add_product" | "total_products" | "deleted_products" | "orders";
    title: string;
    orderStatus?: string;
  } | null>(null);

  const [selectedVendorFilter, setSelectedVendorFilter] =
    useState<VendorFilterKey>("All");
  const [zoomPhotoModal, setZoomPhotoModal] = useState<{
    productName: string;
    colorName: string;
    category: string;
    price: number | string;
    images: string[];
    activeIdx: number;
  } | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showBillPreview, setShowBillPreview] = useState(false);
  const [updatingOrderStatus, setUpdatingOrderStatus] = useState(false);

  function openProductPhotoZoom(
    product: any,
    chosenImageUrl?: string,
    chosenColorName?: string,
    variantImages?: string[]
  ) {
    const imgs: string[] =
      Array.isArray(variantImages) && variantImages.length > 0
        ? variantImages
        : chosenImageUrl
        ? [chosenImageUrl]
        : Array.isArray(product?.images) && product.images.length > 0
        ? product.images
        : [product?.image_url || "/logo.jpg"];

    const startIdx = chosenImageUrl
      ? Math.max(
          0,
          imgs.findIndex((u: any) => u === chosenImageUrl)
        )
      : 0;

    setZoomPhotoModal({
      productName: product?.name || "Product",
      colorName: chosenColorName || product?.color || "Standard",
      category: product?.category || "",
      price: product?.price || "",
      images: imgs,
      activeIdx: startIdx,
    });

    if (typeof window !== "undefined") {
      window.history.pushState({ lerwaZoomPhoto: true }, "");
    }
  }

  function openCategoryPopup(
    type: "add_product" | "total_products" | "deleted_products" | "orders",
    title: string,
    orderStatus?: string
  ) {
    if (type === "add_product") {
      setActiveTab("products");
      setShowAddForm(true);
    } else if (type === "total_products" || type === "deleted_products") {
      setActiveTab("products");
      setShowAddForm(false);
      setSelectedVendorFilter("All");
    } else {
      setActiveTab("orders");
      setShowAddForm(false);
    }
    setActivePopup({ type, title, orderStatus });
    if (typeof window !== "undefined") {
      window.history.pushState({ lerwaPopup: true }, "");
    }
  }

  useEffect(() => {
    const onPopState = () => {
      if (zoomPhotoModal) {
        setZoomPhotoModal(null);
        return;
      }
      if (selectedOrder) {
        setSelectedOrder(null);
        setShowBillPreview(false);
        return;
      }
      if (activePopup) {
        setActivePopup(null);
        setShowAddForm(false);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [zoomPhotoModal, activePopup, selectedOrder]);

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  useEffect(() => {
    if (!showNotifMenu && !showProfileMenu) return;
    const closeMenus = () => {
      setShowNotifMenu(false);
      setShowProfileMenu(false);
    };
    document.addEventListener("click", closeMenus);
    return () => document.removeEventListener("click", closeMenus);
  }, [showNotifMenu, showProfileMenu]);

  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [profileNewPass, setProfileNewPass] = useState("");
  const [profileConfirmPass, setProfileConfirmPass] = useState("");
  const [savingProfilePass, setSavingProfilePass] = useState(false);
  const [newOrderToast, setNewOrderToast] = useState<string | null>(null);
  const [stylishSuccessMsg, setStylishSuccessMsg] = useState<string | null>(null);

  const showStylishSuccess = (msg: string) => {
    setStylishSuccessMsg(msg);
    setTimeout(() => {
      setStylishSuccessMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const [prevOrderIds, setPrevOrderIds] = useState<string[] | null>(null);

  async function handleProfilePasswordUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!profileNewPass || profileNewPass.length < 4) {
      alert(
        lang === "hi"
          ? "कम से कम 4 अक्षर का पासवर्ड डालें"
          : "Enter at least 4 characters"
      );
      return;
    }
    if (profileNewPass !== profileConfirmPass) {
      alert(
        lang === "hi"
          ? "दोनों पासवर्ड मेल नहीं खा रहे हैं"
          : "Passwords do not match"
      );
      return;
    }
    setSavingProfilePass(true);
    const { error } = await supabase
      .from("vendors")
      .update({ password: profileNewPass })
      .eq("id", vendor.id);
    setSavingProfilePass(false);
    if (error) {
      alert(
        lang === "hi"
          ? "पासवर्ड अपडेट नहीं हो पाया"
          : "Failed to update password"
      );
    } else {
      showStylishSuccess(
        lang === "hi"
          ? "पासवर्ड सफलतापूर्वक बदल गया!"
          : "Password changed successfully!"
      );
      setProfileNewPass("");
      setProfileConfirmPass("");
      setShowChangePassModal(false);
    }
  }

  const [activeTab, setActiveTab] = useState<"products" | "orders">("orders");
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  function playNewOrderAlert() {
    if (!soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch {}

    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const msgEn = new SpeechSynthesisUtterance("Received new order");
        msgEn.lang = "en-IN";
        msgEn.rate = 0.95;
        const msgHi = new SpeechSynthesisUtterance("नया ऑर्डर प्राप्त हुआ");
        msgHi.lang = "hi-IN";
        msgHi.rate = 0.95;
        window.speechSynthesis.speak(msgEn);
        window.speechSynthesis.speak(msgHi);
      }
    } catch {}
  }

  useEffect(() => {
    if (!vendor?.id) return;
    const interval = setInterval(() => {
      fetchVendorData(vendor.id);
    }, 10000);
    return () => clearInterval(interval);
  }, [vendor?.id]);

  useEffect(() => {
    if (!orders || orders.length === 0) return;
    const currentIds = orders.map((o: any) => String(o.id));
    if (!hasInitializedOrdersRef.current) {
      hasInitializedOrdersRef.current = true;
      setPrevOrderIds(currentIds);
      return;
    }
    const brandNewOrders = orders.filter(
      (o: any) =>
        !(prevOrderIds || []).includes(String(o.id)) &&
        (!o.status || o.status === "Pending")
    );
    if (brandNewOrders.length > 0 && soundEnabled) {
      const latest = brandNewOrders[0];
      setNewOrderToast(
        `New Order: ${latest.product_name || "Item"} (Qty: ${latest.quantity || 1})`
      );
      playNewOrderAlert();
      setTimeout(() => setNewOrderToast(null), 8000);
    }
    setPrevOrderIds(currentIds);
  }, [orders, soundEnabled]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [mainCategory, setMainCategory] = useState<MainCategory>("Women");
  const [kidsGender, setKidsGender] = useState<KidsGender>("Boys");
  const [subCategory, setSubCategory] = useState<string>("Saree");
  const [mrp, setMrp] = useState("");
  const [price, setPrice] = useState("");
  const [pricingMode, setPricingMode] = useState<"single" | "color" | "size">(
    "single"
  );

  function handleMainCategoryChange(nextMain: MainCategory) {
    setMainCategory(nextMain);
    if (nextMain === "Kids") {
      const firstKidSub = KIDS_SUBCATEGORIES[kidsGender][0]?.value || "Boys Jeans & Pant";
      setSubCategory(firstKidSub);
    } else {
      const firstSub = SUBCATEGORIES_BY_MAIN[nextMain][0]?.value || "";
      setSubCategory(firstSub);
    }
  }

  function handleKidsGenderChange(nextGender: KidsGender) {
    setKidsGender(nextGender);
    const firstKidSub = KIDS_SUBCATEGORIES[nextGender][0]?.value || "";
    setSubCategory(firstKidSub);
  }

  const [draftVariants, setDraftVariants] = useState<DraftVariant[]>([
    {
      id: "v1",
      colorName: "",
      stockQty: "1",
      sizesStr: "S, M, L, XL",
      variantMrp: "",
      variantPrice: "",
      sizeRows: [{ id: "sr_1", size: "", mrp: "", price: "", stock: "1" }],
      files: [],
      previews: [],
    },
  ]);

  function addVariantSizeRow(variantId: string) {
    setDraftVariants((prev) =>
      prev.map((v) => {
        if (v.id !== variantId) return v;
        const rows: SizeRowItem[] =
          Array.isArray(v.sizeRows) && v.sizeRows.length > 0
            ? v.sizeRows
            : [{ id: `sr_${Date.now()}_0`, size: "", mrp: "", price: "", stock: "1" }];
        return {
          ...v,
          sizeRows: [
            ...rows,
            {
              id: `sr_${Date.now()}_${rows.length}`,
              size: "",
              mrp: "",
              price: "",
              stock: "1",
            },
          ],
        };
      })
    );
  }

  function updateVariantSizeRow(
    variantId: string,
    rowId: string,
    field: "size" | "mrp" | "price" | "stock",
    val: string
  ) {
    setDraftVariants((prev) =>
      prev.map((v) => {
        if (v.id !== variantId) return v;
        const rows: SizeRowItem[] =
          Array.isArray(v.sizeRows) && v.sizeRows.length > 0
            ? v.sizeRows
            : [{ id: `sr_${Date.now()}_0`, size: "", mrp: "", price: "", stock: "1" }];
        return {
          ...v,
          sizeRows: rows.map((r) =>
            r.id === rowId ? { ...r, [field]: val } : r
          ),
        };
      })
    );
  }

  function removeVariantSizeRow(variantId: string, rowId: string) {
    setDraftVariants((prev) =>
      prev.map((v) => {
        if (v.id !== variantId) return v;
        const rows = Array.isArray(v.sizeRows) ? v.sizeRows : [];
        if (rows.length <= 1) return v;
        return { ...v, sizeRows: rows.filter((r) => r.id !== rowId) };
      })
    );
  }

  const [editingId, setEditingId] = useState<string | null>(null);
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

    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("phone", phoneInput.trim())
      .eq("password", passInput.trim())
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
        .select("*, products(name, price, mrp, image_url, color, sizes, category)")
        .eq("vendor_id", vendorId)
        .order("created_at", { ascending: false }),
    ]);

    if (pRes.data) setProducts(pRes.data);
    if (oRes.data) {
      setOrders(oRes.data);
      if (selectedOrder) {
        const refreshed = oRes.data.find((o: any) => o.id === selectedOrder.id);
        if (refreshed) setSelectedOrder(refreshed);
      }
    }
  }

  function getOrderMeta(order: any) {
    const photo =
      order.selected_image || order.products?.image_url || "/logo.jpg";
    const color =
      order.selected_color ||
      order.products?.color?.split(",")[0]?.trim() ||
      "Standard";

    let size = order.selected_size || "";
    if (!size && order.customer_address) {
      const m = order.customer_address.match(/\(Size:\s*([^)]+)\)/i);
      if (m && m[1]) size = m[1].trim();
    }
    if (!size) {
      size = order.products?.sizes?.split(",")[0]?.trim() || "Free Size";
    }

    const cleanAddress = (order.customer_address || "")
      .replace(/\(Color:[^)]+\)/gi, "")
      .replace(/\(Size:[^)]+\)/gi, "")
      .trim();

    return { photo, color, size, cleanAddress };
  }

  async function handleAcceptOrder(order: any) {
    if (!order?.id || actionOrderId) return;
    setActionOrderId(String(order.id));
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: "Confirmed" })
        .eq("id", order.id);

      if (error) {
        alert("Accept error: " + error.message);
        return;
      }

      setOrders((prev: any[]) =>
        prev.map((o: any) =>
          String(o.id) === String(order.id) ? { ...o, status: "Confirmed" } : o
        )
      );
      showStylishSuccess(
        lang === "hi"
          ? "ऑर्डर स्वीकार (Accept) कर लिया गया है!"
          : "Order Accepted & Confirmed!"
      );
      if (vendor?.id) {
        await fetchVendorData(vendor.id);
      }
    } finally {
      setActionOrderId(null);
    }
  }

  async function handleCancelOutOfStock(order: any) {
    if (!order?.id || actionOrderId) return;
    const confirmMsg =
      lang === "hi"
        ? "क्या यह आइटम आउट ऑफ़ स्टॉक (Out of Stock) हो गया है? हाँ करने पर यह ऑर्डर कैंसिल हो जाएगा और संबंधित स्टॉक Out of Stock मार्क हो जाएगा।"
        : "Is this item Out of Stock? Confirming will cancel this order and mark the item Out of Stock.";
    if (!window.confirm(confirmMsg)) return;

    setActionOrderId(String(order.id));
    try {
      const meta = getOrderMeta(order);
      const { error } = await supabase
        .from("orders")
        .update({ status: "Cancelled by Vendor (Out of Stock)" })
        .eq("id", order.id);

      if (error) {
        alert("Cancel error: " + error.message);
        return;
      }

      const prodId = order.product_id || order.products?.id;
      if (prodId) {
        const { data: prod } = await supabase
          .from("products")
          .select("id, variants, in_stock, stock")
          .eq("id", prodId)
          .maybeSingle();

        if (prod) {
          const targetColor = String(meta.color || "")
            .trim()
            .toLowerCase();
          const targetSize = String(meta.size || "")
            .trim()
            .toLowerCase();

          if (Array.isArray(prod.variants) && prod.variants.length > 0) {
            const updatedVariants = prod.variants.map((v: any) => {
              const vColor = String(v?.color_name || "")
                .trim()
                .toLowerCase();
              const colorMatches =
                !targetColor ||
                targetColor === "standard" ||
                vColor === targetColor;
              if (!colorMatches) return v;

              if (Array.isArray(v?.sizes) && v.sizes.length > 0) {
                const updatedSizes = v.sizes.map((s: any) => {
                  const sSize = String(s?.size || "")
                    .trim()
                    .toLowerCase();
                  const sizeMatches =
                    !targetSize ||
                    targetSize === "free size" ||
                    sSize === targetSize;
                  return sizeMatches
                    ? { ...s, stock: 0, in_stock: false }
                    : s;
                });
                const anySizeLeft = updatedSizes.some(
                  (s: any) => s.in_stock !== false && Number(s.stock ?? 1) > 0
                );
                return {
                  ...v,
                  sizes: updatedSizes,
                  in_stock: anySizeLeft,
                  stock: anySizeLeft ? v.stock : 0,
                };
              }

              return { ...v, stock: 0, in_stock: false };
            });

            const anyVariantLeft = updatedVariants.some(
              (v: any) => v.in_stock !== false
            );
            const totalLeft = updatedVariants.reduce(
              (sum: number, v: any) =>
                sum + (v.in_stock === false ? 0 : Number(v.stock ?? 1) || 0),
              0
            );

            await supabase
              .from("products")
              .update({
                variants: updatedVariants,
                in_stock: anyVariantLeft,
                stock: totalLeft,
              })
              .eq("id", prodId);
          } else {
            await supabase
              .from("products")
              .update({ in_stock: false, stock: 0 })
              .eq("id", prodId);
          }
        }
      }

      setOrders((prev: any[]) =>
        prev.map((o: any) =>
          String(o.id) === String(order.id)
            ? { ...o, status: "Cancelled by Vendor (Out of Stock)" }
            : o
        )
      );

      showStylishSuccess(
        lang === "hi"
          ? "ऑर्डर कैंसिल हुआ और आइटम Out of Stock मार्क हो गया!"
          : "Order Cancelled & Item Marked Out of Stock!"
      );

      if (vendor?.id) {
        await fetchVendorData(vendor.id);
      }
    } finally {
      setActionOrderId(null);
    }
  }

  function getSecureDeliveryQrUrl(orderObj: any) {
    const rawId = String(orderObj?.id || "");
    const payload = buildDeliveryQrPayload(rawId);
    return (
      "https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=" +
      encodeURIComponent(payload)
    );
  }

  function handlePrintShippingLabel(order: any) {
    const meta = getOrderMeta(order);
    const shortOrderId = `LS-${String(order.id).slice(0, 8).toUpperCase()}`;
    const orderDate = order.created_at
      ? new Date(order.created_at).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : new Date().toLocaleDateString("en-IN");

    const printWin = window.open("", "_blank", "width=450,height=700");
    if (!printWin) {
      alert("कृपया ब्राउज़र में Pop-up Allow करें ताकि बिल प्रिंट हो सके।");
      return;
    }

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Shipping Label - ${shortOrderId}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 14px; color: #111; background: #fff; }
          .label-box { border: 2px solid #000; max-width: 380px; margin: auto; padding: 12px; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 10px; }
          .brand { font-size: 18px; font-weight: 900; letter-spacing: 0.5px; }
          .cod-badge { border: 2px solid #000; padding: 4px 8px; font-weight: 900; font-size: 13px; }
          .section { border-bottom: 1.5px dashed #444; padding: 8px 0; font-size: 12px; line-height: 1.45; }
          .section:last-child { border-bottom: none; }
          .title { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #444; margin-bottom: 3px; }
          .cust-name { font-size: 14px; font-weight: 900; }
          table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 12px; }
          th, td { border: 1px solid #000; padding: 6px; text-align: left; }
          th { background: #f2f2f2; font-size: 11px; }
          .total-row { font-weight: 900; font-size: 14px; }
          .footer { text-align: center; font-size: 10px; margin-top: 10px; color: #333; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="label-box">
          <div class="header">
            <div>
              <div class="brand">LERWA STORE</div>
              <div style="font-size:10px;">Order ID: <strong>${shortOrderId}</strong> • ${orderDate}</div>
            </div>
            <div class="cod-badge">${
              (order.payment_method || "COD").includes("COD")
                ? "COD: ₹" + order.total_amount
                : "PREPAID"
            }</div>
          </div>

          <div class="section">
            <div class="title">Deliver To (ग्राहक का पता):</div>
            <div class="cust-name">${order.customer_name}</div>
            <div>Mobile: <strong>+91 ${order.customer_phone}</strong></div>
            <div>${meta.cleanAddress}</div>
            <div>PINCODE: <strong style="font-size:14px;">${order.pincode}</strong></div>
          </div>

          <div class="section">
            <div class="title">Sold By (विक्रेता):</div>
            <div><strong>${vendor?.shop_name || "Lerwa Partner Seller"}</strong> (${
      vendor?.owner_name || ""
    })</div>
          </div>

          <div class="section">
            <div class="title">Product & Invoice Details (बिल विवरण):</div>
            <table>
              <thead>
                <tr>
                  <th>Item / कपड़ा</th>
                  <th>Color & Size</th>
                  <th>Qty</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>${
                    order.product_name || order.products?.name || "Apparel"
                  }</strong></td>
                  <td>Color: <strong>${meta.color}</strong><br/>Size: <strong>${
      meta.size
    }</strong></td>
                  <td>${order.quantity}</td>
                  <td>₹${order.total_amount}</td>
                </tr>
                <tr class="total-row">
                  <td colspan="3" style="text-align:right;">Total Payable:</td>
                  <td>₹${order.total_amount}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style="margin-top:10px; padding-top:8px; border-top:1.5px dashed #444; text-align:center;">
            <img src="${getSecureDeliveryQrUrl(
              order
            )}" alt="Lerwa Delivery QR" style="width:105px; height:105px; border:1.5px solid #000; padding:3px; background:#fff;" />
            <div style="font-size:9px; font-weight:900; letter-spacing:0.6px; margin-top:3px;">LERWA DELIVERY APP ONLY • SCAN TO VERIFY</div>
          </div>
          <div class="footer">
            Thank you for shopping with Lerwa Store!<br/>
            48-Hour Return/Exchange Policy Applicable.
          </div>
        </div>
        <script>
          window.onload = function() { setTimeout(function() { window.print(); }, 450); };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  }

  function addDraftVariant() {
    if (draftVariants.length >= 6) return;
    setDraftVariants((prev) => [
      ...prev,
      {
        id: `v_${Date.now()}`,
        colorName: "",
        stockQty: "1",
        sizesStr: "S, M, L, XL",
        variantMrp: "",
        variantPrice: "",
        sizeRows: [{ id: `sr_${Date.now()}_0`, size: "", mrp: "", price: "", stock: "1" }],
        files: [],
        previews: [],
      },
    ]);
  }

  function removeDraftVariant(id: string) {
    if (draftVariants.length <= 1) return;
    setDraftVariants((prev) => prev.filter((v) => v.id !== id));
  }

  function updateDraftVariant(id: string, patch: Partial<DraftVariant>) {
    setDraftVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...patch } : v))
    );
  }

  const activeSubList =
    mainCategory === "Kids"
      ? KIDS_SUBCATEGORIES[kidsGender]
      : SUBCATEGORIES_BY_MAIN[mainCategory];

  const currentSubObj = activeSubList.find((item) => item.value === subCategory);
  const isFreeSizeCategory =
    Boolean(currentSubObj?.freeSize) || FREE_SIZE_CATEGORIES.includes(subCategory);

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    const text = T[lang || "hi"];
    if (!vendor?.id) return;

    const validDrafts = draftVariants.filter(
      (v) => v.files && v.files.length > 0
    );
    if (validDrafts.length === 0) {
      alert(text.alertNeedVariant);
      return;
    }

    setLoading(true);
    const finalVariants: ColorVariant[] = [];
    const allImageUrls: string[] = [];
    const allColorNames: string[] = [];

    for (let i = 0; i < validDrafts.length; i++) {
      const dv = validDrafts[i];
      const variantUploadedUrls: string[] = [];

      for (let j = 0; j < Math.min(4, dv.files.length); j++) {
        const file = dv.files[j];
        const fileExt = file.name.split(".").pop() || "jpg";
        const fileName = `${vendor.id}_${Date.now()}_${i}_${j}_${Math.random()
          .toString(36)
          .slice(2, 7)}.${fileExt}`;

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
          variantUploadedUrls.push(urlData.publicUrl);
          allImageUrls.push(urlData.publicUrl);
        }
      }

      const publicUrl = variantUploadedUrls[0] || "";
      const cName = dv.colorName.trim() || `Color ${i + 1}`;
      const qty = Math.max(0, Number(dv.stockQty ?? 1) || 0);

      let sizeItems: SizeStockItem[] = [];
      if (isFreeSizeCategory) {
        sizeItems = [{ size: "Free Size", in_stock: qty > 0, stock: qty }];
      } else {
        const rawSizes = dv.sizesStr
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean);
        const list = rawSizes.length > 0 ? rawSizes : ["Free Size"];
        sizeItems = list.map((sz) => ({
          size: sz,
          in_stock: qty > 0,
          stock: qty,
        }));
      }

      allColorNames.push(cName);
      finalVariants.push({
        id: `var_${Date.now()}_${i}`,
        color_name: cName,
        image_url: publicUrl,
        images: variantUploadedUrls,
        in_stock: qty > 0,
        stock: qty,
        sizes: sizeItems,
      });
    }

    const computedSizePrices: Record<string, { mrp: number; price: number }> =
      {};
    const flatSizePrices: Record<string, number> = {};
    if (pricingMode === "size") {
      for (const dv of draftVariants) {
        for (const r of dv.sizeRows || []) {
          const sz = r.size.trim();
          const pr = Number(r.price);
          const mVal = Number(r.mrp) || pr;
          if (sz && pr > 0) {
            computedSizePrices[sz] = { mrp: mVal, price: pr };
            flatSizePrices[sz] = pr;
          }
        }
      }
    }

    const computedColorPrices: Record<string, { mrp: number; price: number }> =
      {};
    if (pricingMode === "color") {
      draftVariants.forEach((v, idx) => {
        const cKey = (v.colorName || `Color ${idx + 1}`).trim();
        const pr = Number(v.variantPrice);
        const mVal = Number(v.variantMrp) || pr;
        if (cKey && pr > 0) {
          computedColorPrices[cKey] = { mrp: mVal, price: pr };
        }
      });
    }

    const fallbackPrice =
      Number(price) ||
      Object.values(computedColorPrices)[0]?.price ||
      Object.values(computedSizePrices)[0]?.price ||
      0;

    const fallbackMrp =
      Number(mrp) ||
      Object.values(computedColorPrices)[0]?.mrp ||
      Object.values(computedSizePrices)[0]?.mrp ||
      fallbackPrice;

    const hierarchyTag =
      mainCategory === "Kids"
        ? `[Kids - ${kidsGender} | ${subCategory}]`
        : `[${mainCategory} | ${subCategory}]`;

    const storedCategory =
      mainCategory === "Winter"
        ? "Winter"
        : mainCategory === "Kids"
        ? `Kids - ${kidsGender}`
        : mainCategory;

    const finalProductName = name.trim().startsWith("[")
      ? name.trim()
      : `${hierarchyTag} ${name.trim()}`;

    const { error: insertError } = await supabase.from("products").insert([
      {
        vendor_id: vendor.id,
        name: finalProductName,
        category: storedCategory,
        color: allColorNames.join(", "),
        variant_pricing: {
          mode: pricingMode,
          mainCategory,
          kidsGender: mainCategory === "Kids" ? kidsGender : null,
          subCategory,
          colors: computedColorPrices,
          sizes: computedSizePrices,
        },
        size_prices: flatSizePrices,
        stock: finalVariants.reduce(
          (sum: number, v: any) => sum + (v.stock ?? 0),
          0
        ),
        mrp: fallbackMrp,
        price: fallbackPrice,
        image_url: allImageUrls[0],
        images: allImageUrls,
        variants: finalVariants,
        in_stock: finalVariants.some((v) => v.in_stock),
      },
    ]);

    setLoading(false);
    if (insertError) {
      alert("Error: " + insertError.message);
    } else {
      showStylishSuccess(text.alertSuccess);
      setName("");
      setMainCategory("Women");
      setKidsGender("Boys");
      setSubCategory("Saree");
      setMrp("");
      setPrice("");
      setPricingMode("single");
      setDraftVariants([
        {
          id: "v1",
          colorName: "",
          stockQty: "1",
          sizesStr: "S, M, L, XL",
          variantMrp: "",
          variantPrice: "",
          sizeRows: [{ id: `sr_${Date.now()}_0`, size: "", mrp: "", price: "", stock: "1" }],
          files: [],
          previews: [],
        },
      ]);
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

  async function updateVariantQty(
    product: any,
    variantId: string,
    delta: number
  ) {
    const variants: ColorVariant[] = Array.isArray(product.variants)
      ? product.variants
      : [];
    const updated = variants.map((v: any) => {
      if (v.id !== variantId) return v;
      const cur =
        typeof v.stock === "number" ? v.stock : v.in_stock ? 1 : 0;
      const next = Math.max(0, cur + delta);
      const newSizes = Array.isArray(v.sizes)
        ? v.sizes.map((s: any, idx: number) =>
            idx === 0
              ? { ...s, stock: next, in_stock: next > 0 }
              : { ...s, in_stock: next > 0 }
          )
        : [];
      return { ...v, stock: next, in_stock: next > 0, sizes: newSizes };
    });
    const anyInStock = updated.some((v: any) => v.in_stock);
    const totalStock = updated.reduce(
      (sum: number, v: any) =>
        sum + (typeof v.stock === "number" ? v.stock : v.in_stock ? 1 : 0),
      0
    );
    const { error } = await supabase
      .from("products")
      .update({
        variants: updated,
        in_stock: anyInStock,
        stock: totalStock,
      })
      .eq("id", product.id);
    if (!error) {
      setProducts((prev: any[]) =>
        prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                variants: updated,
                in_stock: anyInStock,
                stock: totalStock,
              }
            : item
        )
      );
    }
  }

  async function toggleVariantColorStock(product: any, variantId: string) {
    const variants: ColorVariant[] = Array.isArray(product.variants)
      ? product.variants
      : [];
    const updated = variants.map((v) =>
      v.id === variantId ? { ...v, in_stock: !v.in_stock } : v
    );
    const anyInStock = updated.some((v) => v.in_stock);
    const { error } = await supabase
      .from("products")
      .update({ variants: updated, in_stock: anyInStock })
      .eq("id", product.id);
    if (!error && vendor?.id) fetchVendorData(vendor.id);
  }

  async function toggleVariantSizeStock(
    product: any,
    variantId: string,
    sizeLabel: string
  ) {
    const variants: ColorVariant[] = Array.isArray(product.variants)
      ? product.variants
      : [];
    const updated = variants.map((v) => {
      if (v.id !== variantId) return v;
      const newSizes = v.sizes.map((s) =>
        s.size === sizeLabel ? { ...s, in_stock: !s.in_stock } : s
      );
      const anySizeAvailable = newSizes.some((s) => s.in_stock);
      return { ...v, sizes: newSizes, in_stock: anySizeAvailable };
    });
    const anyProductStock = updated.some((v) => v.in_stock);
    const { error } = await supabase
      .from("products")
      .update({ variants: updated, in_stock: anyProductStock })
      .eq("id", product.id);
    if (!error && vendor?.id) fetchVendorData(vendor.id);
  }

  async function saveUpdatedPrice(productId: string) {
    if (!editPrice) return;
    const { error } = await supabase
      .from("products")
      .update({ price: Number(editPrice) })
      .eq("id", productId);

    if (!error && vendor?.id) {
      setEditingId(null);
      fetchVendorData(vendor.id);
    }
  }

  async function deleteProduct(productId: string) {
    if (!confirm(T[lang || "hi"].confirmDelete)) return;
    const { error } = await supabase
      .from("products")
      .update({ is_deleted: true })
      .eq("id", productId);
    if (!error) {
      setProducts((prev: any[]) =>
        prev.map((item) =>
          item.id === productId ? { ...item, is_deleted: true } : item
        )
      );
      showStylishSuccess(
        lang === "hi"
          ? "प्रोडक्ट सफलतापूर्वक डिलीट हो गया!"
          : "Product Moved to Deleted List!"
      );
    }
    if (error) {
      alert("Delete error: " + error.message);
    } else if (vendor?.id) {
      fetchVendorData(vendor.id);
    }
  }

  async function updateOrderStatus(orderId: string, newStatus: string) {
    if (updatingOrderStatus) return;

    const currentOrder =
      orders.find((o: any) => String(o.id) === String(orderId)) || selectedOrder;
    const curNorm = String(currentOrder?.status || "")
      .toLowerCase()
      .trim();
    const targetNorm = newStatus.toLowerCase().trim();

    if (
      curNorm === targetNorm ||
      curNorm === "delivered" ||
      curNorm === "out_for_delivery" ||
      curNorm === "out for delivery" ||
      curNorm === "cancelled" ||
      curNorm === "canceled" ||
      (targetNorm === "packed" &&
        (curNorm === "packed" || curNorm === "dispatched")) ||
      (targetNorm === "dispatched" && curNorm === "dispatched")
    ) {
      return;
    }

    setUpdatingOrderStatus(true);
    const updatePayload: Record<string, any> = {
      status: newStatus,
    };

    const { error } = await supabase
      .from("orders")
      .update(updatePayload)
      .eq("id", orderId);

    setUpdatingOrderStatus(false);

    if (error) {
      alert("Status update error: " + error.message);
      return;
    }

    setOrders((prev: any[]) =>
      prev.map((o: any) =>
        String(o.id) === String(orderId) ? { ...o, ...updatePayload } : o
      )
    );
    setSelectedOrder((prev: any) =>
      prev && String(prev.id) === String(orderId)
        ? { ...prev, ...updatePayload }
        : prev
    );

    if (vendor?.id) {
      await fetchVendorData(vendor.id);
    }
  }

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#0B192C] flex items-center justify-center text-[#D4AF37] font-bold">
        LERWA STORE...
      </div>
    );
  }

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
            <h2 className="text-lg font-extrabold text-[#0B192C]">
              अपनी भाषा चुनें / Select Language
            </h2>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <button
                type="button"
                onClick={() => selectLanguage("hi")}
                className="p-4 rounded-xl border-2 border-[#0B192C] bg-[#0B192C] text-[#D4AF37] font-extrabold text-xl cursor-pointer"
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => selectLanguage("en")}
                className="p-4 rounded-xl border-2 border-[#D4AF37] bg-white text-[#0B192C] font-extrabold text-xl cursor-pointer"
              >
                English
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const text = T[lang];

  if (!vendor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#071120] via-[#0B192C] to-[#13294B] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-[#D4AF37] overflow-hidden">
          <div className="bg-[#0B192C] p-6 text-center border-b border-[#D4AF37]/40 relative">
            <button
              type="button"
              onClick={() => setLang(null)}
              className="absolute top-3 right-3 px-2.5 py-1 rounded bg-white/10 text-[#D4AF37] text-xs font-semibold cursor-pointer"
            >
              {lang === "hi" ? "English" : "हिंदी"}
            </button>
            <BrandLogo size="md" />
            <h1 className="text-2xl font-extrabold text-white tracking-wide mt-3">
              LERWA <span className="text-[#D4AF37]">STORE</span>
            </h1>
            <p className="text-xs text-[#D4AF37] font-semibold mt-1">
              {text.loginTitle}
            </p>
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
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900"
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
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-lg bg-[#0B192C] text-[#D4AF37] font-bold border border-[#D4AF37] cursor-pointer"
            >
              {loggingIn ? text.loggingIn : text.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const baseProductsForTab = products.filter((p: any) =>
    activePopup?.type === "deleted_products"
      ? Boolean(p.is_deleted)
      : !p.is_deleted
  );

  const filteredVendorProducts = baseProductsForTab.filter((p: any) =>
    matchesVendorProductFilter(p, selectedVendorFilter)
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-10">
      {stylishSuccessMsg && (
        <div
          onClick={() => setStylishSuccessMsg(null)}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-gradient-to-br from-[#064e3b] via-[#065f46] to-[#022c22] border-2 border-[#D4AF37] shadow-2xl p-6 text-center text-white transform scale-100"
          >
            <div className="mx-auto mb-3 w-16 h-16 rounded-full bg-[#D4AF37]/20 border-2 border-[#D4AF37] flex items-center justify-center text-3xl shadow-inner">
              ✅
            </div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#FDE68A] font-extrabold mb-1">
              LERWA STORE • SUCCESS
            </p>
            <h3 className="text-xl sm:text-2xl font-black leading-snug tracking-wide text-white drop-shadow mb-5">
              {stylishSuccessMsg}
            </h3>
            <button
              type="button"
              onClick={() => setStylishSuccessMsg(null)}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] text-slate-950 font-black text-base tracking-wide shadow-lg active:scale-95 cursor-pointer"
            >
              {lang === "hi" ? "शानदार! ठीक है" : "Awesome! Got It"}
            </button>
          </div>
        </div>
      )}

      {newOrderToast && (
        <div
          onClick={() => {
            openCategoryPopup(
              "orders",
              lang === "hi" ? "नया ऑर्डर" : "RECENT ORDERS",
              "Pending"
            );
            setNewOrderToast(null);
          }}
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-xl border border-emerald-400 flex items-center justify-between gap-3 cursor-pointer animate-bounce"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🔔</span>
            <div>
              <p className="text-xs font-black uppercase tracking-wider">
                Received New Order • नया ऑर्डर प्राप्त हुआ
              </p>
              <p className="text-xs font-semibold text-emerald-100">
                {newOrderToast}
              </p>
            </div>
          </div>
          <span className="text-xs font-black bg-white/20 px-2 py-1 rounded-lg">
            VIEW
          </span>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-4 py-3 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <div>
              <h1 className="text-sm sm:text-lg font-black tracking-wider text-slate-900 leading-none">
                LERWA <span className="text-amber-600">STORE</span>
              </h1>
              <p className="text-[9px] sm:text-[10px] font-extrabold tracking-[0.2em] text-slate-500 uppercase mt-1">
                VENDOR APP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 relative">
            <button
              type="button"
              onClick={() => selectLanguage(lang === "hi" ? "en" : "hi")}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 cursor-pointer"
            >
              {lang === "hi" ? "English" : "हिंदी"}
            </button>

            {(showNotifMenu || showProfileMenu) && (
              <div
                className="fixed inset-0 z-30"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowNotifMenu(false);
                  setShowProfileMenu(false);
                }}
              />
            )}

            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowNotifMenu(!showNotifMenu);
                  setShowProfileMenu(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
              >
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                {orders.filter((o: any) => !o.status || o.status === "Pending")
                  .length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center shadow">
                    {
                      orders.filter((o: any) => !o.status || o.status === "Pending")
                        .length
                    }
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-black text-slate-800 uppercase">
                      {lang === "hi" ? "सूचनाएँ" : "Notifications"}
                    </span>
                    <button
                      type="button"
                      onClick={toggleSound}
                      title={soundEnabled ? "Sound ON" : "Sound OFF"}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-extrabold cursor-pointer transition ${
                        soundEnabled
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-600 border-rose-200"
                      }`}
                    >
                      <span>{soundEnabled ? "ON" : "OFF"}</span>
                    </button>
                  </div>
                  {orders.filter((o: any) => !o.status || o.status === "Pending")
                    .length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center font-semibold">
                      {lang === "hi"
                        ? "कोई नया पेंडिंग ऑर्डर नहीं है"
                        : "No new pending orders"}
                    </p>
                  ) : (
                    <div className="max-h-60 overflow-y-auto space-y-1.5">
                      {sortOrdersNewestFirst(
                        orders.filter((o: any) => !o.status || o.status === "Pending")
                      ).map((o: any) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => {
                            openCategoryPopup(
                              "orders",
                              lang === "hi" ? "नया ऑर्डर" : "RECENT ORDERS",
                              "Pending"
                            );
                            setShowNotifMenu(false);
                          }}
                          className="w-full text-left p-2 rounded-xl bg-amber-50/70 hover:bg-amber-100 border border-amber-200/70 transition cursor-pointer"
                        >
                          <p className="text-xs font-black text-slate-900 truncate">
                            {o.product_name || "New Order"} (Qty:{" "}
                            {o.quantity || 1})
                          </p>
                          <p className="text-[11px] font-bold text-emerald-700">
                            ₹{o.total_amount} • {o.payment_method || "COD"}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifMenu(false);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-extrabold cursor-pointer shadow-sm"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span>{lang === "hi" ? "प्रोफ़ाइल" : "Profile"}</span>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 space-y-1">
                  <div className="px-3 py-2.5 mb-1.5 rounded-xl bg-amber-50/90 border border-amber-200/80">
                    <p className="text-[10px] font-black uppercase tracking-wider text-amber-800">
                      {lang === "hi" ? "लॉगिन खाता विवरण" : "LOGGED IN ACCOUNT"}
                    </p>
                    <p className="text-xs font-extrabold text-slate-900 truncate mt-0.5">
                      {vendor?.shop_name || vendor?.name || "Lerwa Vendor"}
                    </p>
                    {(vendor?.phone ||
                      vendor?.mobile ||
                      vendor?.whatsapp ||
                      authIdentity.phone) && (
                      <p className="text-[11px] font-bold text-slate-700 mt-1 flex items-center gap-1.5 break-all">
                        <span>📱</span>
                        <span>
                          {vendor?.phone ||
                            vendor?.mobile ||
                            vendor?.whatsapp ||
                            authIdentity.phone}
                        </span>
                      </p>
                    )}
                    {(vendor?.email || authIdentity.email) && (
                      <p className="text-[11px] font-bold text-slate-700 mt-0.5 flex items-center gap-1.5 break-all">
                        <span>✉️</span>
                        <span>{vendor?.email || authIdentity.email}</span>
                      </p>
                    )}
                  </div>
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs font-black text-slate-900 truncate">
                      {vendor.shop_name}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500 truncate">
                      {vendor.owner_name}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowProfileMenu(false);
                      setShowChangePassModal(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center gap-2 cursor-pointer"
                  >
                    <span>🔑</span>
                    <span>
                      {lang === "hi" ? "पासवर्ड बदलें" : "Change Password"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowProfileMenu(false);
                      setShowHelpModal(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center gap-2 cursor-pointer"
                  >
                    <span>❓</span>
                    <span>
                      {lang === "hi" ? "सहायता और सपोर्ट" : "Help & Support"}
                    </span>
                  </button>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowProfileMenu(false);
                        handleLogout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-extrabold text-rose-700 flex items-center gap-2 cursor-pointer"
                    >
                      <span>🚪</span>
                      <span>{text.logout}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {showChangePassModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">
                {lang === "hi" ? "पासवर्ड बदलें" : "Change Password"}
              </h3>
              <button
                type="button"
                onClick={() => setShowChangePassModal(false)}
                className="text-slate-400 hover:text-slate-700 font-black text-base cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleProfilePasswordUpdate} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  {lang === "hi" ? "नया पासवर्ड" : "New Password"}
                </label>
                <input
                  type="password"
                  required
                  value={profileNewPass}
                  onChange={(e) => setProfileNewPass(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  {lang === "hi"
                    ? "नया पासवर्ड दोबारा डालें"
                    : "Confirm New Password"}
                </label>
                <input
                  type="password"
                  required
                  value={profileConfirmPass}
                  onChange={(e) => setProfileConfirmPass(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfilePass}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-amber-300 text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {savingProfilePass
                  ? "Saving..."
                  : lang === "hi"
                  ? "पासवर्ड सेव करें"
                  : "Save Password"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">
                {lang === "hi"
                  ? "Lerwa Store वेंडर सहायता"
                  : "Lerwa Store Vendor Help"}
              </h3>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="text-slate-400 hover:text-slate-700 font-black text-base cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === "hi"
                ? "ऑर्डर पैकिंग, डिलीवरी, या नया प्रोडक्ट जोड़ने में किसी भी मदद के लिए Lerwa Store एडमिन टीम से संपर्क करें।"
                : "For help with order packing, dispatch, or product listing, contact the Lerwa Store admin team."}
            </p>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950 space-y-1">
              <p>Store: Lerwa Store (Madhupur, Deoghar)</p>
              <p>Support Hours: 9:00 AM – 8:00 PM</p>
            </div>
            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              {lang === "hi" ? "बंद करें" : "Close"}
            </button>
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 py-5 space-y-5">
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200/80 rounded-2xl px-4 py-3 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700 block">
              VENDOR
            </span>
            <p className="text-sm sm:text-base font-black text-slate-900">
              {vendor.shop_name}{" "}
              <span className="text-amber-600">•</span> {vendor.owner_name}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-extrabold">
            ● ACTIVE
          </span>
        </div>

        <section className="space-y-2.5">
          <h2 className="text-xs font-black tracking-widest text-slate-500 uppercase px-1">
            {lang === "hi" ? "प्रोडक्ट" : "PRODUCT"}
          </h2>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "add_product",
                  lang === "hi" ? "नया प्रोडक्ट जोड़ें" : "Add New Product"
                )
              }
              className="p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 active:scale-95 border border-emerald-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-lg font-black text-emerald-700 block leading-none">
                +
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-emerald-950 block mt-2">
                {lang === "hi" ? "नया प्रोडक्ट जोड़ें" : "ADD PRODUCT"}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "total_products",
                  lang === "hi" ? "कुल प्रोडक्ट" : "Total Products"
                )
              }
              className="p-3.5 rounded-2xl bg-sky-50 hover:bg-sky-100 active:scale-95 border border-sky-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-lg sm:text-xl font-black text-sky-900 block leading-none">
                {products.filter((p: any) => !p.is_deleted).length}
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-sky-950 block mt-2">
                {lang === "hi" ? "कुल प्रोडक्ट" : "TOTAL PRODUCT"}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "deleted_products",
                  lang === "hi" ? "डिलीट प्रोडक्ट" : "Deleted Products"
                )
              }
              className="p-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100 active:scale-95 border border-rose-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-lg sm:text-xl font-black text-rose-800 block leading-none">
                {products.filter((p: any) => p.is_deleted).length}
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-rose-950 block mt-2">
                {lang === "hi" ? "डिलीट प्रोडक्ट" : "DELETED PRODUCT"}
              </span>
            </button>
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xs font-black tracking-widest text-slate-500 uppercase px-1">
            {lang === "hi" ? "ऑर्डर" : "ORDER"}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "orders",
                  lang === "hi" ? "नया ऑर्डर" : "RECENT ORDERS",
                  "Pending"
                )
              }
              className="p-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 active:scale-95 border border-amber-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xl font-black text-amber-800 block leading-none">
                {
                  orders.filter((o: any) => !o.status || o.status === "Pending")
                    .length
                }
              </span>
              <span className="text-[11px] font-extrabold text-amber-950 block mt-2">
                {lang === "hi" ? "नया ऑर्डर" : "RECENT ORDER"}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "orders",
                  lang === "hi" ? "पैक किया ऑर्डर" : "PACKED ORDERS",
                  "Packed"
                )
              }
              className="p-3.5 rounded-2xl bg-blue-50 hover:bg-blue-100 active:scale-95 border border-blue-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xl font-black text-blue-800 block leading-none">
                {orders.filter((o: any) => o.status === "Packed").length}
              </span>
              <span className="text-[11px] font-extrabold text-blue-950 block mt-2">
                {lang === "hi" ? "पैक किया ऑर्डर" : "PACKED ORDER"}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "orders",
                  lang === "hi" ? "भेजा गया ऑर्डर" : "DISPATCHED ORDERS",
                  "Dispatched"
                )
              }
              className="p-3.5 rounded-2xl bg-purple-50 hover:bg-purple-100 active:scale-95 border border-purple-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xl font-black text-purple-800 block leading-none">
                {
                  orders.filter((o: any) =>
                    isDispatchedOrOutForDelivery(o.status)
                  ).length
                }
              </span>
              <span className="text-[11px] font-extrabold text-purple-950 block mt-2">
                {lang === "hi" ? "भेजा गया ऑर्डर" : "DISPATCHED ORDER"}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "orders",
                  lang === "hi" ? "डिलीवर ऑर्डर" : "DELIVERED ORDERS",
                  "Delivered"
                )
              }
              className="p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 active:scale-95 border border-emerald-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xl font-black text-emerald-800 block leading-none">
                {
                  orders.filter((o: any) => isOrderDelivered(o.status)).length
                }
              </span>
              <span className="text-[11px] font-extrabold text-emerald-950 block mt-2">
                {lang === "hi" ? "डिलीवर ऑर्डर" : "DELIVERED ORDER"}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "orders",
                  lang === "hi" ? "रद्द ऑर्डर" : "CANCELLED ORDERS",
                  "Cancelled"
                )
              }
              className="p-3.5 rounded-2xl bg-red-50 hover:bg-red-100 active:scale-95 border border-red-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xl font-black text-red-700 block leading-none">
                {
                  orders.filter((o: any) =>
                    String(o.status || "")
                      .toLowerCase()
                      .includes("cancel")
                  ).length
                }
              </span>
              <span className="text-[11px] font-extrabold text-red-950 block mt-2">
                {lang === "hi" ? "रद्द ऑर्डर" : "CANCELLED ORDER"}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "orders",
                  lang === "hi" ? "वापसी ऑर्डर" : "RETURN ORDERS",
                  "Return"
                )
              }
              className="p-3.5 rounded-2xl bg-orange-50 hover:bg-orange-100 active:scale-95 border border-orange-200 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xl font-black text-orange-800 block leading-none">
                {orders.filter((o: any) => o.status === "Return").length}
              </span>
              <span className="text-[11px] font-extrabold text-orange-950 block mt-2">
                {lang === "hi" ? "वापसी ऑर्डर" : "RETURN ORDER"}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                openCategoryPopup(
                  "orders",
                  lang === "hi" ? "एक्सचेंज ऑर्डर" : "EXCHANGE ORDERS",
                  "Exchange"
                )
              }
              className="p-3.5 rounded-2xl bg-yellow-50 hover:bg-yellow-100 active:scale-95 border border-yellow-300 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xl font-black text-yellow-800 block leading-none">
                {orders.filter((o: any) => o.status === "Exchange").length}
              </span>
              <span className="text-[11px] font-extrabold text-yellow-950 block mt-2">
                {lang === "hi" ? "एक्सचेंज ऑर्डर" : "EXCHANGE ORDER"}
              </span>
            </button>
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xs font-black tracking-widest text-slate-500 uppercase px-1">
            {lang === "hi" ? "पेमेंट (भुगतान)" : "PAYMENT"}
          </h2>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between select-none pointer-events-none">
            <div>
              <p className="text-sm font-black text-slate-800">
                {lang === "hi"
                  ? "वेंडर भुगतान और सेटलमेंट"
                  : "VENDOR PAYOUT & SETTLEMENT"}
              </p>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Payment settlement details will appear here soon
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[11px] font-extrabold border border-slate-200">
              COMING SOON
            </span>
          </div>
        </section>

        {activePopup && (
          <div className="fixed inset-0 z-40 bg-slate-50 overflow-y-auto">
            <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 shadow-xs">
              <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActivePopup(null);
                    setShowAddForm(false);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-amber-300 text-xs font-extrabold cursor-pointer shadow-xs"
                >
                  <span>←</span>
                  <span>{lang === "hi" ? "वापस डैशबोर्ड" : "Back"}</span>
                </button>
                <h2 className="text-xs sm:text-sm font-black tracking-wide text-slate-900 uppercase truncate">
                  {activePopup.title}
                </h2>
                <div className="w-12" />
              </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 py-5 pb-24 space-y-5">
              {showAddForm && (
                <div className="bg-white rounded-2xl shadow-lg border-2 border-[#D4AF37] overflow-hidden">
                  <div className="bg-[#0B192C] px-4 py-3 text-[#D4AF37] font-bold text-sm">
                    {text.formHeader}
                  </div>

                  <form onSubmit={handleAddProduct} className="p-4 sm:p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                              {text.catLabel}
                            </label>
                            <select
                              value={mainCategory}
                              onChange={(e) =>
                                handleMainCategoryChange(
                                  e.target.value as MainCategory
                                )
                              }
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold bg-white"
                            >
                              <option value="Mens">Mens (मेन्स)</option>
                              <option value="Women">Women (वूमेंस)</option>
                              <option value="Kids">Kids (किड्स - Boys / Girls)</option>
                              <option value="Home">Home (होम / घरेलू सामान)</option>
                              <option value="Winter">Winter (अलग विंटर सेक्शन)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                              {text.subCatLabel}
                            </label>
                            <select
                              value={subCategory}
                              onChange={(e) => setSubCategory(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold bg-white"
                            >
                              {activeSubList.map((sc) => (
                                <option key={sc.value} value={sc.value}>
                                  {lang === "hi" ? sc.labelHi : sc.labelEn}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {mainCategory === "Kids" && (
                          <div className="pt-2 border-t border-slate-200">
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                              {text.kidsGenderLabel}
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              {(["Boys", "Girls"] as KidsGender[]).map((g) => (
                                <button
                                  key={g}
                                  type="button"
                                  onClick={() => handleKidsGenderChange(g)}
                                  className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                                    kidsGender === g
                                      ? "bg-[#0B192C] text-[#D4AF37] border-[#0B192C]"
                                      : "bg-white text-slate-700 border-slate-300"
                                  }`}
                                >
                                  {g === "Boys"
                                    ? lang === "hi"
                                      ? "👦 Boys (लड़के)"
                                      : "👦 Boys"
                                    : lang === "hi"
                                    ? "👧 Girls (लड़कियाँ)"
                                    : "👧 Girls"}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                          {text.nameLabel}
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={text.namePh}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-2.5">
                        <label className="block text-[11px] font-extrabold text-slate-700">
                          {lang === "hi"
                            ? "दाम सेट करने का तरीका चुनें *"
                            : "Select Pricing Mode *"}
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: "single", hi: "एक ही दाम", en: "Same Price" },
                            { id: "color", hi: "कलर के हिसाब से", en: "By Color" },
                            { id: "size", hi: "साइज के हिसाब से", en: "By Size" },
                          ].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setPricingMode(m.id as any)}
                              className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold border transition cursor-pointer ${
                                pricingMode === m.id
                                  ? "bg-[#0B192C] text-white border-[#0B192C]"
                                  : "bg-white text-slate-700 border-slate-300"
                              }`}
                            >
                              {lang === "hi" ? m.hi : m.en}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border-2 border-amber-300 bg-amber-50/40 space-y-4">
                      {pricingMode === "single" && (
                        <div className="p-3 rounded-xl bg-white border border-amber-300 shadow-2xs space-y-2.5">
                          <div>
                            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                              {text.mrpLabel}
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={mrp}
                              onChange={(e) => setMrp(e.target.value)}
                              placeholder={text.mrpPh}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                              {text.priceLabel}
                            </label>
                            <input
                              type="number"
                              required={pricingMode === "single"}
                              min="1"
                              value={price}
                              onChange={(e) => setPrice(e.target.value)}
                              placeholder={text.pricePh}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#0B192C]">
                            {text.variantSectionTitle}
                          </h3>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {isFreeSizeCategory
                              ? text.variantHintFreeSize
                              : text.variantHintSized}
                          </p>
                        </div>
                        {draftVariants.length < 6 && (
                          <button
                            type="button"
                            onClick={addDraftVariant}
                            className="px-3 py-1.5 rounded-lg bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold cursor-pointer"
                          >
                            {text.addVariantBtn}
                          </button>
                        )}
                      </div>

                      <div className="space-y-3">
                        {draftVariants.map((dv, idx) => {
                          const rows: SizeRowItem[] =
                            Array.isArray(dv.sizeRows) && dv.sizeRows.length > 0
                              ? dv.sizeRows
                              : [
                                  {
                                    id: `${dv.id}_r0`,
                                    size: "",
                                    mrp: "",
                                    price: "",
                                    stock: "1",
                                  },
                                ];

                          return (
                            <div
                              key={dv.id}
                              className="p-3.5 rounded-xl bg-white border border-slate-300 shadow-2xs space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-extrabold text-[#0B192C] bg-amber-100 px-2.5 py-0.5 rounded-full">
                                  Color Variant #{idx + 1}{" "}
                                  {idx === 0 ? "(Main)" : ""}
                                </span>
                                {draftVariants.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeDraftVariant(dv.id)}
                                    className="text-xs font-bold text-red-600 cursor-pointer"
                                  >
                                    ✕ Remove
                                  </button>
                                )}
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    {lang === "hi"
                                      ? `इस रंग की फ़ोटो चुनें (अधिकतम 4 फ़ोटो) * (${dv.files.length}/4)`
                                      : `Photos for this Color (Max 4) * (${dv.files.length}/4)`}
                                  </label>
                                  <div className="space-y-2">
                                    {dv.previews.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5">
                                        {dv.previews.map((prevUrl, pIdx) => (
                                          <div
                                            key={pIdx}
                                            className="relative w-12 h-14 rounded-lg overflow-hidden border border-slate-300 bg-white"
                                          >
                                            <img
                                              src={prevUrl}
                                              alt="preview"
                                              className="w-full h-full object-cover"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const nf = dv.files.filter(
                                                  (_, x) => x !== pIdx
                                                );
                                                const np = dv.previews.filter(
                                                  (_, x) => x !== pIdx
                                                );
                                                updateDraftVariant(dv.id, {
                                                  files: nf,
                                                  previews: np,
                                                });
                                              }}
                                              className="absolute top-0 right-0 bg-red-600 text-white text-[9px] w-4 h-4 flex items-center justify-center font-bold cursor-pointer"
                                            >
                                              ✕
                                            </button>
                                            {pIdx === 0 && (
                                              <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[8px] text-amber-300 text-center font-bold">
                                                Main
                                              </span>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                    {dv.files.length < 4 && (
                                      <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        required={dv.files.length === 0}
                                        onChange={(e) => {
                                          const picked = Array.from(
                                            e.target.files || []
                                          );
                                          if (picked.length === 0) return;
                                          const combinedFiles = [
                                            ...dv.files,
                                            ...picked,
                                          ].slice(0, 4);
                                          const combinedPreviews = [
                                            ...dv.previews,
                                            ...picked.map((f) =>
                                              URL.createObjectURL(f)
                                            ),
                                          ].slice(0, 4);
                                          updateDraftVariant(dv.id, {
                                            files: combinedFiles,
                                            previews: combinedPreviews,
                                          });
                                          e.target.value = "";
                                        }}
                                        className="block w-full text-[11px] text-slate-700 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-[#0B192C] file:text-[#D4AF37] cursor-pointer"
                                      />
                                    )}
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    {text.colorNameLabel}
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={dv.colorName}
                                    onChange={(e) =>
                                      updateDraftVariant(dv.id, {
                                        colorName: e.target.value,
                                      })
                                    }
                                    placeholder={text.colorNamePh}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                                  />
                                  <div className="mt-2">
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                      {lang === "hi"
                                        ? "स्टॉक पीस (Stock Quantity) *"
                                        : "Stock Quantity (Pieces) *"}
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={dv.stockQty ?? "1"}
                                      onChange={(e) =>
                                        updateDraftVariant(dv.id, {
                                          stockQty: e.target.value,
                                        })
                                      }
                                      placeholder="जैसे: 5"
                                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold"
                                    />
                                  </div>
                                </div>

                                {!isFreeSizeCategory && pricingMode !== "size" ? (
                                  <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                      {text.sizesInputLabel}
                                    </label>
                                    <input
                                      type="text"
                                      required
                                      value={dv.sizesStr}
                                      onChange={(e) =>
                                        updateDraftVariant(dv.id, {
                                          sizesStr: e.target.value,
                                        })
                                      }
                                      placeholder={text.sizesInputPh}
                                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                                    />
                                  </div>
                                ) : (
                                  <div className="text-xs font-bold text-emerald-700 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                                    ✓ Free Size (बिना साइज़ के सीधे रंग चुनकर ऑर्डर होगा)
                                  </div>
                                )}
                              </div>

                              {pricingMode === "color" && (
                                <div className="pt-2.5 border-t border-slate-200 space-y-2.5">
                                  <div>
                                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                                      {text.mrpLabel}
                                    </label>
                                    <input
                                      type="number"
                                      min="1"
                                      value={dv.variantMrp ?? ""}
                                      onChange={(e) =>
                                        updateDraftVariant(dv.id, {
                                          variantMrp: e.target.value,
                                        })
                                      }
                                      placeholder={text.mrpPh}
                                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                                      {text.priceLabel}
                                    </label>
                                    <input
                                      type="number"
                                      required={pricingMode === "color"}
                                      min="1"
                                      value={dv.variantPrice ?? ""}
                                      onChange={(e) =>
                                        updateDraftVariant(dv.id, {
                                          variantPrice: e.target.value,
                                        })
                                      }
                                      placeholder={text.pricePh}
                                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold"
                                    />
                                  </div>
                                </div>
                              )}

                              {pricingMode === "size" && (
                                <div className="pt-2.5 border-t border-slate-200 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-extrabold text-slate-800">
                                      {lang === "hi"
                                        ? "साइज | MRP | सेलिंग प्राइस | स्टॉक"
                                        : "Size | MRP | Price | Stock"}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => addVariantSizeRow(dv.id)}
                                      aria-label="Add Size Row"
                                      className="w-7 h-7 rounded-lg bg-[#0B192C] text-[#D4AF37] font-black text-base flex items-center justify-center cursor-pointer shadow-xs"
                                    >
                                      +
                                    </button>
                                  </div>

                                  <div className="space-y-2">
                                    {rows.map((r) => (
                                      <div
                                        key={r.id}
                                        className="grid grid-cols-12 gap-1.5 items-center"
                                      >
                                        <div className="col-span-3">
                                          <input
                                            type="text"
                                            required={pricingMode === "size"}
                                            value={r.size}
                                            onChange={(e) =>
                                              updateVariantSizeRow(
                                                dv.id,
                                                r.id,
                                                "size",
                                                e.target.value
                                              )
                                            }
                                            placeholder={
                                              lang === "hi" ? "साइज" : "Size"
                                            }
                                            className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                                          />
                                        </div>
                                        <div className="col-span-3">
                                          <input
                                            type="number"
                                            min="1"
                                            value={r.mrp}
                                            onChange={(e) =>
                                              updateVariantSizeRow(
                                                dv.id,
                                                r.id,
                                                "mrp",
                                                e.target.value
                                              )
                                            }
                                            placeholder="MRP"
                                            className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                                          />
                                        </div>
                                        <div className="col-span-2">
                                          <input
                                            type="number"
                                            required={pricingMode === "size"}
                                            min="1"
                                            value={r.price}
                                            onChange={(e) =>
                                              updateVariantSizeRow(
                                                dv.id,
                                                r.id,
                                                "price",
                                                e.target.value
                                              )
                                            }
                                            placeholder={
                                              lang === "hi" ? "प्राइस" : "Price"
                                            }
                                            className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                                          />
                                        </div>
                                        <div className="col-span-2">
                                          <input
                                            type="number"
                                            min="0"
                                            value={r.stock ?? "1"}
                                            onChange={(e) =>
                                              updateVariantSizeRow(
                                                dv.id,
                                                r.id,
                                                "stock",
                                                e.target.value
                                              )
                                            }
                                            placeholder="Stock"
                                            className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900"
                                          />
                                        </div>
                                        <div className="col-span-2 flex justify-end">
                                          {rows.length > 1 && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                removeVariantSizeRow(dv.id, r.id)
                                              }
                                              className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-extrabold cursor-pointer"
                                            >
                                              ✕
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 rounded-xl bg-[#0B192C] text-[#D4AF37] border border-[#D4AF37] font-extrabold text-sm shadow-md cursor-pointer"
                    >
                      {loading ? text.publishing : text.publishBtn}
                    </button>
                  </form>
                </div>
              )}

              {activeTab === "products" && activePopup?.type !== "add_product" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-[#0B192C]">
                      {text.addedListTitle}
                    </h2>
                    <span className="text-xs font-extrabold text-slate-500">
                      {filteredVendorProducts.length} / {baseProductsForTab.length}
                    </span>
                  </div>

                  {/* कैटेगरी व Out of Stock फ़िल्टर पट्टी */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {VENDOR_PRODUCT_FILTERS.map((f) => {
                      const active = selectedVendorFilter === f.key;
                      const count = baseProductsForTab.filter((item) =>
                        matchesVendorProductFilter(item, f.key)
                      ).length;

                      return (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => setSelectedVendorFilter(f.key)}
                          className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition cursor-pointer ${
                            active
                              ? f.key === "Out of Stock"
                                ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                                : "bg-[#0B192C] text-[#D4AF37] border-[#0B192C] shadow-xs"
                              : f.key === "Out of Stock"
                              ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                              : "bg-white text-slate-700 border-slate-200 hover:border-[#0B192C]"
                          }`}
                        >
                          {lang === "hi" ? f.hi : f.en} ({count})
                        </button>
                      );
                    })}
                  </div>

                  {filteredVendorProducts.length === 0 ? (
                    <div className="bg-white rounded-xl p-8 text-center text-slate-500 text-sm border border-slate-200 space-y-2.5">
                      <p>
                        {baseProductsForTab.length === 0
                          ? text.noProducts
                          : lang === "hi"
                          ? "इस कैटेगरी फ़िल्टर में कोई प्रोडक्ट नहीं है।"
                          : "No products in this category filter."}
                      </p>
                      {selectedVendorFilter !== "All" && (
                        <button
                          type="button"
                          onClick={() => setSelectedVendorFilter("All")}
                          className="px-3.5 py-1.5 rounded-xl bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold cursor-pointer"
                        >
                          ← {lang === "hi" ? "सभी प्रोडक्ट देखें" : "Show All Products"}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {filteredVendorProducts.map((p) => {
                        const variants: ColorVariant[] = Array.isArray(
                          p.variants
                        )
                          ? p.variants
                          : [];
                        const pSub =
                          p?.variant_pricing?.subCategory || p.category;
                        const isFree = FREE_SIZE_CATEGORIES.includes(pSub);

                        return (
                          <div
                            key={p.id}
                            className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3"
                          >
                            <div className="flex gap-4">
                              <button
                                type="button"
                                onClick={() =>
                                  openProductPhotoZoom(
                                    p,
                                    p.image_url || "/logo.jpg",
                                    variants[0]?.color_name || p.color,
                                    variants[0]?.images
                                  )
                                }
                                title={
                                  lang === "hi"
                                    ? "बड़ी फ़ोटो देखने के लिए क्लिक करें"
                                    : "Click to view full-size photo"
                                }
                                className="relative w-20 h-24 rounded-lg overflow-hidden border border-slate-300 flex-shrink-0 group cursor-pointer bg-white"
                              >
                                <img
                                  src={p.image_url || "/logo.jpg"}
                                  alt={p.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition"
                                />
                                <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                  🔍
                                </span>
                              </button>

                              <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="font-bold text-slate-900 text-sm">
                                    {p.name}
                                  </h3>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold flex-shrink-0 ${
                                      p.in_stock
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-red-100 text-red-700"
                                    }`}
                                  >
                                    {p.in_stock
                                      ? text.inStock
                                      : text.outOfStock}
                                  </span>
                                </div>

                                <p className="text-xs text-slate-500">
                                  {p.category}
                                  {p?.variant_pricing?.subCategory
                                    ? ` • ${p.variant_pricing.subCategory}`
                                    : ""}
                                </p>

                                {editingId === p.id ? (
                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <input
                                      type="number"
                                      value={editPrice}
                                      onChange={(e) =>
                                        setEditPrice(e.target.value)
                                      }
                                      className="w-24 px-2 py-1 text-xs border border-slate-300 rounded"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => saveUpdatedPrice(p.id)}
                                      className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                      {text.savePrice}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingId(null)}
                                      className="px-2.5 py-1 rounded bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                                    >
                                      {text.cancel}
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="text-base font-extrabold text-emerald-700">
                                      ₹{p.price}
                                    </span>
                                  </div>
                                )}

                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => toggleStock(p.id, p.in_stock)}
                                    className="px-2.5 py-1 rounded-md border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
                                  >
                                    {p.in_stock
                                      ? text.outOfStock
                                      : text.inStock}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(p.id);
                                      setEditPrice(String(p.price));
                                    }}
                                    className="px-2.5 py-1 rounded-md border border-[#0B192C] text-xs font-bold text-[#0B192C] cursor-pointer"
                                  >
                                    {text.editPrice}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteProduct(p.id)}
                                    className="px-2.5 py-1 rounded-md bg-red-50 text-red-600 text-xs font-bold cursor-pointer"
                                  >
                                    {text.deleteBtn}
                                  </button>
                                </div>
                              </div>
                            </div>

                            {variants.length > 0 && (
                              <div className="pt-2 border-t border-slate-200 space-y-2">
                                <p className="text-[11px] font-extrabold text-slate-600 uppercase">
                                  {lang === "hi"
                                    ? "रंग और साइज़ स्टॉक कंट्रोल (फ़ोटो पर क्लिक करके बड़ा देखें):"
                                    : "Color & Size Stock Control (Tap photo for full size):"}
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  {variants.map((v) => (
                                    <div
                                      key={v.id}
                                      className={`p-2.5 rounded-xl border flex items-start gap-2.5 ${
                                        v.in_stock
                                          ? "bg-slate-50 border-slate-200"
                                          : "bg-red-50/60 border-red-200 opacity-75"
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        onClick={() =>
                                          openProductPhotoZoom(
                                            p,
                                            v.image_url,
                                            v.color_name,
                                            v.images
                                          )
                                        }
                                        title={
                                          lang === "hi"
                                            ? "बड़ी फ़ोटो देखें"
                                            : "View full photo"
                                        }
                                        className="relative w-11 h-14 rounded overflow-hidden border border-slate-300 flex-shrink-0 cursor-pointer group bg-white"
                                      >
                                        <img
                                          src={v.image_url}
                                          alt={v.color_name}
                                          className="w-full h-full object-cover group-hover:scale-105 transition"
                                        />
                                        <span className="absolute bottom-0 right-0 bg-black/70 text-white text-[8px] px-1 rounded-tl">
                                          🔍
                                        </span>
                                      </button>
                                      <div className="flex-1 min-w-0 space-y-1.5">
                                        <div className="flex items-center justify-between gap-1">
                                          <span className="text-xs font-extrabold text-slate-900 truncate">
                                            {v.color_name}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              toggleVariantColorStock(p, v.id)
                                            }
                                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold cursor-pointer ${
                                              v.in_stock
                                                ? "bg-emerald-600 text-white"
                                                : "bg-red-600 text-white"
                                            }`}
                                          >
                                            <span
                                              className="inline-flex items-center gap-1.5"
                                              onClick={(e) =>
                                                e.stopPropagation()
                                              }
                                            >
                                              <span
                                                onClick={() =>
                                                  updateVariantQty(
                                                    p,
                                                    v.id,
                                                    -1
                                                  )
                                                }
                                                className="px-1.5 bg-black/25 rounded font-black"
                                              >
                                                -
                                              </span>
                                              <span>
                                                {v.in_stock
                                                  ? `In Stock (${
                                                      typeof v.stock ===
                                                      "number"
                                                        ? v.stock
                                                        : 1
                                                    })`
                                                  : "Out of Stock (0)"}
                                              </span>
                                              <span
                                                onClick={() =>
                                                  updateVariantQty(p, v.id, 1)
                                                }
                                                className="px-1.5 bg-black/25 rounded font-black"
                                              >
                                                +
                                              </span>
                                            </span>
                                          </button>
                                        </div>

                                        {!isFree &&
                                          Array.isArray(v.sizes) && (
                                            <div className="flex flex-wrap gap-1">
                                              {getVendorDisplaySizes(
                                                p,
                                                v
                                              ).map((s: any) => (
                                                <button
                                                  key={s.size}
                                                  type="button"
                                                  onClick={() =>
                                                    toggleVariantSizeStock(
                                                      p,
                                                      v.id,
                                                      s.size
                                                    )
                                                  }
                                                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold border cursor-pointer ${
                                                    s.in_stock && v.in_stock
                                                      ? "bg-white text-slate-900 border-slate-400"
                                                      : "bg-slate-100 text-slate-400 border-dashed border-slate-300 line-through"
                                                  }`}
                                                >
                                                  {s.size}
                                                </button>
                                              ))}
                                            </div>
                                          )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "orders" && (
                <div className="space-y-3">
                  <h2 className="text-base font-extrabold text-[#0B192C]">
                    {text.ordersTitle}
                  </h2>

                  {orders.length === 0 ? (
                    <div className="bg-white rounded-xl p-8 text-center text-slate-500 text-sm border border-slate-200">
                      {text.noOrders}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {sortOrdersNewestFirst(
                        orders.filter((o: any) => {
                          if (!activePopup?.orderStatus) return true;
                          const st = String(o.status || "").trim();
                          if (activePopup.orderStatus === "Pending") {
                            const low = st.toLowerCase();
                            return (
                              !low ||
                              low === "pending" ||
                              low === "confirmed" ||
                              low === "accepted" ||
                              low === "packed" ||
                              low === "new" ||
                              low === "order placed" ||
                              low === "placed"
                            );
                          }
                          if (activePopup.orderStatus === "Dispatched") {
                            return isDispatchedOrOutForDelivery(st);
                          }
                          if (activePopup.orderStatus === "Delivered") {
                            return isOrderDelivered(st);
                          }
                          if (activePopup.orderStatus === "Cancelled") {
                            return st.toLowerCase().includes("cancel");
                          }
                          return st === activePopup.orderStatus;
                        })
                      ).map((order) => {
                        const meta = getOrderMeta(order);
                        const shortId = `LS-${String(order.id)
                          .slice(0, 6)
                          .toUpperCase()}`;
                        const stLower = String(order.status || "")
                          .toLowerCase()
                          .trim();
                        const isPendingOrder =
                          stLower === "" ||
                          stLower === "pending" ||
                          stLower === "new" ||
                          stLower === "order placed" ||
                          stLower === "placed";
                        const isBusy = actionOrderId === String(order.id);
                        const orderDateLabel = order.created_at
                          ? new Date(order.created_at).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "";

                        return (
                          <div
                            key={order.id}
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowBillPreview(false);
                              if (typeof window !== "undefined") {
                                window.history.pushState(
                                  { lerwaOrderModal: true },
                                  ""
                                );
                              }
                            }}
                            className="bg-white rounded-2xl shadow-sm hover:shadow-md border-2 border-slate-200 hover:border-[#D4AF37] p-4 transition cursor-pointer"
                          >
                            <div className="flex items-start gap-3.5">
                              <img
                                src={meta.photo}
                                alt={
                                  order.product_name ||
                                  order.products?.name ||
                                  "Product"
                                }
                                className="w-20 h-24 rounded-xl object-contain border-2 border-[#D4AF37] bg-white flex-shrink-0"
                              />

                              <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-extrabold text-slate-400">
                                    #{shortId} {orderDateLabel ? `• 📅 ${orderDateLabel}` : ""}
                                  </span>
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-950">
                                    {order.status || "Pending"}
                                  </span>
                                </div>

                                <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                                  {order.product_name ||
                                    order.products?.name ||
                                    "Product"}{" "}
                                  <span className="text-amber-700">
                                    (Qty: {order.quantity})
                                  </span>
                                </h3>

                                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                  <span className="px-2.5 py-1 rounded-lg bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold">
                                    🎨 कलर: {meta.color}
                                  </span>
                                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-950 text-xs font-extrabold border border-emerald-300">
                                    📏 साइज़: {meta.size}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between pt-1">
                                  <span className="text-sm font-extrabold text-emerald-700">
                                    ₹{order.total_amount} •{" "}
                                    {order.payment_method || "COD"}
                                  </span>
                                  <span className="text-xs font-extrabold text-[#0B192C] underline">
                                    {text.viewOrderBtn}
                                  </span>
                                </div>

                                {(isPendingOrder ||
                                  stLower === "confirmed" ||
                                  stLower === "accepted") && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center gap-2 pt-2.5 mt-1 border-t border-slate-100"
                                  >
                                    {isPendingOrder && (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleAcceptOrder(order);
                                        }}
                                        className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer shadow-xs"
                                      >
                                        {isBusy
                                          ? "..."
                                          : lang === "hi"
                                          ? "✓ Accept (स्वीकार करें)"
                                          : "✓ Accept"}
                                      </button>
                                    )}
                                    {isPendingOrder && (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleCancelOutOfStock(order);
                                        }}
                                        className="flex-1 py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-700 border border-red-200 text-xs font-extrabold cursor-pointer shadow-xs"
                                      >
                                        {isBusy
                                          ? "..."
                                          : lang === "hi"
                                          ? "✕ Cancel (Out of Stock)"
                                          : "✕ Cancel (Out of Stock)"}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* फ़ुल-साइज़ प्रोडक्ट फ़ोटो प्रीव्यू (स्टोर रूम पहचान के लिए) */}
      {zoomPhotoModal && (
        <div
          onClick={() => setZoomPhotoModal(null)}
          className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border-2 border-[#D4AF37] space-y-3 p-4"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                  {zoomPhotoModal.category}
                </p>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {zoomPhotoModal.productName}
                </h3>
                <p className="text-xs font-bold text-slate-600 mt-0.5">
                  🎨 {zoomPhotoModal.colorName}{" "}
                  {zoomPhotoModal.price ? `• ₹${zoomPhotoModal.price}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomPhotoModal(null)}
                className="w-8 h-8 rounded-full bg-slate-900 text-amber-300 font-extrabold text-sm flex items-center justify-center flex-shrink-0 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="relative h-[420px] sm:h-[480px] rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center">
              <img
                src={
                  zoomPhotoModal.images[zoomPhotoModal.activeIdx] || "/logo.jpg"
                }
                alt={zoomPhotoModal.productName}
                className="w-full h-full object-contain bg-white"
              />
              {zoomPhotoModal.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomPhotoModal((prev) =>
                        prev
                          ? {
                              ...prev,
                              activeIdx:
                                prev.activeIdx === 0
                                  ? prev.images.length - 1
                                  : prev.activeIdx - 1,
                            }
                          : null
                      )
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 text-slate-900 font-extrabold shadow-md flex items-center justify-center cursor-pointer"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomPhotoModal((prev) =>
                        prev
                          ? {
                              ...prev,
                              activeIdx:
                                prev.activeIdx === prev.images.length - 1
                                  ? 0
                                  : prev.activeIdx + 1,
                            }
                          : null
                      )
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 text-slate-900 font-extrabold shadow-md flex items-center justify-center cursor-pointer"
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {zoomPhotoModal.images.length > 1 && (
              <div className="flex items-center justify-center gap-2 pt-1">
                {zoomPhotoModal.images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setZoomPhotoModal((prev) =>
                        prev ? { ...prev, activeIdx: idx } : null
                      )
                    }
                    className={`w-12 h-14 rounded-lg overflow-hidden border-2 bg-white cursor-pointer ${
                      zoomPhotoModal.activeIdx === idx
                        ? "border-[#0B192C] ring-2 ring-[#D4AF37]"
                        : "border-slate-200 opacity-70"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Angle ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {selectedOrder &&
        (() => {
          const meta = getOrderMeta(selectedOrder);
          const shortOrderId = `LS-${String(selectedOrder.id)
            .slice(0, 8)
            .toUpperCase()}`;
          const orderDate = selectedOrder.created_at
            ? new Date(selectedOrder.created_at).toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "";

          const stNorm = String(selectedOrder.status || "")
            .toLowerCase()
            .trim();
          const isOrderAccepted =
            stNorm === "confirmed" ||
            stNorm === "accepted" ||
            stNorm === "packed" ||
            stNorm === "dispatched" ||
            stNorm === "out_for_delivery" ||
            stNorm === "out for delivery" ||
            stNorm === "delivered";

          const isPackedLocked =
            !isOrderAccepted ||
            updatingOrderStatus ||
            (stNorm !== "confirmed" && stNorm !== "accepted");

          const isDispatchedLocked =
            !isOrderAccepted ||
            updatingOrderStatus ||
            (stNorm !== "confirmed" &&
              stNorm !== "accepted" &&
              stNorm !== "packed");

          return (
            <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
              <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto shadow-2xl border-2 border-[#D4AF37]">
                <div className="bg-[#0B192C] text-white px-5 py-3.5 flex items-center justify-between sticky top-0 z-10">
                  <div>
                    <span className="text-xs text-[#D4AF37] font-bold">
                      Order ID: {shortOrderId}
                    </span>
                    <h3 className="text-base font-extrabold">
                      {lang === "hi"
                        ? "ऑर्डर विवरण और शिपिंग बिल"
                        : "Order Details & Shipping Bill"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrder(null);
                      setShowBillPreview(false);
                    }}
                    className="w-8 h-8 rounded-full bg-white/15 text-white font-extrabold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-300 flex gap-3.5 items-center">
                    <img
                      src={meta.photo}
                      alt="Selected Variant"
                      className="w-20 h-24 rounded-xl object-contain bg-white border-2 border-[#0B192C] flex-shrink-0"
                    />
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500">
                        {orderDate}
                      </p>
                      <h4 className="text-base font-extrabold text-slate-900">
                        {selectedOrder.product_name ||
                          selectedOrder.products?.name ||
                          "Product"}{" "}
                        (x{selectedOrder.quantity})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold">
                          🎨 Color: {meta.color}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-xs font-extrabold">
                          📏 Size: {meta.size}
                        </span>
                      </div>
                      <p className="text-sm font-extrabold text-emerald-800">
                        कुल राशि: ₹{selectedOrder.total_amount} (
                        {selectedOrder.payment_method || "COD"})
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                    <div className="text-[11px] font-extrabold uppercase text-slate-500">
                      👤{" "}
                      {lang === "hi"
                        ? "ग्राहक की जानकारी (Customer Details)"
                        : "Customer Details"}
                    </div>
                    <p className="text-sm font-extrabold text-slate-900">
                      {selectedOrder.customer_name}
                    </p>
                    <p className="font-bold text-slate-800">
                      📞 मोबाइल: +91 {selectedOrder.customer_phone}
                    </p>
                    <p className="text-slate-700 leading-relaxed">
                      📍 पता: {meta.cleanAddress} —{" "}
                      <strong>Pincode: {selectedOrder.pincode}</strong>
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowBillPreview(!showBillPreview)}
                        className="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#0B192C] border border-amber-400 text-xs font-extrabold cursor-pointer"
                      >
                        🧾 {showBillPreview ? "बिल छुपाएँ" : "बिल / लेबल देखें"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintShippingLabel(selectedOrder)}
                        className="py-2.5 px-3 rounded-xl bg-[#0B192C] hover:bg-[#13294B] text-[#D4AF37] border border-[#D4AF37] text-xs font-extrabold cursor-pointer shadow-sm"
                      >
                        🖨️ प्रिंट / PDF बिल निकालें
                      </button>
                    </div>

                    {showBillPreview && (
                      <div className="p-4 rounded-xl border-2 border-slate-900 bg-white space-y-2.5 text-xs shadow-inner">
                        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
                          <div>
                            <div className="text-base font-black tracking-wide text-slate-900">
                              LERWA STORE
                            </div>
                            <div className="text-[10px] text-slate-600">
                              Invoice & Shipping Label • {shortOrderId}
                            </div>
                          </div>
                          <span className="px-2.5 py-1 border-2 border-slate-900 font-black text-xs">
                            {(selectedOrder.payment_method || "COD").includes(
                              "COD"
                            )
                              ? `COD: ₹${selectedOrder.total_amount}`
                              : "PREPAID"}
                          </span>
                        </div>

                        <div className="border-b border-dashed border-slate-400 pb-2 space-y-0.5">
                          <div className="text-[10px] font-extrabold uppercase text-slate-500">
                            Deliver To:
                          </div>
                          <div className="font-extrabold text-sm">
                            {selectedOrder.customer_name}
                          </div>
                          <div>Mobile: +91 {selectedOrder.customer_phone}</div>
                          <div>
                            {meta.cleanAddress} —{" "}
                            <strong>PIN: {selectedOrder.pincode}</strong>
                          </div>
                        </div>

                        <div className="border-b border-dashed border-slate-400 pb-2">
                          <div className="text-[10px] font-extrabold uppercase text-slate-500">
                            Sold By:
                          </div>
                          <div className="font-bold">{vendor?.shop_name}</div>
                        </div>

                        <table className="w-full border-collapse border border-slate-800 text-[11px]">
                          <thead>
                            <tr className="bg-slate-100">
                              <th className="border border-slate-800 p-1.5 text-left">
                                Product
                              </th>
                              <th className="border border-slate-800 p-1.5 text-left">
                                Color / Size
                              </th>
                              <th className="border border-slate-800 p-1.5 text-center">
                                Qty
                              </th>
                              <th className="border border-slate-800 p-1.5 text-right">
                                Total
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="border border-slate-800 p-1.5 font-bold">
                                {selectedOrder.product_name ||
                                  selectedOrder.products?.name ||
                                  "Product"}
                              </td>
                              <td className="border border-slate-800 p-1.5">
                                {meta.color} / <strong>{meta.size}</strong>
                              </td>
                              <td className="border border-slate-800 p-1.5 text-center">
                                {selectedOrder.quantity}
                              </td>
                              <td className="border border-slate-800 p-1.5 text-right font-extrabold">
                                ₹{selectedOrder.total_amount}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        <div className="mt-3 pt-2.5 border-t border-dashed border-slate-400 flex items-center justify-between gap-3 bg-slate-50 p-2 rounded-lg">
                          <div className="text-left">
                            <div className="text-[10px] font-black uppercase tracking-wider text-slate-900">
                              Lerwa Delivery Secure QR
                            </div>
                            <div className="text-[9px] text-slate-600 mt-0.5">
                              Unique Order Verification Code (Only scans inside
                              Lerwa Delivery App)
                            </div>
                          </div>
                          <img
                            src={getSecureDeliveryQrUrl(selectedOrder)}
                            alt="Secure QR"
                            className="w-16 h-16 border border-slate-900 rounded bg-white p-0.5 flex-shrink-0"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(selectedOrder.id, "Packed")}
                      disabled={isPackedLocked}
                      aria-disabled={isPackedLocked}
                      className={`flex-1 py-2.5 rounded-xl text-white text-xs font-extrabold transition ${
                        isPackedLocked
                          ? "bg-slate-400 opacity-50 cursor-not-allowed pointer-events-none"
                          : "bg-amber-500 hover:bg-amber-600 cursor-pointer"
                      }`}
                    >
                      {stNorm === "packed" || isPackedLocked
                        ? `✓ ${text.markPacked}`
                        : text.markPacked}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateOrderStatus(selectedOrder.id, "Dispatched")
                      }
                      disabled={isDispatchedLocked}
                      aria-disabled={isDispatchedLocked}
                      className={`flex-1 py-2.5 rounded-xl text-white text-xs font-extrabold transition ${
                        isDispatchedLocked
                          ? "bg-slate-400 opacity-50 cursor-not-allowed pointer-events-none"
                          : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                      }`}
                    >
                      {stNorm === "dispatched" || isDispatchedLocked
                        ? `✓ ${text.markDispatched}`
                        : text.markDispatched}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}