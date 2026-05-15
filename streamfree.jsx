import { useState, useEffect, useRef, useCallback } from "react";

const API_KEY = "ce576a30e4msh6eee5141e439948p14d767jsn3218fdc91ed0";
const API_HOST = "cinestream-api.p.rapidapi.com";
const BASE = "https://cinestream-api.p.rapidapi.com";

const headers = {
  "x-rapidapi-key": API_KEY,
  "x-rapidapi-host": API_HOST,
};

async function apiFetch(path) {
  const res = await fetch(`${BASE}${path}`, { headers });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

function Skeleton({ w = "100%", h = 115, r = 8 }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: r, flexShrink: 0,
      background: "linear-gradient(90deg,#1a1a1a 25%,#2a2a2a 50%,#1a1a1a 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.4s infinite",
    }} />
  );
}

function MovieCard({ movie, onClick }) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const poster = movie.poster_path && !imgErr
    ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
    : null;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onClick(movie)}
      style={{
        position: "relative", borderRadius: 8, overflow: "hidden",
        cursor: "pointer", flexShrink: 0, width: 160, height: 240,
        background: poster ? `url(${poster}) center/cover no-repeat` : "#1e1e2e",
        border: hovered ? "2px solid #e50914" : "2px solid transparent",
        transform: hovered ? "scale(1.07) translateY(-4px)" : "scale(1)",
        transition: "all 0.25s cubic-bezier(.4,0,.2,1)",
        boxShadow: hovered ? "0 16px 40px #e5091455" : "0 2px 8px #0006",
        zIndex: hovered ? 10 : 1,
      }}
    >
      {!poster && (
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100%", fontSize:48 }}>🎬</div>
      )}
      {movie.poster_path && (
        <img src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`} alt=""
          onError={() => setImgErr(true)} style={{ display:"none" }} />
      )}
      <div style={{
        position:"absolute", inset:0,
        background: hovered
          ? "linear-gradient(to top,#000f 0%,#000a 50%,#0003 100%)"
          : "linear-gradient(to top,#000c 0%,#0002 70%,transparent 100%)",
        transition:"background 0.25s",
        display:"flex", flexDirection:"column", justifyContent:"flex-end",
        padding:"10px 10px 12px",
      }}>
        <div style={{
          fontFamily:"'Bebas Neue',sans-serif", fontSize:13, color:"#fff",
          letterSpacing:0.5, lineHeight:1.3,
          display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden",
        }}>{movie.title || movie.name}</div>
        <div style={{ display:"flex", gap:5, alignItems:"center", marginTop:5 }}>
          {movie.vote_average > 0 && (
            <span style={{ color:"#fbbf24", fontSize:10, fontWeight:700 }}>★ {movie.vote_average?.toFixed(1)}</span>
          )}
          {movie.release_date && (
            <span style={{ color:"#888", fontSize:10 }}>{movie.release_date.slice(0,4)}</span>
          )}
        </div>
      </div>
    </div>
  );
}

function Modal({ movie, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    if (!movie) return;
    setLoading(true); setDetails(null); setPlaying(false);
    apiFetch(`/movie/${movie.id}`)
      .then(d => setDetails(d))
      .catch(() => setDetails(null))
      .finally(() => setLoading(false));
  }, [movie]);

  if (!movie) return null;

  const backdrop = (details?.backdrop_path || movie.backdrop_path)
    ? `https://image.tmdb.org/t/p/w1280${details?.backdrop_path || movie.backdrop_path}`
    : null;
  const embedUrl = details?.embed_url || details?.player_url || null;
  const genres = details?.genres?.map(g => g.name).join(" · ") || "";
  const runtime = details?.runtime ? `${Math.floor(details.runtime/60)}h ${details.runtime%60}m` : "";
  const year = (details?.release_date || movie.release_date || "").slice(0,4);
  const overview = details?.overview || movie.overview || "No description available.";

  return (
    <div onClick={onClose} style={{
      position:"fixed", inset:0, background:"#000d", zIndex:1000,
      display:"flex", alignItems:"center", justifyContent:"center",
      animation:"fadeIn .2s ease", padding:16,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background:"#141414", borderRadius:16,
        width:"min(780px,100%)", maxHeight:"90vh", overflowY:"auto",
        boxShadow:"0 30px 80px #000b, 0 0 0 1px #e5091433",
        animation:"slideUp .3s cubic-bezier(.4,0,.2,1)",
      }}>
        {/* Hero / Player */}
        <div style={{
          position:"relative",
          height: playing ? 420 : 300,
          background: backdrop ? `url(${backdrop}) center/cover no-repeat` : "#1a1a1a",
          transition:"height .4s cubic-bezier(.4,0,.2,1)",
          overflow:"hidden",
        }}>
          {playing && embedUrl ? (
            <iframe src={embedUrl} style={{ width:"100%", height:"100%", border:"none" }}
              allowFullScreen allow="autoplay; fullscreen" title={movie.title} />
          ) : playing && !embedUrl ? (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", color:"#888", gap:12 }}>
              <div style={{ fontSize:40 }}>📡</div>
              <div style={{ fontSize:14 }}>No stream available for this title</div>
              <button onClick={() => setPlaying(false)} style={{
                background:"#333", color:"#fff", border:"none", borderRadius:6,
                padding:"8px 18px", cursor:"pointer", fontSize:13,
              }}>← Back</button>
            </div>
          ) : (
            <>
              <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top,#141414 0%,#0007 50%,transparent 100%)" }} />
              {loading ? (
                <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <div style={{ width:40, height:40, border:"3px solid #333", borderTopColor:"#e50914", borderRadius:"50%", animation:"spin .8s linear infinite" }} />
                </div>
              ) : (
                <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <button onClick={() => setPlaying(true)} style={{
                    width:64, height:64, borderRadius:"50%", background:"#e50914",
                    border:"none", color:"#fff", fontSize:24, cursor:"pointer",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    boxShadow:"0 0 0 10px #e5091422", transition:"transform .2s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.transform="scale(1.1)"}
                    onMouseLeave={e => e.currentTarget.style.transform="scale(1)"}
                  >▶</button>
                </div>
              )}
            </>
          )}
          <button onClick={onClose} style={{
            position:"absolute", top:14, right:14, background:"#0009",
            border:"none", color:"#fff", borderRadius:"50%", width:34, height:34,
            fontSize:16, cursor:"pointer", backdropFilter:"blur(4px)",
            display:"flex", alignItems:"center", justifyContent:"center", zIndex:10,
          }}>✕</button>
        </div>

        {/* Info */}
        <div style={{ padding:"20px 28px 28px" }}>
          {loading ? (
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              <Skeleton h={32} w="60%" /><Skeleton h={16} w="40%" />
              <Skeleton h={14} w="100%" /><Skeleton h={14} w="85%" />
            </div>
          ) : (
            <>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:32, color:"#fff", letterSpacing:2, marginBottom:8 }}>
                {details?.title || movie.title || movie.name}
              </div>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:12, flexWrap:"wrap" }}>
                {details?.vote_average > 0 && <span style={{ color:"#fbbf24", fontWeight:700, fontSize:13 }}>★ {details.vote_average.toFixed(1)}/10</span>}
                {year && <span style={{ color:"#888", fontSize:13 }}>{year}</span>}
                {runtime && <span style={{ color:"#888", fontSize:13 }}>{runtime}</span>}
                {genres && <span style={{ color:"#aaa", fontSize:12, background:"#222", padding:"2px 8px", borderRadius:4 }}>{genres}</span>}
              </div>
              {details?.tagline && (
                <p style={{ color:"#e50914", fontSize:13, fontStyle:"italic", marginBottom:10 }}>"{details.tagline}"</p>
              )}
              <p style={{ color:"#bbb", fontSize:14, lineHeight:1.75, marginBottom:20 }}>{overview}</p>
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => setPlaying(true)} style={{
                  display:"flex", alignItems:"center", gap:8,
                  background:"#e50914", color:"#fff", border:"none",
                  borderRadius:6, padding:"10px 24px", fontWeight:700, fontSize:15, cursor:"pointer",
                }}>▶ Watch Now</button>
                <button style={{
                  background:"#222", color:"#fff", border:"1px solid #444",
                  borderRadius:6, padding:"10px 18px", fontWeight:600, fontSize:14, cursor:"pointer",
                }}>＋ My List</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ title, movies, loading, onSelect }) {
  return (
    <div style={{ marginBottom:36 }}>
      <div style={{ padding:"0 40px", fontFamily:"'Bebas Neue',sans-serif", fontSize:20, letterSpacing:2, color:"#ddd", marginBottom:14 }}>{title}</div>
      <div style={{ display:"flex", gap:10, padding:"8px 40px", overflowX:"auto", scrollbarWidth:"thin" }}>
        {loading
          ? Array(6).fill(0).map((_,i) => <Skeleton key={i} w={160} h={240} />)
          : movies.map(m => <MovieCard key={m.id} movie={m} onClick={onSelect} />)
        }
      </div>
    </div>
  );
}

export default function StreamFree() {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [genres, setGenres] = useState([]);
  const [activeGenre, setActiveGenre] = useState(null);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [genreMovies, setGenreMovies] = useState([]);
  const [rowLoading, setRowLoading] = useState({ popular:true, topRated:true, upcoming:true });
  const [featured, setFeatured] = useState(null);
  const [apiError, setApiError] = useState(false);
  const searchTimer = useRef(null);

  useEffect(() => {
    apiFetch("/genre/movie/list").then(d => setGenres(d.genres||[])).catch(()=>{});
  }, []);

  useEffect(() => {
    apiFetch("/movie/popular")
      .then(d => { const r=d.results||[]; setPopular(r); if(r[0]) setFeatured(r[0]); })
      .catch(() => setApiError(true))
      .finally(() => setRowLoading(p=>({...p,popular:false})));
  }, []);

  useEffect(() => {
    apiFetch("/movie/top_rated")
      .then(d => setTopRated(d.results||[]))
      .catch(()=>{})
      .finally(() => setRowLoading(p=>({...p,topRated:false})));
  }, []);

  useEffect(() => {
    apiFetch("/movie/upcoming")
      .then(d => setUpcoming(d.results||[]))
      .catch(()=>{})
      .finally(() => setRowLoading(p=>({...p,upcoming:false})));
  }, []);

  useEffect(() => {
    if (!activeGenre) { setGenreMovies([]); return; }
    apiFetch(`/discover/movie?with_genres=${activeGenre}`)
      .then(d => setGenreMovies(d.results||[]))
      .catch(()=>setGenreMovies([]));
  }, [activeGenre]);

  const handleSearch = useCallback((val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    if (!val.trim()) { setSearchResults(null); return; }
    setSearchLoading(true);
    searchTimer.current = setTimeout(() => {
      apiFetch(`/search/movie?query=${encodeURIComponent(val)}`)
        .then(d => setSearchResults(d.results||[]))
        .catch(()=>setSearchResults([]))
        .finally(()=>setSearchLoading(false));
    }, 400);
  }, []);

  const backdrop = featured?.backdrop_path
    ? `https://image.tmdb.org/t/p/original${featured.backdrop_path}`
    : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Lato:wght@300;400;700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{height:4px;width:4px;background:#111}
        ::-webkit-scrollbar-thumb{background:#333;border-radius:4px}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes slideUp{from{transform:translateY(30px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes heroFade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        @keyframes spin{to{transform:rotate(360deg)}}
      `}</style>
      <div style={{ fontFamily:"'Lato',sans-serif", background:"#0d0d0d", minHeight:"100vh", color:"#fff" }}>

        {/* NAV */}
        <nav style={{
          position:"sticky", top:0, zIndex:100,
          display:"flex", alignItems:"center", gap:20,
          padding:"0 40px", height:64,
          background:"linear-gradient(to bottom,#000 70%,transparent)",
          backdropFilter:"blur(10px)",
        }}>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:"#e50914", letterSpacing:3, flexShrink:0 }}>STREAMFREE</div>
          <div style={{ display:"flex", gap:18, fontSize:13, color:"#ccc", flexShrink:0 }}>
            {["Home","Movies","TV Shows","My List"].map(l=>(
              <span key={l} style={{ cursor:"pointer", transition:"color .2s" }}
                onMouseEnter={e=>e.target.style.color="#fff"}
                onMouseLeave={e=>e.target.style.color="#ccc"}>{l}</span>
            ))}
          </div>
          <div style={{ flex:1 }} />
          <div style={{
            display:"flex", alignItems:"center", gap:8,
            background:"#1a1a1a", border:"1px solid #2a2a2a",
            borderRadius:8, padding:"6px 14px",
          }}>
            <span style={{ color:"#666", fontSize:13 }}>🔍</span>
            <input value={search} onChange={e=>handleSearch(e.target.value)}
              placeholder="Search movies…"
              style={{ background:"none", border:"none", outline:"none", color:"#fff", fontSize:13, width:170 }}
            />
          </div>
        </nav>

        {/* GENRE PILLS */}
        {genres.length>0 && !search && (
          <div style={{ display:"flex", gap:8, padding:"12px 40px", overflowX:"auto", scrollbarWidth:"none" }}>
            <button onClick={()=>setActiveGenre(null)} style={{
              background:!activeGenre?"#e50914":"#1e1e1e", color:"#fff",
              border:"none", borderRadius:20, padding:"5px 14px",
              fontSize:12, fontWeight:700, cursor:"pointer", flexShrink:0, transition:"background .2s",
            }}>All</button>
            {genres.map(g=>(
              <button key={g.id} onClick={()=>setActiveGenre(g.id===activeGenre?null:g.id)} style={{
                background:activeGenre===g.id?"#e50914":"#1e1e1e", color:"#fff",
                border:"none", borderRadius:20, padding:"5px 14px",
                fontSize:12, fontWeight:600, cursor:"pointer", flexShrink:0, transition:"background .2s",
              }}>{g.name}</button>
            ))}
          </div>
        )}

        {/* API ERROR */}
        {apiError && !search && (
          <div style={{ textAlign:"center", padding:"60px 20px", color:"#888" }}>
            <div style={{ fontSize:48, marginBottom:16 }}>⚠️</div>
            <div style={{ fontSize:18, marginBottom:8, color:"#aaa" }}>Couldn't reach CineStream API</div>
            <div style={{ fontSize:13 }}>The RapidAPI key may be rate-limited. Please try again shortly.</div>
          </div>
        )}

        {/* SEARCH RESULTS */}
        {search && (
          <div style={{ padding:"20px 40px" }}>
            <div style={{ fontSize:18, fontWeight:700, marginBottom:16, color:"#eee" }}>
              {searchLoading ? "Searching…" : `${searchResults?.length??0} results for "${search}"`}
            </div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:10 }}>
              {searchLoading
                ? Array(8).fill(0).map((_,i)=><Skeleton key={i} w={160} h={240} />)
                : searchResults?.length===0
                ? <div style={{ color:"#888" }}>No movies found.</div>
                : searchResults?.map(m=><MovieCard key={m.id} movie={m} onClick={setSelected} />)
              }
            </div>
          </div>
        )}

        {/* MAIN CONTENT */}
        {!search && !apiError && (
          <>
            {/* HERO */}
            {featured && (
              <div style={{
                position:"relative", height:540,
                background:backdrop?`url(${backdrop}) center/cover no-repeat`:"#1a1a1a",
                display:"flex", alignItems:"flex-end", padding:"0 40px 56px",
              }}>
                <div style={{ position:"absolute", inset:0, background:"linear-gradient(to right,#000d 0%,#0005 60%,transparent 100%)" }} />
                <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top,#0d0d0d 0%,transparent 50%)" }} />
                <div style={{ position:"relative", maxWidth:540, animation:"heroFade 0.9s ease" }}>
                  <div style={{ fontSize:10, fontWeight:900, letterSpacing:4, color:"#e50914", textTransform:"uppercase", marginBottom:10 }}>🔥 Featured</div>
                  <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:60, lineHeight:1, marginBottom:14, color:"#fff", letterSpacing:2 }}>
                    {featured.title||featured.name}
                  </h1>
                  <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:14 }}>
                    {featured.vote_average>0 && <span style={{ color:"#fbbf24", fontWeight:700 }}>★ {featured.vote_average?.toFixed(1)}</span>}
                    <span style={{ color:"#aaa", fontSize:14 }}>{featured.release_date?.slice(0,4)}</span>
                  </div>
                  <p style={{ color:"#ccc", fontSize:14, lineHeight:1.75, marginBottom:24, display:"-webkit-box", WebkitLineClamp:3, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
                    {featured.overview}
                  </p>
                  <div style={{ display:"flex", gap:12 }}>
                    <button onClick={()=>setSelected(featured)} style={{
                      display:"flex", alignItems:"center", gap:8,
                      background:"#fff", color:"#000", border:"none",
                      borderRadius:6, padding:"12px 28px", fontWeight:900, fontSize:15, cursor:"pointer",
                    }}>▶ Play</button>
                    <button onClick={()=>setSelected(featured)} style={{
                      display:"flex", alignItems:"center", gap:8,
                      background:"#ffffff22", color:"#fff", border:"none",
                      borderRadius:6, padding:"12px 22px", fontWeight:700, fontSize:14, cursor:"pointer",
                      backdropFilter:"blur(6px)",
                    }}>ℹ More Info</button>
                  </div>
                </div>
              </div>
            )}

            {/* GENRE ROW */}
            {activeGenre && genreMovies.length>0 && (
              <Row
                title={`${genres.find(g=>g.id===activeGenre)?.name||"Genre"} Movies`}
                movies={genreMovies} loading={false} onSelect={setSelected}
              />
            )}

            {/* ROWS */}
            <div style={{ paddingTop:24 }}>
              <Row title="🔥 Popular Now" movies={popular} loading={rowLoading.popular} onSelect={setSelected} />
              <Row title="⭐ Top Rated" movies={topRated} loading={rowLoading.topRated} onSelect={setSelected} />
              <Row title="🎬 Coming Soon" movies={upcoming} loading={rowLoading.upcoming} onSelect={setSelected} />
            </div>
          </>
        )}

        <footer style={{ textAlign:"center", padding:"30px", color:"#2a2a2a", fontSize:12, borderTop:"1px solid #1a1a1a", marginTop:20 }}>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, letterSpacing:3, marginBottom:6 }}>STREAMFREE</div>
          Powered by CineStream API via RapidAPI · Subscription-free · Built with React
        </footer>
      </div>

      {selected && <Modal movie={selected} onClose={()=>setSelected(null)} />}
    </>
  );
}
