import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { connect, useDispatch } from "react-redux";
import axios from 'axios';
import UserImages from '../feed/UserImages';

const Profile = ({ user }) => {
  const dispatch = useDispatch();
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // ⚡ Обновляем превью, когда user появляется или меняется
  useEffect(() => {
    if (user?.avatarImage) {
      setAvatarPreview(`http://localhost:8080/api/users/avatars/${user.avatarImage}`);
    } else {
      setAvatarPreview(`http://localhost:8080/api/users/avatars/default.png`);
    }
  }, [user]);

  // Если пользователь не авторизован → редирект
  if (!user) {
    return <Navigate to="/login" />;
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  if (user === undefined) {
  return <div>Загрузка...</div>;
}

if (!user) {
  return <Navigate to="/login" />;
}

// перед axios-запросами
if (!user?.id) {
  console.error("ID пользователя отсутствует, запрос не отправлен");
  return;
}

  const handleUpload = async () => {
    if (!selectedFile) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const res = await axios.post(
        `http://localhost:8080/api/users/${user.id}/avatar`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const newAvatar = res.data.avatarImage;

      setAvatarPreview(`http://localhost:8080/api/users/avatars/${newAvatar}`);

      // ✅ Обновляем Redux
      dispatch({ type: "UPDATE_AVATAR", payload: newAvatar });

      // ✅ Обновляем localStorage
      const updatedUser = { ...user, avatarImage: newAvatar };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      alert("Аватар обновлён!");
    } catch (err) {
      console.error("Ошибка загрузки аватара", err);
      alert("Не удалось загрузить аватар");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <header className="text-center">
        <div style={{ position: "relative", display: "inline-block" }}>
          <img
            src={avatarPreview}
            alt="Аватар"
            className="rounded-circle shadow"
            style={{
              width: 120,
              height: 120,
              objectFit: "cover",
              border: "3px solid #ddd"
            }}
          />
          <label
            htmlFor="avatarInput"
            style={{
              position: "absolute",
              bottom: 0,
              right: 0,
              background: "#000",
              color: "#fff",
              borderRadius: "50%",
              padding: "6px",
              cursor: "pointer",
              border: "2px solid white"
            }}
          >
            📷
          </label>
          <input
            id="avatarInput"
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>

        {selectedFile && (
          <div className="mt-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleUpload}
              disabled={loading}
            >
              {loading ? "Загрузка..." : "Сохранить аватар"}
            </button>
          </div>
        )}

        <h1 className="h3 mt-3 mb-1">{user.username}</h1>
        <div className="text-muted">@{user.id}</div>
      </header>

      <UserImages />
    </div>
  );
};

const mapStateToProps = (state) => ({
  user: state.auth.user
});

export default connect(mapStateToProps)(Profile);
