import { Button, Spinner } from "flowbite-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import CommentSection from "../components/CommentSection";
import PostCard from "../components/PostCard";
import { apiGet } from "../lib/api.js";

export default function PostPage() {
  const { postSlug } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [post, setPost] = useState(null);
  const [recentPosts, setRecentPosts] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const data = await apiGet(`/api/post/getposts?slug=${postSlug}`);
        setPost(data.posts?.[0] || null);
        setError(!data.posts?.[0]);
      } catch (e) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [postSlug]);

  useEffect(() => {
    apiGet("/api/post/getposts?limit=3")
      .then((d) => setRecentPosts(d.posts || []))
      .catch(() => {});
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Spinner size="xl" /></div>;
  if (error || !post) return <div className="p-6 text-center">Post not found.</div>;

  return (
    <main className="flex flex-col max-w-6xl min-h-screen p-3 mx-auto text-slate-900">
      <h1 className="max-w-2xl p-3 mx-auto mt-10 font-serif text-3xl text-center text-purple-500 lg:text-4xl">{post.title}</h1>
      <Link to={`/search?category=${post.category}`} className="self-center mt-5">
        <Button pill size="xs" className="transition-all border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-white">{post.category}</Button>
      </Link>
      <img src={post.image} alt={post.title} className="mt-10 p-3 max-h-[600px] w-full object-cover rounded-xl shadow-lg border border-slate-300" />
      <div className="flex justify-between w-full max-w-2xl p-3 mx-auto text-xs text-gray-600 border-b border-slate-800">
        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
        <span className="italic">{(post.content.length / 1000).toFixed(0)} mins read</span>
      </div>
      <div className="w-full max-w-2xl p-3 mx-auto leading-relaxed text-gray-500 post-content" dangerouslySetInnerHTML={{ __html: post.content }} />
      <CommentSection postId={post.postId || post._id} />
      {recentPosts && recentPosts.length > 0 && (
        <div className="flex flex-col items-center justify-center mb-5">
          <h1 className="mt-5 text-xl font-semibold text-transparent bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text">Recent Articles</h1>
          <div className="flex flex-wrap justify-center gap-5 mt-5">
            {recentPosts.map((p) => <PostCard key={p.postId || p._id} post={p} />)}
          </div>
        </div>
      )}
    </main>
  );
}