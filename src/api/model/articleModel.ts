// 文章接口 (对应 articles 表)
export interface Article {
  id: number;
  title: string;
  summary: string; // 文章摘要
  content: string; // Markdown 正文
  cover: string; // 封面图 URL
  loveNum: number; // 喜欢数
  isRecommend: boolean; // 是否推荐（用于轮播图展示）
}
