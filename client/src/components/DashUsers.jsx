import { Modal, Table, Button } from 'flowbite-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { HiOutlineExclamationCircle } from 'react-icons/hi';
import { FaCheck, FaTimes } from 'react-icons/fa';
import { apiGet, apiDelete } from '../lib/api.js';

export default function DashUsers() {
  const { currentUser } = useSelector((state) => state.user);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [userIdToDelete, setUserIdToDelete] = useState('');

  const load = async () => {
    if (!currentUser?.isAdmin) return;
    try {
      const data = await apiGet('/api/user/getusers?limit=50');
      setUsers(data.users || []);
    } catch (e) {
      console.log(e.message);
    }
  };

  useEffect(() => { load(); }, [currentUser?.userId, currentUser?.isAdmin]);

  const handleDeleteUser = async () => {
    try {
      await apiDelete(`/api/user/delete/${userIdToDelete}`);
      setUsers((prev) => prev.filter((u) => (u.UserId || u.userId) !== userIdToDelete));
      setShowModal(false);
    } catch (e) {
      console.log(e.message);
    }
  };

  return (
    <div className='table-auto overflow-x-scroll md:mx-auto p-3'>
      {currentUser?.isAdmin && users.length > 0 ? (
        <Table hoverable className='shadow-md'>
          <Table.Head>
            <Table.HeadCell>Date created</Table.HeadCell>
            <Table.HeadCell>User image</Table.HeadCell>
            <Table.HeadCell>Username</Table.HeadCell>
            <Table.HeadCell>Email</Table.HeadCell>
            <Table.HeadCell>Admin</Table.HeadCell>
            <Table.HeadCell>Delete</Table.HeadCell>
          </Table.Head>
          <Table.Body className='divide-y'>
            {users.map((user) => {
              const uid = user.UserId || user.userId || user._id;
              return (
                <Table.Row key={uid} className='bg-white dark:border-gray-700 dark:bg-gray-800'>
                  <Table.Cell>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</Table.Cell>
                  <Table.Cell>
                    <img src={user.profilePicture} alt={user.username} className='w-10 h-10 object-cover bg-gray-500 rounded-full' />
                  </Table.Cell>
                  <Table.Cell>{user.username}</Table.Cell>
                  <Table.Cell>{user.email}</Table.Cell>
                  <Table.Cell>{user.isAdmin ? <FaCheck className='text-green-500' /> : <FaTimes className='text-red-500' />}</Table.Cell>
                  <Table.Cell>
                    <span onClick={() => { setShowModal(true); setUserIdToDelete(uid); }}
                      className='font-medium text-red-500 hover:underline cursor-pointer'>Delete</span>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table>
      ) : (
        <p>You have no users yet!</p>
      )}
      <Modal show={showModal} onClose={() => setShowModal(false)} popup size='md'>
        <Modal.Header />
        <Modal.Body>
          <div className='text-center'>
            <HiOutlineExclamationCircle className='h-14 w-14 text-gray-400 dark:text-gray-200 mb-4 mx-auto' />
            <h3 className='mb-5 text-lg text-gray-500 dark:text-gray-400'>Are you sure you want to delete this user?</h3>
            <div className='flex justify-center gap-4'>
              <Button color='failure' onClick={handleDeleteUser}>Yes, I&apos;m sure</Button>
              <Button color='gray' onClick={() => setShowModal(false)}>No, cancel</Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}