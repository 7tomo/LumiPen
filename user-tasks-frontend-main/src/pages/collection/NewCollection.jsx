import React, { useState } from "react";
import axios from "axios";
import 'bootstrap/dist/css/bootstrap.min.css';

function NewCollection() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [picture, setPicture] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("picture", picture);

    axios.post("http://localhost:8080/api/collections", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    })
    .then(res => {
      console.log("Коллекция создана:", res.data);
      setName("");
      setDescription("");
      setPicture(null);
    })
    .catch(err => {
      console.error("Ошибка при создании коллекции:", err);
    });
  };

  return (
    <div className="container mt-4">
      <div className="card shadow-sm">
        <div className="card-body">
          <h3 className="card-title mb-4">Создать новую коллекцию</h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Название</label>
              <input
                type="text"
                className="form-control"
                placeholder="Введите название"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Описание</label>
              <textarea
                className="form-control"
                placeholder="Введите описание"
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Изображение превью</label>
              <input
                type="file"
                className="form-control"
                onChange={e => setPicture(e.target.files[0])}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary w-100">
              Создать коллекцию
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default NewCollection;
