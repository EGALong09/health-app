import request from "@/utils/request";
import type { Product } from "@/api/model/productModel";

export const shopApi = {
  /**
   * 获取商品列表
   * @param keyword 可选的搜索关键词
   */
  async getProducts(keyword?: string): Promise<Product[]> {
    return request.get("/products/list", {
      params: keyword ? { keyword } : {},
    }) as unknown as Product[];
  },
};
