import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { BsGear } from "react-icons/bs";
import http from '../../http-common';
import ImageModal from './ImageModal';

const UserImages = ({ user }) => {
  const [images, setImages] = useState([]);
  const [collections, setCollections] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCollectionId, setEditCollectionId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [showControls, setShowControls] = useState(false);
  const [collectionModalId, setCollectionModalId] = useState(null);

  useEffect(() => {
    if (user) {
      loadImages();
      loadCollections();
    }
  }, [user]);

  useEffect(() => {
    if (!showControls) cancelEdit();
  }, [showControls]);

  const loadImages = async () => {
    try {
      const res = await http.get(`/images/user/${user.id}`);
      setImages(res.data);
    } catch (e) {
      console.error("Ошибка при загрузке изображений:", e);
    }
  };

  const loadCollections = async () => {
    try {
      const res = await http.get(`/collections`);
      setCollections(res.data);
    } catch (e) {
      console.error("Ошибка при загрузке коллекций:", e);
    }
  };

  const handleDelete = async (id) => {
    try {
      await http.delete(`/images/${id}`);
      setImages(images.filter(img => img.id !== id));
    } catch (e) {
      console.error('Ошибка при удалении:', e);
    }
  };

  const startEdit = (img) => {
    setEditingId(img.id);
    setEditTitle(img.title);
    setEditDescription(img.description);
    setEditCollectionId(img.collection?.id || null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
    setEditCollectionId(null);
  };

  const saveEdit = async (id) => {
    try {
      const payload = {
        title: editTitle,
        description: editDescription,
        collectionId: editCollectionId || null
      };
      const res = await http.put(`/images/${id}`, payload);
      setImages(images.map(img => img.id === id ? { ...img, ...res.data } : img));
      cancelEdit();
    } catch (e) {
      console.error('Ошибка при сохранении правок:', e);
    }
  };

  const addToCollection = async (imageId, collectionId) => {
    try {
      const res = await http.put(`/images/${imageId}`, { collectionId });
      setImages(images.map(img =>
        img.id === imageId ? { ...img, collection: res.data.collection } : img
      ));
      setCollectionModalId(null);
    } catch (e) {
      console.error("Ошибка при обновлении коллекции:", e);
    }
  };

  if (!user) {
    return (
      <div className="container-md mt-5 text-center">
        <h5 className="text-muted">Контент доступен только авторизованным</h5>
        <Link to="/login" className="btn btn-primary mt-3">Войти</Link>
      </div>
    );
  }

  return (
    <div className="container-md mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Мои пины</h2>
        <div className="d-flex gap-2">
          <button
            className={`btn ${showControls ? "btn-secondary" : "btn-outline-secondary"}`}
            onClick={() => setShowControls(!showControls)}
          >
            <BsGear className="me-1" />
            {showControls ? "Скрыть управление" : "Управление"}
          </button>
          <Link to="/addChoice" className="btn btn-success">+ Загрузить</Link>
        </div>
      </div>

      {images.length === 0 && (
        <div className="text-center text-muted mt-5">
          <p>У вас пока нет пинов</p>
          <Link to="/addChoice" className="btn btn-outline-success">Загрузить первое</Link>
        </div>
      )}

      <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">
        {images.map(image => {
          const imageSrc = image.url ? image.url : `http://localhost:8080/uploads/images/${image.fileName}`;

          return (
            <div className="col" key={image.id}>
              <div
                className="card h-100 shadow-lg userimage-card"
                onClick={() => setSelected(image)}
              >
                {imageSrc && (
                  <div className="userimage-img-wrapper">
                    <img
                      src={imageSrc}
                      className="card-img-top userimage-img"
                      alt={image.title}
                    />
                  </div>
                )}
                <div className="card-body d-flex flex-column">
                  {editingId === image.id ? (
                    <>
                      <input
                        className="form-control mb-2"
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        onClick={e => e.stopPropagation()}
                      />
                      <textarea
                        className="form-control mb-2"
                        rows={2}
                        value={editDescription}
                        onChange={e => setEditDescription(e.target.value)}
                        onClick={e => e.stopPropagation()}
                      />
                      <select
                        className="form-select mb-2"
                        value={editCollectionId || ''}
                        onChange={e => setEditCollectionId(Number(e.target.value) || null)}
                        onClick={e => e.stopPropagation()}
                      >
                        <option value="">Без коллекции</option>
                        {collections.map(col => (
                          <option key={col.id} value={col.id}>{col.name}</option>
                        ))}
                      </select>
                      <div className="mt-auto d-flex gap-2">
                        <button
                          className="btn btn-sm btn-primary flex-grow-1"
                          onClick={e => { e.stopPropagation(); saveEdit(image.id); }}
                        >Сохранить</button>
                        <button
                          className="btn btn-sm btn-outline-secondary flex-grow-1"
                          onClick={e => { e.stopPropagation(); cancelEdit(); }}
                        >Отмена</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h5 className="card-title userimage-title">{image.title}</h5>
                      <p className="card-text userimage-description text-muted">{image.description}</p>
                      {showControls && (
                        <div className="mt-auto d-flex flex-column gap-2">
                          <div className="d-flex justify-content-between align-items-center">
                            
                            <div className="d-flex gap-1">
                              <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={e => { e.stopPropagation(); startEdit(image); }}
                              >Редактировать</button>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={e => { e.stopPropagation(); setConfirmDeleteId(image.id); }}
                              >Удалить</button>
                            </div>
                          </div>

                         
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Модалка коллекций */}
              {collectionModalId === image.id && (
                <div className="modal fade show userimage-delete-modal"
                     style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                     tabIndex="-1"
                     onClick={() => setCollectionModalId(null)}>
                  <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5 className="modal-title">Выбор коллекции</h5>
                        <button type="button" className="btn-close" onClick={() => setCollectionModalId(null)} />
                      </div>
                      <div className="modal-body d-flex flex-column gap-2">
                        {image.collection && (
                          <button className="btn btn-outline-danger"
                                  onClick={() => addToCollection(image.id, null)}>
                            Снять из коллекции ({image.collection.name})
                          </button>
                        )}
                        {collections.map(col => (
                          <button
                            key={col.id}
                            className="btn btn-outline-primary"
                            onClick={() => addToCollection(image.id, col.id)}
                          >
                            {col.name}
                          </button>
                        ))}
                        {collections.length === 0 && <p>Нет доступных коллекций</p>}
                      </div>
                      <div className="modal-footer">
                        <button className="btn btn-secondary" onClick={() => setCollectionModalId(null)}>Отмена</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selected && <ImageModal image={selected} onClose={() => setSelected(null)} />}

      {confirmDeleteId && (
        <div
          className="modal fade show userimage-delete-modal"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
          tabIndex="-1"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Подтверждение удаления</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setConfirmDeleteId(null)}
                />
              </div>
              <div className="modal-body">
                <p>Вы уверены, что хотите удалить этот пин?</p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setConfirmDeleteId(null)}
                >
                  Отмена
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => { handleDelete(confirmDeleteId); setConfirmDeleteId(null); }}
                >
                  Удалить
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const mapStateToProps = (state) => ({ user: state.auth.user });
export default connect(mapStateToProps)(UserImages);
