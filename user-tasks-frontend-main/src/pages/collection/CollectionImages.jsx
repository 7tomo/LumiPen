import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import http from "../../http-common";
import ImageModal from "../feed/ImageModal.jsx";

const NO_IMAGE = `data:image/svg+xml;charset=UTF-8,
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">
  <rect width="300" height="200" fill="#ddd"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#666" font-size="20">No Image</text>
</svg>`;

// --- Галерея карточек ---
function Gallery({ imageData, onOpen, onDelete }) {
  return (
    <div className="col">
      <div
        className="card h-100 shadow-sm gallery-card"
        onClick={() => onOpen(imageData)}
        style={{ cursor: "pointer" }}
      >
        <div className="gallery-img-wrapper">
          <img
            src={imageData.url}
            className="card-img-top gallery-img"
            alt={imageData.title}
            style={{ objectFit: "cover", height: "200px" }}
          />
        </div>
        <div className="card-body d-flex flex-column">
          {/* Автор и аватар */}
          <p className="card-text mb-1 d-flex align-items-center">
            <img
              src={imageData.avatarUrl}
              alt={imageData.author}
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                objectFit: "cover",
                marginRight: 8,
              }}
              onError={(e) => {
                e.target.src = `${http.defaults.baseURL}/uploads/avatars/default.png`;
              }}
            />
            <b>{imageData.author}</b>
          </p>

          <h5 className="card-title">{imageData.title}</h5>

          {imageData.description && (
            <p className="card-text text-truncate">{imageData.description}</p>
          )}

          {/* Кнопка удаления */}
          <button
            className="btn btn-outline-danger btn-sm mt-auto"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(imageData.id);
            }}
          >
            Удалить
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Основной компонент ---
const CollectionImages = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [collection, setCollection] = useState({
    name: "",
    description: "",
    previewPath: "",
  });
  const [images, setImages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [file, setFile] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [editMode, setEditMode] = useState(false);

  // --- Загрузка коллекции ---
  const fetchCollection = () => {
    http
      .get(`/collections/${id}`)
      .then((res) => {
        setCollection(res.data);
        setNewTitle(res.data.name);
        setNewDescription(res.data.description || "");
      })
      .catch((err) => console.error("Ошибка при загрузке коллекции:", err));
  };

  // --- Загрузка изображений коллекции ---
  const fetchImages = () => {
    http
      .get(`/images/collection/${id}`)
      .then((res) => {
        const data = res.data.map((img) => ({
          ...img,
          author: img.user?.username || "Неизвестно",
          avatarUrl: img.user?.avatarFileName
            ? `${http.defaults.baseURL}/uploads/avatars/${img.user.avatarFileName}`
            : `${http.defaults.baseURL}/uploads/avatars/default.png`,
        }));
        setImages(data);
      })
      .catch((err) => console.error("Ошибка при загрузке изображений:", err));
  };

  useEffect(() => {
    fetchCollection();
    fetchImages();
  }, [id]);

  // --- Обновление коллекции ---
  const handleUpdateCollection = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", newTitle);
    formData.append("description", newDescription);
    if (previewFile) formData.append("picture", previewFile);

    http
      .post(`/collections/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => {
        setCollection(res.data);
        setPreviewFile(null);
        setEditMode(false);
      })
      .catch((err) => console.error("Ошибка при обновлении коллекции:", err));
  };

  // --- Удаление коллекции ---
  const handleDeleteCollection = () => {
    if (!window.confirm("Удалить коллекцию? Все изображения будут удалены"))
      return;
    http
      .delete(`/collections/${id}`)
      .then(() => navigate("/Collections"))
      .catch((err) => console.error("Ошибка при удалении коллекции:", err));
  };

  // --- Добавление изображения ---
  const handleAddImage = (e) => {
    e.preventDefault();
    if (!file || !newTitle.trim()) {
      alert("Заполните название и выберите файл");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("title", newTitle);
    formData.append("description", newDescription);
    formData.append("user_id", user.id);
    formData.append("collection_id", id);
    formData.append("file", file);

    http
      .post("/addImage", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then(() => {
        setNewTitle("");
        setNewDescription("");
        setFile(null);
        fetchImages();
      })
      .catch((err) => console.error("Ошибка при добавлении изображения:", err))
      .finally(() => setLoading(false));
  };

  // --- Удаление изображения ---
  const handleDeleteImage = (imgId) => {
    if (!window.confirm("Удалить изображение?")) return;
    http
      .delete(`/images/${imgId}`)
      .then(() => fetchImages())
      .catch((err) => console.error("Ошибка при удалении изображения:", err));
  };

  return (
    <div className="container-md mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Коллекция: {collection.name}</h2>
        <Link to="/Collections" className="btn btn-secondary">
          Назад к коллекциям
        </Link>
      </div>

      {/* Кнопка редактирования */}
      <div className="mb-3 d-flex justify-content-end">
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setEditMode(!editMode)}
        >
          {editMode ? "Скрыть редактирование" : "Изменить коллекцию"}
        </button>
      </div>

      {/* Форма редактирования */}
      {editMode && (
        <form
          className="mb-3 p-2 bg-light rounded"
          onSubmit={handleUpdateCollection}
          style={{ fontSize: "0.9rem" }}
        >
          <div className="row g-2 align-items-center">
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Название коллекции"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Описание"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <input
                type="file"
                className="form-control form-control-sm"
                onChange={(e) => setPreviewFile(e.target.files[0])}
              />
            </div>
            <div className="col-md-2 d-flex gap-1">
              <button type="submit" className="btn btn-sm btn-outline-secondary">
                Сохранить
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={handleDeleteCollection}
              >
                Удалить
              </button>
            </div>

            <div className="col-12 mt-2">
              <img
                src={
                  collection.previewPath
                    ? `${http.defaults.baseURL}/collections/${collection.id}/preview`
                    : NO_IMAGE
                }
                alt="Превью коллекции"
                onError={(e) => (e.target.src = NO_IMAGE)}
                className="img-fluid rounded"
              />
            </div>
          </div>
        </form>
      )}

      {/* Добавление нового изображения */}
      {user && (
        <form className="mb-4" onSubmit={handleAddImage}>
          <div className="row g-2">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="Название изображения"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>
            <div className="col-md-5">
              <input
                type="text"
                className="form-control"
                placeholder="Описание"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <input
                type="file"
                className="form-control"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>
            <div className="col-md-1">
              <button
                type="submit"
                className="btn btn-success w-100"
                disabled={loading}
              >
                {loading ? "Загрузка..." : "Добавить"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Галерея изображений */}
      {images.length === 0 ? (
        <p className="text-muted">В этой коллекции пока нет изображений</p>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">
          {images.map((img) => (
            <Gallery
              key={img.id}
              imageData={img}
              onOpen={setSelected}
              onDelete={handleDeleteImage}
            />
          ))}
        </div>
      )}

      {selected && <ImageModal image={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default CollectionImages;
