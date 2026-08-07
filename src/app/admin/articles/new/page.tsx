import ArticleEditor from "@/components/article-editor";

export const metadata = { title: "مقال جديد", robots: { index: false, follow: false } };

export default function NewArticlePage() {
  return <ArticleEditor />;
}
