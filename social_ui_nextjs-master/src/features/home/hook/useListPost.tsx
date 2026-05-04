import { postApi } from "@apis/index";
import { useEffect, useState } from "react";
import { IDataPost } from "src/interface/post";

export function useListPost(params?: { authorId?: string; tagId?: string }) {
  const [post, setPost] = useState<IDataPost[]>([]);
  const [loading, setLoading] = useState(false);

  const getPosts = async () => {
    setLoading(true);
    try {
      const res = await postApi.getlist(params);
      setPost(res || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPosts();
  }, [params?.authorId, params?.tagId]);

  return { post, loading, setPost };
}
