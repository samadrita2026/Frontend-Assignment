
import { useEffect, useState } from "react";
import axios from "axios";
import "../App.css";

interface Blog {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
}

const API = "http://localhost:3000/blogs";

function App() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("Samadrita");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchBlogs = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get<Blog[]>(API);
      setBlogs(response.data);
    } catch {
      setError("Unable to load blogs. Please start JSON Server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setAuthor("Samadrita");
    setEditingId(null);
  };

  const saveBlog = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim() || !author.trim()) {
      alert("Please fill all fields.");
      return;
    }

    if (content.trim().split(/\s+/).length > 1000) {
      alert("Blog content cannot exceed 1000 words.");
      return;
    }

    const blogData = {
      title: title.trim(),
      content: content.trim(),
      author: author.trim(),
      date: new Date().toISOString().slice(0, 10)
    };

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, blogData);
        alert("Blog updated successfully!");
      } else {
        await axios.post(API, blogData);
        alert("Blog added successfully!");
      }

      resetForm();
      fetchBlogs();
    } catch {
      alert("Unable to save blog.");
    }
  };

  const editBlog = (blog: Blog) => {
    setTitle(blog.title);
    setContent(blog.content);
    setAuthor(blog.author);
    setEditingId(blog.id);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteBlog = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);
      fetchBlogs();
    } catch {
      alert("Unable to delete blog.");
    }
  };

  const filteredBlogs = blogs.filter((blog) =>
    `${blog.title} ${blog.content} ${blog.author}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  return (
    <div className="blog-app">

      <header className="blog-header">
        <h1>My Blog Application</h1>
        <p>Share your thoughts with the world</p>
        <small>Samadrita 2275</small>
      </header>

      <main className="blog-container">

        <section className="blog-form">
          <h2>{editingId ? "Edit Blog" : "Create New Blog"}</h2>

          <form onSubmit={saveBlog}>
            <input
              type="text"
              placeholder="Blog Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Author Name"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
            />

            <textarea
              placeholder="Write your blog here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={7}
            />

            <p className="word-count">
              Word Count: {wordCount}/1000
            </p>

            <div className="form-buttons">
              <button type="submit">
                {editingId ? "Update Blog" : "Publish Blog"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="blog-list">

          <div className="blog-heading">
            <h2>Published Blogs ({blogs.length})</h2>

            <input
              type="search"
              placeholder="Search blogs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading && <p>Loading blogs...</p>}

          {error && <p className="error">{error}</p>}

          {!loading && !error && filteredBlogs.length === 0 && (
            <p className="empty">No blogs available.</p>
          )}

          <div className="blog-grid">
            {filteredBlogs.map((blog) => (
              <article className="blog-card" key={blog.id}>
                <h3>{blog.title}</h3>

                <p className="blog-meta">
                  By {blog.author} | {blog.date}
                </p>

                <p className="blog-content">
                  {blog.content}
                </p>

                <div className="blog-actions">
                  <button onClick={() => editBlog(blog)}>
                    Edit
                  </button>

                  <button
                    className="delete-blog"
                    onClick={() => deleteBlog(blog.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>

        </section>

      </main>

      <footer>
        React Assignment 9 | Blog Application
      </footer>

    </div>
  );
}

export default App;
