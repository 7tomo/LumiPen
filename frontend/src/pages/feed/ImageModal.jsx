import React, { useState } from "react";

const ImageModal = ({ image, onClose }) => {
  const [comments, setComments] = useState([{ author: "DemoUser", text: "Классная работа!" }]);
  const [newComment, setNewComment] = useState("");
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);

  if (!image) return null;

  const addComment = () => {
    if (!newComment.trim()) return;
    setComments([...comments, { author: "Вы", text: newComment }]);
    setNewComment("");
  };

  const toggleLike = () => {
    if (liked) setLikes(likes - 1);
    else setLikes(likes + 1);
    setLiked(!liked);
  };

  return (
    <div
      className="modal fade show"
      style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
      tabIndex="-1"
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-lg modal-dialog-centered"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{image.title}</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            <img
              src={image.url ? image.url : `http://localhost:8080/uploads/images/${image.fileName}`}
              alt={image.title}
              className="img-fluid mb-3"
            />
            {image.description && <p><strong>Описание:</strong> {image.description}</p>}
            {image.author && <p><strong>Автор:</strong> {image.author}</p>}
            {image.collection_name && <p><strong>Коллекция:</strong> {image.collection_name}</p>}

            {/* Комментарии */}
      
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
