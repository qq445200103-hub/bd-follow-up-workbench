export type ProductSeed = {
  id: string
  merchantName: string
  brand: string
  productName: string
  category: string
  salePrice: number | null
  commissionRate: number
  negotiableCommission: boolean
  stock: number | null
  shipFrom: string | null
  shippingProvider: string | null
  sellingPoints: string
  recommendedCreatorTypes: string
  productUrl: string | null
  status: "active" | "paused"
}

const adidasCommon = {
  merchantName: "阿迪达斯抖音授权店铺",
  brand: "阿迪达斯",
  category: "运动配件",
  salePrice: null,
  commissionRate: 2000,
  negotiableCommission: true,
  stock: null,
  shipFrom: null,
  shippingProvider: null,
  sellingPoints: "主推商品可谈更高佣金；短视频和直播均可；数据表现好时商家可投流。",
  recommendedCreatorTypes: "健身、运动、户外、穿搭、生活方式",
  productUrl: null,
  status: "active" as const,
}

export const PRODUCT_SEEDS: ProductSeed[] = [
  { ...adidasCommon, id: "prod_adidas_gloves", productName: "健身手套" },
  { ...adidasCommon, id: "prod_adidas_wrist", productName: "护腕" },
  { ...adidasCommon, id: "prod_adidas_headband", productName: "运动发带" },
  { ...adidasCommon, id: "prod_adidas_buff", productName: "魔术头巾" },
  {
    id: "prod_xianxing_avocado_6",
    merchantName: "闪鲜猩球",
    brand: "闪鲜猩球",
    productName: "秘鲁树上熟即食牛油果 6颗装（160-180g/颗）",
    category: "轻食 / 低卡 / 减脂食品",
    salePrice: 7990,
    commissionRate: 2500,
    negotiableCommission: false,
    stock: null,
    shipFrom: null,
    shippingProvider: "顺丰",
    sellingPoints: "秘鲁树上熟即食牛油果；6颗装；160-180g/颗；保质期5天。",
    recommendedCreatorTypes: "轻食、减脂、健身、美食、早餐、生活方式",
    productUrl: null,
    status: "paused",
  },
]
