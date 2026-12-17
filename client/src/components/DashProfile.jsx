import { Alert, Button, Modal, TextInput } from "flowbite-react";
import { useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { HiOutlineExclamationCircle } from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import { apiPut, apiDelete, uploadToS3 } from "../lib/api.js";
import { logout } from "../lib/auth.js";
import { updateSuccess, signoutSuccess } from "../redux/user/userSlice";

export default function DashProfile() {
  const { currentUser, error, loading } = useSelector((state) => state.user);
  const [imageFileUrl, setImageFileUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [updateSuccessMsg, setUpdateSuccessMsg] = useState(null);
  const [updateError, setUpdateError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({});
  const filePickerRef = useRef();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const { url } = await uploadToS3(file);
      setImageFileUrl(url);
      setFormData((d) => ({ ...d, profilePicture: url }));
      // Persist immediately so a refresh keeps the image
      const updated = await apiPut(`/api/user/update/${currentUser.userId}`, {
        profilePicture: url,
      });
      dispatch(updateSuccess({ ...currentUser, ...updated }));
      setUpdateSuccessMsg("Profile picture saved");
    } catch (err) {
      setUploadError(err.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdateError(null);
    setUpdateSuccessMsg(null);
    if (Object.keys(formData).length === 0) {
      setUpdateError("No changes made");
      return;
    }
    if (uploading) {
      setUpdateError("Please wait for image to upload");
      return;
    }
    try {
      const data = await apiPut(`/api/user/update/${currentUser.userId}`, formData);
      dispatch(updateSuccess(data));
      setUpdateSuccessMsg("Profile updated successfully");
    } catch (err) {
      setUpdateError(err.message || "Update failed");
    }
  };

  const handleDeleteUser = async () => {
    setShowModal(false);
    try {
      await apiDelete(`/api/user/delete/${currentUser.userId}`);
      navigate("/sign-in");
    } catch (err) {
      setUpdateError(err.message || "Delete failed");
    }
  };

  const handleSignout = async () => {
    await logout();
    dispatch(signoutSuccess());
    navigate("/sign-in");
  };

  return (
    <div className="w-full max-w-lg p-3 mx-auto">
      <h1 className="text-2xl font-semibold text-center text-transparent my-7 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text">Profile</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input type="file" accept="image/*" onChange={handleImageChange} ref={filePickerRef} hidden />

        <div className="relative self-center w-32 h-32 overflow-hidden rounded-full shadow-md cursor-pointer" onClick={() => filePickerRef.current.click()}>
          <img src={imageFileUrl || currentUser.profilePicture} alt="user" className="rounded-full w-full h-full object-cover border-8 border-slate-900" />
          {uploading && <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-xs">Uploading...</div>}
        </div>

        {uploadError && <Alert color="failure">{uploadError}</Alert>}

        <TextInput type="text" id="username" placeholder="username" defaultValue={currentUser.username} onChange={handleChange} />
        <TextInput type="email" id="email" placeholder="email" defaultValue={currentUser.email} onChange={handleChange} />
        <TextInput type="password" id="password" placeholder="password" onChange={handleChange} />

        <Button type="submit" gradientDuoTone="purpleToBlue" outline disabled={loading || uploading}>
          {loading ? "Loading..." : "Update"}
        </Button>

        {currentUser.isAdmin && (
          <Link to={"/create-post"}>
            <Button type="button" gradientDuoTone="purpleToPink" className="w-full">Create a post</Button>
          </Link>
        )}
      </form>

      <div className="flex justify-between mt-5 font-medium">
        <span onClick={() => setShowModal(true)} className="text-red-500 cursor-pointer">Delete Account</span>
        <span onClick={handleSignout} className="cursor-pointer">Sign Out</span>
      </div>

      {updateSuccessMsg && <Alert color="success" className="mt-5">{updateSuccessMsg}</Alert>}
      {updateError && <Alert color="failure" className="mt-5">{updateError}</Alert>}
      {error && <Alert color="failure" className="mt-5">{error}</Alert>}

      <Modal show={showModal} onClose={() => setShowModal(false)} popup size="md">
        <Modal.Header />
        <Modal.Body>
          <div className="text-center">
            <HiOutlineExclamationCircle className="mx-auto mb-4 h-14 w-14 text-cyan-400" />
            <h3 className="mb-5 text-lg text-gray-400">Are you sure you want to delete your account?</h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={handleDeleteUser}>Yes, I&apos;m sure</Button>
              <Button color="gray" onClick={() => setShowModal(false)}>No, cancel</Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}