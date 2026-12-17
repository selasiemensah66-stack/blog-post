import { Modal, Table, Button } from "flowbite-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { HiOutlineExclamationCircle } from "react-icons/hi";
import { apiGet, apiDelete } from "../lib/api.js";

export default function DashPosts() {
  const { currentUser } = useSelector((state) => state.user);
  const [userPosts, setUserPosts] = useState([]);
  const [showMore, setShowMore] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [postIdToDelete, setPostIdToDelete] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPosts = async () => {
    if (!currentUser?.isAdmin) return;
    setLoading(true);
    try {
      const data = await apiGet("/api/post/getposts?limit=50");
      setUserPosts(data.posts || []);
      setShowMore(false);
    } catch (e) {
      console.log("DashPosts:", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, [currentUser?._id, currentUser?.isAdmin]);

  const handleDeletePost = async () => {
    setShowModal(false);
    try {
      await apiDelete(`/api/post/deletepost/${postIdToDelete}/${currentUser._id}`);
      setUserPosts((prev) => prev.filter((p) => (p.postId || p._id) !== postIdToDelete));
    } catch (e) {
      console.log("Delete failed:", e.message);
    }
  };

  return (
    <div className="table-auto overflow-x-scroll md:mx-auto p-3">
      {loading ? (
        <p>Loading posts...</p>
      ) : userPosts.length === 0 ? (
        <p>No posts yet.</p>
      ) : (
        <>
          <Table hoverable className="shadow-md">
            <Table.Head>
              <Table.HeadCell>Date created</Table.HeadCell>
              <Table.HeadCell>Post image</Table.HeadCell>
              <Table.HeadCell>Post title</Table.HeadCell>
              <Table.HeadCell>Category</Table.HeadCell>
              <Table.HeadCell>Delete</Table.HeadCell>
              <Table.HeadCell>Edit</Table.HeadCell>
            </Table.Head>
            <Table.Body className="divide-y">
              {userPosts.map((post) => {
                const pid = post.postId || post._id;
                return (
                  <Table.Row key={pid} className="bg-white dark:border-gray-700 dark:bg-gray-800">
                    <Table.Cell>{post.createdAt ? new Date(post.createdAt).toLocaleDateString() : "-"}</Table.Cell>
                    <Table.Cell>
                      <Link to={`/post/${post.slug}`}>
                        <img src={post.image} alt={post.title} className="w-20 h-10 object-cover bg-gray-500" />
                      </Link>
                    </Table.Cell>
                    <Table.Cell>
                      <Link className="font-medium text-gray-900 dark:text-white" to={`/post/${post.slug}`}>{post.title}</Link>
                    </Table.Cell>
                    <Table.Cell>{post.category}</Table.Cell>
                    <Table.Cell>
                      <span onClick={() => { setShowModal(true); setPostIdToDelete(pid); }} className="font-medium text-red-500 hover:underline cursor-pointer">Delete</span>
                    </Table.Cell>
                    <Table.Cell>
                      <Link className="text-teal-500 hover:underline" to={`/update-post/${pid}`}>Edit</Link>
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table>
        </>
      )}

      <Modal show={showModal} onClose={() => setShowModal(false)} popup size="md">
        <Modal.Header />
        <Modal.Body>
          <div className="text-center">
            <HiOutlineExclamationCircle className="h-14 w-14 text-gray-400 dark:text-gray-200 mb-4 mx-auto" />
            <h3 className="mb-5 text-lg text-gray-500 dark:text-gray-400">Are you sure you want to delete this post?</h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={handleDeletePost}>Yes, I&apos;m sure</Button>
              <Button color="gray" onClick={() => setShowModal(false)}>No, cancel</Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}