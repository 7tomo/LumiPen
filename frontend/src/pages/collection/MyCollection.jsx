import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BsTrash3, BsPlus, BsPencilSquare, BsGear } from "react-icons/bs";
import http from "../../http-common";
import "./style/collection.css";

const API_BASE = "http://localhost:8080";

const NO_IMAGE = `data:image/svg+xml;charset=UTF-8,
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">
  <rect width="300" height="200" fill="#ddd"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#666" font-size="20">No Image</text>
</svg>`;

/** Карточка коллекции */
function MyCollection({ id, title, description, author, previewPath, onDelete, onEdit, showControls }) {
  const [imgSrc, setImgSrc] = useState(NO_IMAGE);
  const navigate = useNavigate();

  useEffect(() => {
    if (previewPath) {
      setImgSrc(`${API_BASE}/uploads/collections/${previewPath}`);
    } else {
      setImgSrc(NO_IMAGE);
    }
  }, [previewPath]);

  const handleOpen = () => {
    if (!showControls) navigate(`/collections/${id}`);
  };

  return (
    <div
      className="card collection-card h-100 shadow-sm position-relative"
      onClick={handleOpen}
      style={{ cursor: showControls ? "default" : "pointer" }}
    >
      <div className="collection-image-wrapper">
        <img
          src={imgSrc}
          alt={title}
          className="card-img-top collection-img"
          onError={() => setImgSrc(NO_IMAGE)}
          style={{
            width: "100%",
            height: "200px",
            objectFit: "cover",
            borderTopLeftRadius: "0.5rem",
            borderTopRightRadius: "0.5rem",
          }}
        />
      </div>

      <div className="card-body d-flex flex-column justify-content-between">
        <div>
          <h5 className="card-title collection-title text-truncate mb-2">{title}</h5>
          {description && (
            <p className="text-muted small mb-2" style={{ minHeight: "3em" }}>
              {description.length > 90 ? description.slice(0, 90) + "…" : description}
            </p>
          )}
          {author && (
            <p className="fw-light small text-secondary mb-2">
              👤 {author.username || author}
            </p>
          )}
        </div>

        {showControls && (
          <div className="d-flex justify-content-between mt-2">
            <button
              type="button"
              className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
            >
              <BsPencilSquare /> Редактировать
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
            >
              <BsTrash3 /> Удалить
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Главный список коллекций */
const ListCollections = () => {
  const [collections, setCollections] = useState([]);
  const [showControls, setShowControls] = useState(false);
  const navigate = useNavigate();

  const fetchCollections = () => {
    http
      .get("/collections")
      .then((res) => {
        setCollections(res.data);
      })
      .catch((err) => {
        console.error("Ошибка при загрузке коллекций:", err);
      });
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleDelete = (id) => {
    if (!window.confirm("Удалить коллекцию?")) return;

    http
      .delete(`/collections/${id}`)
      .then(() => {
        setCollections((prev) => prev.filter((c) => c.id !== id));
      })
      .catch((err) => {
        console.error("Ошибка при удалении коллекции:", err);
      });
  };

  const handleEdit = (id) => {
    navigate(`/collections/${id}/edit`);
  };

  return (
    <div className="container-md mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="fw-bold">📚 Коллекции</h1>
        <div className="d-flex gap-2">
          <button
            className={`btn ${showControls ? "btn-secondary" : "btn-outline-secondary"}`}
            onClick={() => setShowControls(!showControls)}
          >
            <BsGear className="me-1" />
            {showControls ? "Скрыть управление" : "Управление"}
          </button>

          <Link to="/newCollection" className="btn btn-success d-flex align-items-center">
            <BsPlus size={18} className="me-1" /> Создать
          </Link>
        </div>
      </div>

      {collections.length === 0 ? (
        <div className="text-center text-muted mt-5">
          <p>Коллекций пока нет</p>
          <Link to="/newCollection" className="btn btn-outline-success">
            Создать первую
          </Link>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-4 g-4">
          {collections.map((col) => (
            <div className="col" key={col.id}>
              <MyCollection
                id={col.id}
                title={col.name}
                description={col.description}
                author={col.author}
                previewPath={col.previewPath}
                onEdit={() => handleEdit(col.id)}
                onDelete={() => handleDelete(col.id)}
                showControls={showControls}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ListCollections;
