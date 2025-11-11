import React, { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { BsPerson, BsCalendar2Date } from "react-icons/bs";
import 'bootstrap/dist/css/bootstrap.min.css';
import ImageModal from "./ImageModal";

function Gallery({ imageData, onOpen }) {
  return (
    <div className="col">
      <div
        className="card h-100 shadow-sm gallery-card"
        onClick={() => onOpen(imageData)}
      >
        <div className="gallery-img-wrapper">
          <img
            src={imageData.url}
            className="card-img-top gallery-img"
            alt={imageData.title}
          />
        </div>
        <div className="card-body d-flex flex-column">
        
            
            <p className="card-text mb-1 d-flex align-items-center">
            
            <img
              src={imageData.avatarUrl}
              alt={imageData.author}
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                objectFit: "cover",
                marginRight: 8
              }}
            />

            <b>{imageData.author}</b>
          </p>


            

          <h5 className="card-title">{imageData.title}</h5>
          
          <p className="card-text mb-1 d-flex align-items-center">
            
          </p>


          {imageData.description && (
            <p className="card-text text-truncate">{imageData.description}</p>
          )}

          
          {imageData.collection_name && (
            <p className="card-text mb-1">
              <span class="badge text-bg-primary">{imageData.collection_name}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}



function Feed() {
  const [images, setImages] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const observer = useRef();
  const loadingRef = useRef(false);

  const loadImages = useCallback(() => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setLoading(true);

    const currentPage = Math.floor(images.length / 9);

    axios
      .get(`http://localhost:8080/api/images/full?page=${currentPage}&size=9`)
      .then(res => {
        const newData = res.data.content || res.data;
        const withLikes = newData.map(img => ({
          ...img,
          likes: img.likes ?? Math.floor(Math.random() * 100)
        }));

        setImages(prev => [...prev, ...withLikes]);

        if (res.data.last !== undefined) {
          setHasMore(!res.data.last);
        } else {
          setHasMore(newData.length === 9);
        }
      })
      .catch(err => console.error("Ошибка при загрузке изображений", err))
      .finally(() => {
        setLoading(false);
        loadingRef.current = false;
      });
  }, [images.length, hasMore]);

  useEffect(() => {
    loadImages();
  }, []); // первый вызов

const lastElementRef = useCallback(
  (node) => {
    if (loadingRef.current) return;
    if (observer.current) observer.current.disconnect();

    let timeoutId = null;

    observer.current = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;

        // Только когда действительно в зоне видимости и не грузим
        if (entry.isIntersecting && hasMore && !loadingRef.current) {
          loadingRef.current = true; // блокируем повторы
          
          clearTimeout(timeoutId);
          timeoutId = setTimeout(async () => {
            await loadImages();
            loadingRef.current = false; // разблокируем
          }, 300); // 👈 дебаунс 0.3с
        }
      },
      { rootMargin: "150px" } // запас по высоте
    );

    if (node) observer.current.observe(node);
  },
  [hasMore, loadImages]
);

  const filteredImages = images.filter(img => {
    const q = search.toLowerCase();
    return (
      img.title?.toLowerCase().includes(q) ||
      img.description?.toLowerCase().includes(q) ||
      img.author?.toLowerCase().includes(q) ||
      img.collection_name?.toLowerCase().includes(q)
    );
  });

  const sortedImages = [...filteredImages].sort((a, b) => {
    if (sort === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
    if (sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    if (sort === "likes") return b.likes - a.likes;
    return 0;
  });

  return (
    <div className="container-md mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0">Лента публикаций</h1>
        <div className="d-flex gap-2 w-50">
          <input
            type="text"
            className="form-control"
            placeholder="Поиск..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="newest">Сначала новые</option>
            <option value="oldest">Сначала старые</option>
            <option value="likes">По лайкам</option>
          </select>
        </div>
      </div>

      {sortedImages.length === 0 ? (
        <p className="text-center">Ничего не найдено</p>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">
          {sortedImages.map((img, idx) => {
            const isLast = idx === sortedImages.length - 1;
            return (
              <div
                key={`${img.id}-${idx}`}
                ref={isLast ? lastElementRef : null}
              >
                <Gallery imageData={img} onOpen={setSelected} />
              </div>
            );
          })}
        </div>
      )}

      {loading && <p className="text-center mt-3">Загрузка...</p>}
      {!hasMore && <p className="text-center mt-3 text-muted">Больше публикаций нет</p>}

      {selected && (
        <ImageModal image={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

export default Feed;
