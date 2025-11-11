import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function Hero() {
  return (
    <div className="bg-dark text-white min-vh-100 d-flex flex-column">
      {/* Навбар */}
     

      {/* Hero-секция */}
      <main className="flex-grow-1 d-flex align-items-center">
        <div className="container text-center">
          
       
          <div className="d-flex justify-content-center gap-3">
            <a href="#login" className="btn btn-primary btn-lg">
              Войти
            </a>
            <a href="#about" className="btn btn-outline-light btn-lg">
              Подробности
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
