import request from "@/utils/request";
import type { Article } from "@/api/model/articleModel";

export const newsApi = {
  /**
   * 获取推荐文章（轮播图用）
   * @param count 需要获取的推荐文章数量
   */
  async getRecommendArticles(count: number = 3): Promise<Article[]> {
    return request.get("/articles/recommend", {
      params: { count },
    }) as unknown as Article[];
  },

  /**
   * 分页获取文章列表
   * @param page 页码（从 1 开始）
   * @param size 每页条数
   */
  async getArticles(page: number, size: number): Promise<Article[]> {
    return request.get("/articles/list", {
      params: { page, size },
    }) as unknown as Article[];
  },

  /**
   * 获取文章详情
   * @param id 文章 ID
   */
  async getArticleDetail(id: number): Promise<Article> {
    return request.get(`/articles/${id}`) as unknown as Article;
  },
};
