"use server"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { newId, numberValue, textValue } from "@/lib/bd/form"

function values(form: FormData) {
  const merchantName = textValue(form, "merchant_name"), brand = textValue(form, "brand"), productName = textValue(form, "product_name"), category = textValue(form, "category")
  if (!merchantName || !brand || !productName || !category) throw new Error("商家、品牌、产品名称和类目不能为空")
  const saleYuan = numberValue(form, "sale_price"), commissionPercent = numberValue(form, "commission_rate") ?? 0
  return { merchantName, brand, productName, category, salePrice: saleYuan == null ? null : Math.round(saleYuan * 100), commissionRate: Math.round(commissionPercent * 100), negotiableCommission: form.get("negotiable_commission") === "on", stock: numberValue(form, "stock"), shipFrom: textValue(form, "ship_from"), shippingProvider: textValue(form, "shipping_provider"), sellingPoints: textValue(form, "selling_points"), recommendedCreatorTypes: textValue(form, "recommended_creator_types"), productUrl: textValue(form, "product_url"), status: textValue(form, "status") || "active", updatedAt: new Date().toISOString() }
}

export async function createProduct(form: FormData) { const timestamp = new Date().toISOString(); await db.insert(products).values({ id: newId("prod"), ...values(form), createdAt: timestamp }); revalidatePath("/products") }
export async function updateProduct(form: FormData) { const id = textValue(form, "id"); if (!id) throw new Error("缺少产品 ID"); await db.update(products).set(values(form)).where(eq(products.id, id)); revalidatePath("/products") }
