import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AddImage = () => {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [collections, setCollections] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef();
  const formRef = useRef();

  // Загружаем коллекции
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/collections") // общий endpoint
      .then((res) => setCollections(res.data || []))
      .catch((err) => {
        console.error("Ошибка при загрузке коллекций:", err);
        setCollections([]);
      });
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected || null);
    setPreview(selected ? URL.createObjectURL(selected) : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!title.trim()) {
      setMessage("Пожалуйста, введите название.");
      return;
    }
    if (!file) {
      setMessage("Пожалуйста, выберите изображение.");
      return;
    }
    if (!user?.id) {
      setMessage("Ошибка: вы не авторизованы.");
      return;
    }

    setIsSubmitting(true);

    // Анимация сжатия формы
    formRef.current.style.transition = "all 0.5s ease";
    formRef.current.style.opacity = "0";
    formRef.current.style.transform = "scale(0.95)";

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description.trim());
    formData.append("user_id", user.id);
    if (collectionId) formData.append("collection_id", collectionId);
    formData.append("file", file);

    try {
      await axios.post("http://localhost:8080/api/addImage", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("Пин публикуется...");
      setTimeout(() => {
        navigate("/myImages");
      }, 700);
    } catch (err) {
      console.error("Ошибка при загрузке изображения:", err);
      setMessage("Не удалось загрузить изображение. Попробуйте ещё раз.");
      setIsSubmitting(false);
      formRef.current.style.opacity = "1";
      formRef.current.style.transform = "scale(1)";
    }
  };

  return (
    <div className="d-flex justify-content-center mt-5">
      <div
        ref={formRef}
        className="p-4"
        style={{
          background: "#fff",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "500px",
          position: "relative",
        }}
      >
        {isSubmitting && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(255,255,255,0.8)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "16px",
              zIndex: 10,
            }}
          >
            <div className="spinner-border text-danger" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}

        <h2 className="mb-4 text-center" style={{ fontWeight: 600 }}>
          Добавить пин
        </h2>

        <form onSubmit={handleSubmit}>
          <div
            className="mb-3"
            style={{
              border: "2px dashed #ddd",
              borderRadius: "12px",
              padding: "20px",
              textAlign: "center",
              cursor: "pointer",
              background: preview ? "#fafafa" : "transparent",
            }}
            onClick={() => fileInputRef.current.click()}
          >
            {preview ? (
              <img
                src={preview}
                alt="preview"
                style={{ maxWidth: "100%", borderRadius: "12px", objectFit: "cover" }}
              />
            ) : (
              <span style={{ color: "#888" }}>Нажмите сюда, чтобы выбрать изображение</span>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
            disabled={isSubmitting}
          />

          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Название пина"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ borderRadius: "12px", border: "1px solid #ddd", padding: "10px 14px" }}
              disabled={isSubmitting}
            />
          </div>

          <div className="mb-3">
            <textarea
              className="form-control"
              placeholder="Описание (необязательно)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              style={{ borderRadius: "12px", border: "1px solid #ddd", padding: "10px 14px" }}
              disabled={isSubmitting}
            />
          </div>

          <div className="mb-3">
            <select
              className="form-control"
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
              style={{ borderRadius: "12px", border: "1px solid #ddd", padding: "10px 14px" }}
              disabled={isSubmitting || collections.length === 0}
            >
              <option value="">Без коллекции</option>
              {collections.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn w-100"
            style={{
              backgroundColor: "#E60023",
              color: "#fff",
              fontWeight: 600,
              borderRadius: "24px",
              padding: "12px",
              fontSize: "16px",
            }}
            disabled={isSubmitting}
          >
            Опубликовать
          </button>
        </form>

        {message && <div className="alert alert-info mt-3 text-center">{message}</div>}
      </div>
    </div>
  );
};

export default AddImage;
