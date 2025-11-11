import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { connect, useDispatch } from 'react-redux';
import { BsFileEarmarkImage, BsSearch } from 'react-icons/bs';
import authActions from '../actions/auth';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function Header({ user }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const logOut = () => {
    dispatch(authActions.logout());
    window.location.reload();
  };

  const isActive = (path) => location.pathname === path;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/Collections?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const avatarUrl = user?.avatarImage
    ? `http://localhost:8080/api/users/avatars/${user.avatarImage}`
    : `http://localhost:8080/api/users/avatars/default.png`;

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm px-3 sticky-top">
      <Link className="navbar-brand d-flex align-items-center" to="/Feed">
        {/* ЛОГОТИП */}
        <img
          src="./Lumipen_Alt.svg" // ← вот правильный путь к твоему логотипу
          alt="LumiPen logo"
          style={{
            height: '36px',
            width: '36px',
            marginRight: '8px',
            objectFit: 'contain',
          }}
        />
        <strong>LumiPen</strong>
      </Link>

      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarContent"
        aria-controls="navbarContent"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navbarContent">
        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
          <li className="nav-item">
            <Link
              className={`nav-link ${isActive('/Feed') ? 'active fw-bold' : ''}`}
              to="/Feed"
            >
              <BsFileEarmarkImage className="me-1" /> Обзор
            </Link>
          </li>
          {user && (
            <li className="nav-item">
              <Link
                className={`nav-link ${isActive('/myImages') ? 'active fw-bold' : ''}`}
                to="/myImages"
              >
                Мои пины
              </Link>
            </li>
          )}
          <li className="nav-item">
            <Link
              className={`nav-link ${isActive('/Collections') ? 'active fw-bold' : ''}`}
              to="/Collections"
            >
              Мои коллекции
            </Link>
          </li>
          <li className="nav-item">
            <Link
              className="nav-link rounded-circle text-white"
              to="/addChoice"
              style={{
                backgroundColor: '#ff4d4f',
                width: '36px',
                height: '36px',
                textAlign: 'center',
                fontSize: '20px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'scale(1.1)';
                e.target.style.boxShadow = '0 4px 10px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = 'none';
              }}
            >
              +
            </Link>
          </li>
        </ul>

        <form className="d-flex me-3" onSubmit={handleSearch}>
          <input
            className="form-control me-2"
            type="search"
            placeholder="Поиск по коллекциям..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              borderRadius: '50px',
              paddingLeft: '20px',
              transition: 'all 0.3s ease',
            }}
            onFocus={(e) => {
              e.target.style.boxShadow = '0 0 8px rgba(0, 123, 255, 0.5)';
            }}
            onBlur={(e) => {
              e.target.style.boxShadow = 'none';
            }}
          />
          <button
            className="btn btn-outline-primary"
            type="submit"
            style={{
              borderRadius: '50px',
              transition: 'all 0.3s ease',
            }}
          >
            <BsSearch />
          </button>
        </form>

        {user ? (
          <div className="d-flex align-items-center">
            <Link
              className="btn btn-link me-2 d-flex align-items-center"
              to="/profile"
              style={{
                fontWeight: 'bold',
                color: '#333',
                transition: 'color 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#007bff';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#333';
              }}
            >
              <img
                src={avatarUrl}
                alt={user.username}
                className="rounded-circle me-2"
                width="32"
                height="32"
                style={{ objectFit: 'cover' }}
              />
              {user.username}
            </Link>
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={logOut}
              style={{
                borderRadius: '50px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#dc3545';
                e.target.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#dc3545';
              }}
            >
              Выйти
            </button>
          </div>
        ) : (
          <div className="d-flex">
            <Link
              to="/register"
              className="btn btn-outline-primary me-2"
              style={{
                borderRadius: '50px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#007bff';
                e.target.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#007bff';
              }}
            >
              Регистрация
            </Link>
            <Link
              to="/login"
              className="btn btn-primary"
              style={{
                borderRadius: '50px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#0056b3';
                e.target.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#007bff';
                e.target.style.color = '#fff';
              }}
            >
              Войти
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

const mapStateToProps = (state) => ({
  user: state.auth.user,
});

export default connect(mapStateToProps)(Header);
