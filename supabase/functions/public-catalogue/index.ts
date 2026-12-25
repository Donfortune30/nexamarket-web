import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Cache-Control": "public, max-age=5, s-maxage=5, stale-while-revalidate=5", ...extra },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "GET") return json({ message: "Method not allowed." }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    const legacySecret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const secretKey = secretKeysRaw
      ? (JSON.parse(secretKeysRaw) as Record<string, string>).default
      : legacySecret;

    if (!supabaseUrl || !secretKey) {
      console.error("Catalogue function is missing its Supabase server configuration.");
      return json({ message: "Catalogue is temporarily unavailable." }, 503, { "Retry-After": "15" });
    }

    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const params = new URL(request.url).searchParams;
    const productId = (params.get("id") ?? "").trim();
    const displaySection = (params.get("displaySection") ?? "").trim().toUpperCase();
    const allowedDisplaySections = ["STANDARD", "NEW_ARRIVAL", "SPECIAL_OFFER"];
    if (displaySection && !allowedDisplaySections.includes(displaySection)) {
      return json({ message: "Invalid product display section." }, 400);
    }
    const publishedAt = new Date().toISOString().slice(0, -1);

    const select = "id,name,slug,description,price,currency,stock,images,createdAt,publishAt,displaySection,vendor:Vendor!Product_vendorId_fkey!inner(id,name,slug),category:Category!Product_categoryId_fkey(id,name,slug)";
    let query = supabase
      .from("Product")
      .select(select)
      .eq("status", "ACTIVE")
      .eq("vendor.status", "APPROVED");

    if (productId) {
      if (productId.length > 128) return json({ message: "Invalid product ID." }, 400);
      query = query.or(`publishAt.is.null,publishAt.lte.${publishedAt}`);
      const { data, error } = await query.eq("id", productId).maybeSingle();
      if (error) {
        console.error("Public product detail query failed:", error.code, error.message);
        return json({ message: "Catalogue is temporarily unavailable." }, 503, { "Retry-After": "15" });
      }
      if (!data) return json({ message: "Product not found." }, 404);
      return json({ item: data });
    }

    const pageValue = Number(params.get("page") ?? 1);
    const limitValue = Number(params.get("limit") ?? 20);
    const page = Number.isInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 100000) : 1;
    const limit = Number.isInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 50) : 20;
    const offset = (page - 1) * limit;
    const search = (params.get("q") ?? "").trim().slice(0, 100);
    const category = (params.get("category") ?? "").trim().slice(0, 80);
    const sort = params.get("sort") ?? "newest";
    const minPriceRaw = (params.get("minPrice") ?? "").trim();
    const maxPriceRaw = (params.get("maxPrice") ?? "").trim();
    const minPrice = minPriceRaw ? Number(minPriceRaw) : null;
    const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : null;
    const inStockOnly = params.get("inStockOnly") ?? "false";

    if (!["newest", "price_asc", "price_desc"].includes(sort)) return json({ message: "Invalid product sort order." }, 400);
    if (minPriceRaw && (!Number.isFinite(minPrice) || minPrice! < 0)) return json({ message: "Minimum price must be a valid non-negative amount." }, 400);
    if (maxPriceRaw && (!Number.isFinite(maxPrice) || maxPrice! < 0)) return json({ message: "Maximum price must be a valid non-negative amount." }, 400);
    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) return json({ message: "Minimum price cannot exceed maximum price." }, 400);
    if (!["true", "false"].includes(inStockOnly)) return json({ message: "Invalid in-stock filter." }, 400);

    if (category) query = query.eq("category.slug", category);
    if (displaySection) query = query.eq("displaySection", displaySection);
    if (minPrice !== null) query = query.gte("price", minPrice);
    if (maxPrice !== null) query = query.lte("price", maxPrice);
    if (inStockOnly === "true") query = query.gt("stock", 0);
    if (search) {
      const safeSearch = search.replace(/[,%()]/g, " ").replace(/\s+/g, " ").trim();
      if (safeSearch) {
        const searchFilter = `or(name.ilike.%${safeSearch}%,description.ilike.%${safeSearch}%)`;
        query = query.or(`and(publishAt.is.null,${searchFilter}),and(publishAt.lte.${publishedAt},${searchFilter})`);
      } else {
        query = query.or(`publishAt.is.null,publishAt.lte.${publishedAt}`);
      }
    } else {
      query = query.or(`publishAt.is.null,publishAt.lte.${publishedAt}`);
    }
    if (sort === "price_asc") query = query.order("price", { ascending: true });
    else if (sort === "price_desc") query = query.order("price", { ascending: false });
    else query = query.order("createdAt", { ascending: false });

    const { data, error, count } = await query.range(offset, offset + limit - 1);
    if (error) {
      console.error("Public catalogue database query failed:", error.code, error.message);
      return json({ message: "Catalogue is temporarily unavailable." }, 503, { "Retry-After": "15" });
    }
    return json({ items: data ?? [], page, limit, total: count ?? 0, pages: Math.ceil((count ?? 0) / limit) });
  } catch (error) {
    console.error("Public catalogue handler failed:", error instanceof Error ? error.message : "Unknown error");
    return json({ message: "Catalogue is temporarily unavailable." }, 503, { "Retry-After": "15" });
  }
});
