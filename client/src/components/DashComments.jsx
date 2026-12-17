import { Modal, Table, Button } from 'flowbite-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { HiOutlineExclamationCircle } from 'react-icons/hi';
import { apiGet, apiDelete } from '../lib/api.js';

export default function DashComments() {
  const { currentUser } = useSelector((state) => state.user);
  const [comments, setComments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);

  const load = async () => {
    if (!currentUser?.isAdmin) return;
    try {
      const data = await apiGet('/api/comment/getcomments?limit=50');
      setComments(data.comments || []);
    } catch (e) {
      console.log(e.message);
    }
  };

  useEffect(() => { load(); }, [currentUser?.userId, currentUser?.isAdmin]);

  const handleDeleteComment = async () => {
    setShowModal(false);
    try {
      await apiDelete(`/api/comment/deleteComment/${commentToDelete.commentId}?postId=${commentToDelete.postId}`);
      setComments((prev) => prev.filter((c) => c.commentId !== commentToDelete.commentId));
    } catch (e) {
      console.log(e.message);
    }
  };

  return (
    <div className='table-auto overflow-x-scroll md:mx-auto p-3'>
      {currentUser?.isAdmin && comments.length > 0 ? (
        <Table hoverable className='shadow-md'>
          <Table.Head>
            <Table.HeadCell>Date updated</Table.HeadCell>
            <Table.HeadCell>Comment content</Table.HeadCell>
            <Table.HeadCell>Likes</Table.HeadCell>
            <Table.HeadCell>PostId</Table.HeadCell>
            <Table.HeadCell>UserId</Table.HeadCell>
            <Table.HeadCell>Delete</Table.HeadCell>
          </Table.Head>
          <Table.Body className='divide-y'>
            {comments.map((comment) => (
              <Table.Row key={comment.commentId} className='bg-white dark:border-gray-700 dark:bg-gray-800'>
                <Table.Cell>{new Date(comment.updatedAt || comment.createdAt).toLocaleDateString()}</Table.Cell>
                <Table.Cell>{comment.content}</Table.Cell>
                <Table.Cell>{comment.numberOfLikes}</Table.Cell>
                <Table.Cell>{comment.postId}</Table.Cell>
                <Table.Cell>{comment.userId}</Table.Cell>
                <Table.Cell>
                  <span onClick={() => { setShowModal(true); setCommentToDelete(comment); }}
                    className='font-medium text-red-500 hover:underline cursor-pointer'>Delete</span>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      ) : (
        <p>You have no comments yet!</p>
      )}
      <Modal show={showModal} onClose={() => setShowModal(false)} popup size='md'>
        <Modal.Header />
        <Modal.Body>
          <div className='text-center'>
            <HiOutlineExclamationCircle className='h-14 w-14 text-gray-400 dark:text-gray-200 mb-4 mx-auto' />
            <h3 className='mb-5 text-lg text-gray-500 dark:text-gray-400'>Are you sure you want to delete this comment?</h3>
            <div className='flex justify-center gap-4'>
              <Button color='failure' onClick={handleDeleteComment}>Yes, I&apos;m sure</Button>
              <Button color='gray' onClick={() => setShowModal(false)}>No, cancel</Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}