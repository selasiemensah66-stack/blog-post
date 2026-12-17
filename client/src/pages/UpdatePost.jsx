import { uploadToS3, apiGet, apiPut } from "../lib/api.js";
import { Alert, Button, FileInput, Select, TextInput } from 'flowbite-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function UpdatePost() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState(null);
  const [formData, setFormData] = useState({});
  const [publishError, setPublishError] = useState(null);
  const { postId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const data = await apiGet(`/api/post/getposts?postId=${postId}`);
        if (data.posts?.[0]) setFormData(data.posts[0]);
      } catch (e) {
        setPublishError(e.message);
      }
    };
    fetchPost();
  }, [postId]);

  const handleUploadImage = async () => {
    if (!file) { setImageUploadError('Please select an image'); return; }
    setImageUploadError(null);
    setUploading(true);
    try {
      const { url } = await uploadToS3(file);
      setFormData((d) => ({ ...d, image: url }));
    } catch (e) {
      setImageUploadError(e.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiPut(`/api/post/updatepost/${formData.postId}/${currentUser.userId}`, formData);
      setPublishError(null);
      navigate(`/post/${data.slug}`);
    } catch (e) {
      setPublishError(e.message || 'Something went wrong');
    }
  };

  return (
    <div className='max-w-3xl min-h-screen p-3 mx-auto'>
      <h1 className='text-3xl font-semibold text-center my-7'>Update post</h1>
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <div className='flex flex-col justify-between gap-4 sm:flex-row'>
          <TextInput type='text' placeholder='Title' required id='title' className='flex-1'
            onChange={(e) => setFormData({ ...formData, title: e.target.value })} value={formData.title || ''} />
          <Select onChange={(e) => setFormData({ ...formData, category: e.target.value })} value={formData.category || 'uncategorized'}>
            <option value='uncategorized'>Select a category</option>
            <option value='javascript'>JavaScript</option>
            <option value='reactjs'>React.js</option>
            <option value='nextjs'>Next.js</option>
          </Select>
        </div>
        <div className='flex items-center justify-between gap-4 p-3 border-4 border-teal-500 border-dotted'>
          <FileInput type='file' accept='image/*' onChange={(e) => setFile(e.target.files[0])} />
          <Button type='button' gradientDuoTone='purpleToBlue' size='sm' outline
            onClick={handleUploadImage} disabled={uploading || !file}>
            {uploading ? "Uploading..." : "Upload Image"}
          </Button>
        </div>
        {imageUploadError && <Alert color='failure'>{imageUploadError}</Alert>}
        {formData.image && <img src={formData.image} alt='upload' className='object-cover w-full h-72' />}
        <ReactQuill theme='snow' value={formData.content || ''} placeholder='Write something...'
          className='mb-12 h-72' onChange={(value) => setFormData({ ...formData, content: value })} />
        <Button type='submit' gradientDuoTone='purpleToPink'>Update post</Button>
        {publishError && <Alert className='mt-5' color='failure'>{publishError}</Alert>}
      </form>
      <br />
    </div>
  );
}