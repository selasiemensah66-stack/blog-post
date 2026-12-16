import { Alert, Button, FileInput, Select, TextInput } from "flowbite-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost, uploadToS3 } from "../lib/api.js";

export default function CreatePost() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [formData, setFormData] = useState({ title: "", category: "uncategorized", content: "", image: "" });
  const [publishError, setPublishError] = useState(null);
  const navigate = useNavigate();

  const handleUploadImage = async () => {
    if (!file) { setUploadError("Please select an image"); return; }
    setUploadError(null);
    setUploading(true);
    try {
      const { url } = await uploadToS3(file);
      setFormData((d) => ({ ...d, image: url }));
    } catch (err) {
      setUploadError(err.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPublishError(null);
    if (!formData.title || !formData.content) {
      setPublishError("Title and content are required");
      return;
    }
    try {
      const data = await apiPost("/api/post/create", formData);
      navigate(`/post/${data.post.slug}`);
    } catch (err) {
      setPublishError(err.message || "Something went wrong");
    }
  };

  return (
    <div className="max-w-3xl min-h-screen p-3 mx-auto">
      <h1 className="text-3xl font-semibold text-center my-7">Create a post</h1>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row">
          <TextInput type="text" placeholder="Title" required id="title" className="flex-1"
            onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          <Select onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
            <option value="uncategorized">Select a category</option>
            <option value="javascript">JavaScript</option>
            <option value="reactjs">React.js</option>
            <option value="nextjs">Next.js</option>
          </Select>
        </div>

        <div className="flex items-center justify-between gap-4 p-3 border-4 border-teal-500 border-dotted">
          <FileInput type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
          <Button type="button" gradientDuoTone="purpleToBlue" size="sm" outline
            onClick={handleUploadImage} disabled={uploading}>
            {uploading ? "Uploading..." : "Upload Image"}
          </Button>
        </div>
        {uploadError && <Alert color="failure">{uploadError}</Alert>}
        {formData.image && <img src={formData.image} alt="upload" className="object-cover w-full h-72" />}

        <ReactQuill theme="snow" placeholder="Write something..." className="mb-12 h-72" required
          onChange={(value) => setFormData({ ...formData, content: value })} />

        <Button type="submit" gradientDuoTone="purpleToPink">Publish</Button>
        {publishError && <Alert className="mt-5" color="failure">{publishError}</Alert>}
      </form>
    </div>
  );
}