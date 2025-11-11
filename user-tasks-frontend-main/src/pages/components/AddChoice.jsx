import React from 'react';
import { Link } from 'react-router-dom';
import { BsImage, BsBrush } from 'react-icons/bs';
import './style/AddChoice.css';

export default function AddChoice() {
  return (
    <div className="container-md mt-5">
      <h2 className="text-center mb-4 fw-bold">Что хотите сделать?</h2>
      <div className="bento-grid">
        <Link to="/addImage" className="bento-card">
          <BsImage className="bento-icon" />
          <h4>Добавить картинку</h4>
          <p>Загрузи свою картинку прямо в коллекцию</p>
        </Link>

        <Link to="/addGraffiti" className="bento-card">
          <BsBrush className="bento-icon" />
          <h4>Нарисовать граффити (фишка на будущее, но уже хотя бы есть редактор)</h4>
          <p></p>
        </Link>
      </div>
    </div>
  );
}
