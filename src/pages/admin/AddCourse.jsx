import { useState } from "react";
import axios from "axios";

function AddCourse() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    imageUrl: "",
    category: "General",
    videos: [
      {
        title: "", url: "",
        quizzes: [{ question: "", options: "", answer: "" }]
      },
    ],
    assignments: [
      { title: "", description: "" }
    ],
    resources: [
      { title: "", url: "", fileType: "pdf" }
    ],
  });


  /* =====================================================
     ✅ TEXT INPUT CHANGE
  ===================================================== */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* =====================================================
     ✅ IMAGE CHANGE
  ===================================================== */
  // image URL is handled directly on the input's onChange

  /* =====================================================
     ✅ SUBMIT FORM
  ===================================================== */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("imageUrl", form.imageUrl);
      formData.append("category", form.category);

      const structuredVideos = form.videos
        .filter(v => v.url.trim() !== "")
        .map(v => ({
          title: v.title.trim() || "Untitled Video",
          url: v.url.trim(),
          quizzes: v.quizzes.filter(q => q.question && q.options && q.answer).map(q => ({
            question: q.question.trim(),
            options: q.options.split(",").map(o => o.trim()),
            correctAnswer: q.answer.trim()
          }))
        }));

      formData.append("videos", JSON.stringify(structuredVideos));

      const structuredAssignments = form.assignments.filter(a => a.title.trim() !== "" && a.description.trim() !== "");
      formData.append("assignments", JSON.stringify(structuredAssignments));

      const structuredResources = form.resources.filter(r => r.title.trim() !== "" && r.url.trim() !== "");
      formData.append("resources", JSON.stringify(structuredResources));

      await axios.post(
        "http://localhost:5000/api/course/create",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("✅ Course Created Successfully!");

      // Reset Form
      setForm({
        title: "", description: "", price: "", imageUrl: "", category: "General",
        videos: [
          {
            title: "", url: "",
            quizzes: [{ question: "", options: "", answer: "" }]
          }
        ],
        assignments: [
          { title: "", description: "" }
        ],
        resources: [
          { title: "", url: "", fileType: "pdf" }
        ]
      });

    } catch (error) {
      console.log(error);
      alert("❌ Error Creating Course");
    }
  };

  return (
    <div className="flex justify-center mt-10 transition-colors duration-300">
      <div className="bg-white dark:bg-gray-800 shadow-2xl rounded-3xl p-8 w-full max-w-md border border-gray-100 dark:border-gray-700">

        <h2 className="text-2xl font-bold mb-6 text-center text-gray-900 dark:text-white transition-colors">
          ➕ Add New Course
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* ✅ Title */}
          <input
            type="text"
            name="title"
            placeholder="Course Title"
            value={form.title}
            onChange={handleChange}
            className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            required
          />

          {/* ✅ Description */}
          <input
            type="text"
            name="description"
            placeholder="Course Description"
            value={form.description}
            onChange={handleChange}
            className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            required
          />

          {/* ✅ Price */}
          <input
            type="number"
            name="price"
            placeholder="Course Price"
            value={form.price}
            onChange={handleChange}
            className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            required
          />

          {/* ✅ Category */}
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
          >
            <option value="General">General</option>
            <option value="Web Development">Web Development</option>
            <option value="Data Science">Data Science</option>
            <option value="Design">Design</option>
            <option value="Business">Business</option>
            <option value="Marketing">Marketing</option>
          </select>

          {/* ✅ Video Builder (Dynamic) */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50/50 dark:bg-gray-900/50 transition-colors">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200">Video Content</h3>
              <button
                type="button"
                onClick={() => setForm({
                  ...form,
                  videos: [...form.videos, { title: "", url: "", question: "", options: "", answer: "" }]
                })}
                className="text-sm bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-400 px-3 py-1.5 rounded-lg hover:bg-brand-200 dark:hover:bg-brand-900/60 transition"
              >
                + Add Video
              </button>
            </div>

            {form.videos.map((v, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-4 rounded-xl mb-3 shadow-sm relative transition-colors">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const arr = [...form.videos];
                      arr.splice(idx, 1);
                      setForm({ ...form, videos: arr });
                    }}
                    className="absolute top-3 right-3 text-red-400 dark:text-red-500 hover:text-red-500 dark:hover:text-red-400 font-bold"
                  >
                    ×
                  </button>
                )}
                <h4 className="font-bold text-gray-500 dark:text-gray-400 mb-2 text-sm">Lecture {idx + 1}</h4>

                <input
                  type="text"
                  placeholder="Video Title (e.g., Introduction)"
                  value={v.title}
                  onChange={(e) => {
                    const arr = [...form.videos];
                    arr[idx].title = e.target.value;
                    setForm({ ...form, videos: arr });
                  }}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg p-2.5 mb-2 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-colors"
                />

                <input
                  type="text"
                  placeholder="Video URL (YouTube or Direct MP4)"
                  value={v.url}
                  onChange={(e) => {
                    const arr = [...form.videos];
                    arr[idx].url = e.target.value;
                    setForm({ ...form, videos: arr });
                  }}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg p-2.5 mb-4 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-colors"
                />

                {/* Quiz Section (Multiple Questions per Video) */}
                <div className="bg-amber-50/50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/50 rounded-lg p-3 transition-colors">
                  <div className="flex justify-between items-center mb-2">
                    <h5 className="font-semibold text-amber-800 dark:text-amber-500 text-xs uppercase mb-2">Live Quizzes</h5>
                    <button
                      type="button"
                      onClick={() => {
                        const arr = [...form.videos];
                        arr[idx].quizzes.push({ question: "", options: "", answer: "" });
                        setForm({ ...form, videos: arr });
                      }}
                      className="text-xs bg-amber-200 dark:bg-amber-900/60 text-amber-800 dark:text-amber-400 px-2 py-1 rounded"
                    >
                      + Add Question
                    </button>
                  </div>

                  {v.quizzes.map((q, qIdx) => (
                    <div key={qIdx} className="mb-4 border-b border-amber-200 dark:border-amber-800/50 pb-2 relative">
                      {qIdx > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const arr = [...form.videos];
                            arr[idx].quizzes.splice(qIdx, 1);
                            setForm({ ...form, videos: arr });
                          }}
                          className="absolute top-0 right-0 text-red-400 hover:text-red-500 text-xs"
                        >
                          Remove
                        </button>
                      )}
                      <input
                        type="text"
                        placeholder="Quiz Question"
                        value={q.question}
                        onChange={(e) => {
                          const arr = [...form.videos];
                          arr[idx].quizzes[qIdx].question = e.target.value;
                          setForm({ ...form, videos: arr });
                        }}
                        className="w-full border border-gray-200 dark:border-gray-600 rounded-md p-2 mb-2 focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none transition-colors"
                      />
                      <input
                        type="text"
                        placeholder="Options (Comma separated)"
                        value={q.options}
                        onChange={(e) => {
                          const arr = [...form.videos];
                          arr[idx].quizzes[qIdx].options = e.target.value;
                          setForm({ ...form, videos: arr });
                        }}
                        className="w-full border border-gray-200 dark:border-gray-600 rounded-md p-2 mb-2 focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none transition-colors"
                      />
                      <input
                        type="text"
                        placeholder="Correct Answer (Must match an option exactly)"
                        value={q.answer}
                        onChange={(e) => {
                          const arr = [...form.videos];
                          arr[idx].quizzes[qIdx].answer = e.target.value;
                          setForm({ ...form, videos: arr });
                        }}
                        className="w-full border border-gray-200 dark:border-gray-600 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none transition-colors"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* ✅ Assignments Builder */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50/50 dark:bg-gray-900/50 transition-colors">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200">Assignments</h3>
              <button
                type="button"
                onClick={() => setForm({
                  ...form,
                  assignments: [...form.assignments, { title: "", description: "" }]
                })}
                className="text-sm bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400 px-3 py-1.5 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/60 transition"
              >
                + Add Assignment
              </button>
            </div>

            {form.assignments.map((a, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-4 rounded-xl mb-3 shadow-sm relative transition-colors">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const arr = [...form.assignments];
                      arr.splice(idx, 1);
                      setForm({ ...form, assignments: arr });
                    }}
                    className="absolute top-3 right-3 text-red-400 dark:text-red-500 hover:text-red-500 dark:hover:text-red-400 font-bold"
                  >
                    ×
                  </button>
                )}
                <h4 className="font-bold text-gray-500 dark:text-gray-400 mb-2 text-sm">Assignment {idx + 1}</h4>

                <input
                  type="text"
                  placeholder="Assignment Title"
                  value={a.title}
                  onChange={(e) => {
                    const arr = [...form.assignments];
                    arr[idx].title = e.target.value;
                    setForm({ ...form, assignments: arr });
                  }}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg p-2.5 mb-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm transition-colors"
                />

                <textarea
                  placeholder="Assignment Instructions"
                  value={a.description}
                  onChange={(e) => {
                    const arr = [...form.assignments];
                    arr[idx].description = e.target.value;
                    setForm({ ...form, assignments: arr });
                  }}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg p-2.5 mb-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm transition-colors"
                  rows={3}
                />
              </div>
            ))}
          </div>

          {/* ✅ Resource Builder */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50/50 dark:bg-gray-900/50 transition-colors">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200">Resources (PDF, ZIP)</h3>
              <button
                type="button"
                onClick={() => setForm({
                  ...form,
                  resources: [...form.resources, { title: "", url: "", fileType: "pdf" }]
                })}
                className="text-sm bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 px-3 py-1.5 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/60 transition"
              >
                + Add Resource
              </button>
            </div>

            {form.resources.map((r, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-4 rounded-xl mb-3 shadow-sm relative transition-colors">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const arr = [...form.resources];
                      arr.splice(idx, 1);
                      setForm({ ...form, resources: arr });
                    }}
                    className="absolute top-3 right-3 text-red-400 dark:text-red-500 hover:text-red-500 dark:hover:text-red-400 font-bold"
                  >
                    ×
                  </button>
                )}
                <h4 className="font-bold text-gray-500 dark:text-gray-400 mb-2 text-sm">Resource {idx + 1}</h4>

                <input
                  type="text"
                  placeholder="Resource Title (e.g., Course PDF)"
                  value={r.title}
                  onChange={(e) => {
                    const arr = [...form.resources];
                    arr[idx].title = e.target.value;
                    setForm({ ...form, resources: arr });
                  }}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg p-2.5 mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors"
                />

                <input
                  type="text"
                  placeholder="Resource URL (Link to file)"
                  value={r.url}
                  onChange={(e) => {
                    const arr = [...form.resources];
                    arr[idx].url = e.target.value;
                    setForm({ ...form, resources: arr });
                  }}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg p-2.5 mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors"
                />

                <select
                  value={r.fileType}
                  onChange={(e) => {
                    const arr = [...form.resources];
                    arr[idx].fileType = e.target.value;
                    setForm({ ...form, resources: arr });
                  }}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors"
                >
                  <option value="pdf">PDF Document</option>
                  <option value="zip">ZIP Archive</option>
                  <option value="other">Other File</option>
                </select>
              </div>
            ))}
          </div>

          {/* ✅ Image URL */}
          <input
            type="text"
            name="imageUrl"
            placeholder="Course Thumbnail URL (optional)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
          />

          {/* ✅ Submit Button */}
          <button
            type="submit"
            className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 rounded-xl transition shadow-md shadow-brand-500/20"
          >
            🚀 Create Masterclass
          </button>

        </form>
      </div>
    </div>
  );
}

export default AddCourse;