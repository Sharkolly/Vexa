import React, { useState, useMemo } from "react";
import { useQueryProduct } from "../../lib/useQuery";
import { Link, useParams } from "react-router-dom";
import {
  Search,
  Share2,
  CheckCircle2,
  Check,
  ArrowUpDown,
  PhoneCall,
  ShieldCheck,
  X,
  PackageOpen,
  Sparkles,
} from "lucide-react";
import { format } from "date-fns";
import type { AllProductType } from "../../types/product.types";
import AddToCart from "../../components/ui/AddToCart";

const VENDOR_FALLBACK = {
  slug: "fexa-vendor",
  name: "FEXA Store",
  isVerified: true,
  banner:
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1400",
};

type VendorDetailsAndProduct = {
  vendor: {
    _id: string;
    accountName: string;
    email: string;
    phoneNumber: string;
    profileImage: string;
    businessName: string;
    category: string;
    createdAt: string;
    businessDescription: string;
  };
  product: AllProductType[];
};

const VendorProduct: React.FC = () => {
  const { id, businessName } = useParams<{
    id: string;
    businessName: string;
  }>();

  const { data, isLoading } = useQueryProduct(`/vendor/${id}/${businessName}`);

  const adminDetailsAndProduct: VendorDetailsAndProduct | null =
    data?.data || null;

  const vendor = adminDetailsAndProduct?.vendor;
  const products = adminDetailsAndProduct?.product ?? [];

  const resolveImage = (
    img: string | File | null | undefined,
    fallback: string,
  ) =>
    typeof img === "string" && img.trim().length > 0
      ? img
      : img instanceof File
        ? URL.createObjectURL(img)
        : fallback;

  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubCategory, setSelectedSubCategory] = useState("All");
  const [sortBy, setSortBy] = useState("popular");

  const formatMonthYear = (dateInput: string, formatStyle = "MMMM yyyy") => {
    if (!dateInput) return "";
    try {
      return format(new Date(dateInput), formatStyle);
    } catch {
      return "";
    }
  };

  const displayBusinessName =
    vendor?.businessName ||
    (businessName ? decodeURIComponent(businessName).replace(/-/g, " ") : "") ||
    VENDOR_FALLBACK.name;

  const currentStoreUrl = `${window.location.origin}/vendor/${id || VENDOR_FALLBACK.slug}/${
    businessName ||
    displayBusinessName.replace(/\s+/g, "-").toLowerCase()
  }`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentStoreUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Dynamic subcategory pills derived from vendor's actual products
  const subCategories = useMemo(() => {
    const unique = new Set<string>();
    products.forEach((p) => {
      if (p?.subCategory && p.subCategory.trim()) {
        unique.add(p.subCategory.trim());
      }
    });
    return ["All", ...Array.from(unique)];
  }, [products]);

  // Working Search + SubCategory Filter + Sort
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((item) => {
      const matchesCategory =
        selectedSubCategory === "All" ||
        item?.subCategory?.toLowerCase() === selectedSubCategory.toLowerCase();

      if (!matchesCategory) return false;
      if (!query) return true;

      const nameMatch = item?.name?.toLowerCase().includes(query);
      const subCatMatch = item?.subCategory?.toLowerCase().includes(query);
      const catMatch = item?.category?.toLowerCase().includes(query);
      const descMatch =
        "description" in item &&
        typeof item.description === "string" &&
        item.description.toLowerCase().includes(query);

      return Boolean(nameMatch || subCatMatch || catMatch || descMatch);
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-low":
        sorted.sort((a, b) => (Number(a?.price) || 0) - (Number(b?.price) || 0));
        break;
      case "price-high":
        sorted.sort((a, b) => (Number(b?.price) || 0) - (Number(a?.price) || 0));
        break;
      case "newest":
        sorted.sort(
          (a, b) =>
            new Date((b as { createdAt?: string | number })?.createdAt || 0).getTime() -
            new Date((a as { createdAt?: string | number })?.createdAt || 0).getTime(),
        );
        break;
      default:
        break;
    }

    return sorted;
  }, [products, searchQuery, selectedSubCategory, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 pb-24">
      {/* --- MODERN HERO BANNER --- */}
      <div className="relative w-full h-52 sm:h-68 lg:h-80 bg-emerald-950 overflow-hidden">
        <img
          src={VENDOR_FALLBACK.banner}
          alt={displayBusinessName}
          className="w-full h-full object-cover opacity-55 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-emerald-950/45 to-transparent" />
      </div>

      {/* --- MAIN CONTAINER --- */}
      <div className="w-[92%] max-w-7xl mx-auto">
        {/* --- GLASS-ACCENTED VENDOR PROFILE CARD --- */}
        <div className="relative -mt-20 sm:-mt-24 mb-8">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-900/5 border border-slate-200/80 flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
            {/* Avatar & Store Bio */}
            <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center min-w-0">
              <div className="relative shrink-0">
                <div className="w-22 h-22 sm:w-26 sm:h-26 rounded-2xl bg-slate-50 ring-4 ring-white shadow-md border-2 border-emerald-600/30 flex items-center justify-center overflow-hidden p-3">
                  <img
                    src={resolveImage(
                      vendor?.profileImage,
                      "/images/fexa-dark-logo.svg",
                    )}
                    alt={displayBusinessName}
                    className="w-full h-full object-contain"
                  />
                </div>
                {VENDOR_FALLBACK.isVerified && (
                  <div
                    className="absolute -bottom-1.5 -right-1.5 bg-emerald-600 text-white p-1.5 rounded-full ring-2 ring-white shadow-sm"
                    title="Verified FEXA Vendor"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 capitalize tracking-tight">
                    {displayBusinessName}
                  </h1>
                  {VENDOR_FALLBACK.isVerified && (
                    <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200/80">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Verified Vendor
                    </span>
                  )}
                </div>

                {vendor?.businessDescription && (
                  <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                    {vendor.businessDescription}
                  </p>
                )}

                {vendor?.category && (
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg capitalize">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      {vendor.category}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all shadow-2xs active:scale-95 cursor-pointer ${
                  copied
                    ? "bg-slate-900 text-white"
                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Share Store</span>
                  </>
                )}
              </button>

              {vendor?.phoneNumber && (
                <Link
                  to={`tel:${vendor.phoneNumber}`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-semibold text-sm shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Contact Vendor</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* --- STORE METRICS STRIP --- */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-8">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <p className="text-[11px] sm:text-xs text-slate-500 font-semibold uppercase tracking-wider">
              Catalog Size
            </p>
            <p className="text-lg sm:text-2xl font-extrabold text-slate-900 mt-1">
              {isLoading ? "—" : products.length}
            </p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <p className="text-[11px] sm:text-xs text-slate-500 font-semibold uppercase tracking-wider">
              Member Since
            </p>
            <p className="text-lg sm:text-2xl font-extrabold text-slate-900 mt-1">
              {vendor?.createdAt ? formatMonthYear(vendor.createdAt) : "—"}
            </p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200/70 bg-emerald-50/30 shadow-2xs">
            <p className="text-[11px] sm:text-xs text-emerald-700 font-semibold uppercase tracking-wider">
              Fulfillment Rate
            </p>
            <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 mt-1">
              99.4%
            </p>
          </div>
        </div>

        {/* --- SEARCH, SUBCATEGORY & SORT TOOLBAR --- */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 mb-8 shadow-2xs space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input with Clear Button */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder={`Search products in ${displayBusinessName}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-900 placeholder:text-slate-400 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 rounded-full hover:bg-slate-200/70 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Result Count & Sort Dropdown */}
            <div className="flex items-center justify-between md:justify-end gap-4">
              <span className="text-xs font-medium text-slate-500">
                Showing{" "}
                <strong className="text-slate-900">
                  {filteredProducts.length}
                </strong>{" "}
                {filteredProducts.length === 1 ? "product" : "products"}
              </span>

              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <ArrowUpDown className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="popular">Most Popular</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Subcategory Filter Pills */}
          {subCategories.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-0.5">
              {subCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedSubCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer capitalize ${
                    selectedSubCategory === cat
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* --- PRODUCT GRID --- */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 rounded-2xl border border-slate-200 bg-white animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 px-6 py-16 text-center shadow-2xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <PackageOpen className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              No matching products found
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {searchQuery
                ? `No items matched "${searchQuery}" in ${displayBusinessName}.`
                : "This vendor hasn't listed any products in this category yet."}
            </p>
            {(searchQuery || selectedSubCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedSubCategory("All");
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {filteredProducts.map((item: AllProductType) => {
              const productPath = `/products/${item.category?.toLowerCase()}/${item.subCategory}/${item.slug}/${item._id}`;

              return (
                <div
                  key={item?._id}
                  className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs hover:shadow-lg hover:border-emerald-200 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Product Image */}
                    <div className="relative bg-slate-100 aspect-square overflow-hidden">
                      <Link to={productPath}>
                        <img
                          src={resolveImage(item?.images?.[0], "")}
                          alt={item?.name || "Product"}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      </Link>
                    </div>

                    {/* Product Metadata */}
                    <div className="p-5 pb-3">
                      {item?.subCategory && (
                        <Link
                          to={productPath}
                          className="inline-block text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md uppercase tracking-wider mb-2 hover:bg-emerald-100 transition-colors"
                        >
                          {item.subCategory}
                        </Link>
                      )}

                      <Link to={productPath}>
                        <h3 className="font-bold text-slate-900 text-base line-clamp-2 min-h-[2.75rem] leading-snug group-hover:text-emerald-700 transition-colors">
                          {item?.name}
                        </h3>
                      </Link>
                    </div>
                  </div>

                  {/* Price & Add to Cart */}
                  <div className="px-5 pb-5 pt-0">
                    <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          Price
                        </p>
                        <p className="text-lg sm:text-xl font-extrabold text-emerald-700 tracking-tight">
                          ₦{Number(item?.price || 0).toLocaleString("en-NG")}
                        </p>
                      </div>

                      <AddToCart
                        quantity={item?.quantity}
                        _id={item?._id ?? ""}
                        subCategory={item?.subCategory ?? ""}
                        category={item?.category}
                        price={item?.price}
                        image={resolveImage(item?.images?.[0], "")}
                        name={item?.name}
                        slug={item?.slug}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorProduct;