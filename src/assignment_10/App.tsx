
import { useEffect, useState } from "react";
import "./movie.css";

interface Movie {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
  Type: string;
}

interface Rating {
  Source: string;
  Value: string;
}

interface MovieDetails extends Movie {
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  imdbRating: string;
  imdbVotes: string;
  Ratings: Rating[];
}

interface SearchResponse {
  Search?: Movie[];
  totalResults?: string;
  Response: string;
  Error?: string;
}

interface DetailsResponse extends MovieDetails {
  Response: string;
  Error?: string;
}

const API_URL = "https://www.omdbapi.com/";

const POSTER_FALLBACK =
  "https://placehold.co/300x450/172554/ffffff?text=No+Poster";

function App() {
  const [apiKey, setApiKey] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedMovie, setSelectedMovie] =
    useState<MovieDetails | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  const [favorites, setFavorites] = useState<Movie[]>(() => {
    try {
      const saved = localStorage.getItem("movieFavorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showFavorites, setShowFavorites] = useState(false);

  // Save favorites in LocalStorage
  useEffect(() => {
    localStorage.setItem(
      "movieFavorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // Debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Search movies from OMDb API
  useEffect(() => {
    if (!apiKey.trim() || debouncedSearch.length < 2) {
      setMovies([]);
      setTotalResults(0);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchMovies = async () => {
      setLoading(true);
      setError("");
      setSelectedMovie(null);
      setShowFavorites(false);

      try {
        const params = new URLSearchParams({
          apikey: apiKey.trim(),
          s: debouncedSearch,
          page: String(page),
          type: "movie"
        });

       const response = await fetch(`${API_URL}?${params.toString()}`, {
  signal: controller.signal
});

const data: SearchResponse = await response.json();

console.log("OMDb Status:", response.status);
console.log("OMDb Response:", data);

        if (data.Response === "True") {
          setMovies(data.Search || []);
          setTotalResults(Number(data.totalResults || 0));
        } else {
          setMovies([]);
          setTotalResults(0);
          setError(data.Error || "No movies found.");
        }
            } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        console.error("Movie API Error:", err);

        setMovies([]);
        setError(
          err instanceof Error ? err.message : "Unable to fetch movies."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMovies();

    return () => controller.abort();
  }, [apiKey, debouncedSearch, page]);

  // Get movie details
  const getMovieDetails = async (id: string) => {
    setDetailsLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        apikey: apiKey.trim(),
        i: id,
        plot: "full"
      });

      const response = await fetch(
        `${API_URL}?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error("Unable to load details.");
      }

      const data: DetailsResponse = await response.json();

      if (data.Response === "True") {
        setSelectedMovie(data);
      } else {
        setError(data.Error || "Movie details unavailable.");
      }
    } catch {
      setError("Unable to load movie details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Add or remove favorites
  const toggleFavorite = (movie: Movie) => {
    const exists = favorites.some(
      (item) => item.imdbID === movie.imdbID
    );

    if (exists) {
      setFavorites((previous) =>
        previous.filter(
          (item) => item.imdbID !== movie.imdbID
        )
      );
    } else {
      setFavorites((previous) => [...previous, movie]);
    }
  };

  // Check favorite
  const isFavorite = (id: string) => {
    return favorites.some((item) => item.imdbID === id);
  };

  // Open favorite movies
  const openFavorites = () => {
    setShowFavorites(true);
    setSelectedMovie(null);
    setError("");
  };

  // Select a movie from favorites
  const selectFavorite = (movie: Movie) => {
    setShowFavorites(false);
    getMovieDetails(movie.imdbID);
  };

  // Pagination
  const totalPages = Math.min(
    100,
    Math.ceil(totalResults / 10)
  );

  const changePage = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      setSelectedMovie(null);
      setShowFavorites(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const renderPoster = (poster: string) => {
    return poster !== "N/A" ? poster : POSTER_FALLBACK;
  };

  return (
    <div className="movie-app">

      {/* Header */}
      <header className="movie-header">
        <div className="header-content">
          <div>
            <h1>Movie<span>Verse</span></h1>
            <p>Discover. Explore. Enjoy.</p>
          </div>

          <button
            className="favorites-header"
            onClick={openFavorites}
          >
            ★ Favorites ({favorites.length})
          </button>
        </div>
        <small>Samadrita 2275</small>
      </header>

      <main className="movie-container">

        {/* API Key */}
        <section className="api-section">
          <label>OMDb API Key</label>

          <input
            type="password"
            placeholder="Enter your OMDb API key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />

          <p>Enter your API key to start searching movies.</p>
        </section>

        {/* Search */}
        <section className="search-section">
          <h2>Find Your Movie</h2>

          <input
            type="search"
            placeholder="Search movie by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <p>
            Search automatically starts after you stop typing.
          </p>
        </section>

        {/* Loading and Errors */}
        {(loading || detailsLoading) && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading movies...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Movie Details */}
        {selectedMovie && (
          <section className="details-section">

            <button
              className="back-button"
              onClick={() => setSelectedMovie(null)}
            >
              ← Back to Movies
            </button>

            <div className="details-content">

              <img
                src={renderPoster(selectedMovie.Poster)}
                alt={selectedMovie.Title}
                onError={(e) => {
                  e.currentTarget.src = POSTER_FALLBACK;
                }}
              />

              <div className="details-info">

                <h2>{selectedMovie.Title}</h2>

                <div className="rating-box">
                  ⭐ IMDb Rating: {selectedMovie.imdbRating}
                </div>

                <p><b>Year:</b> {selectedMovie.Year}</p>
                <p><b>Rated:</b> {selectedMovie.Rated}</p>
                <p><b>Released:</b> {selectedMovie.Released}</p>
                <p><b>Runtime:</b> {selectedMovie.Runtime}</p>
                <p><b>Genre:</b> {selectedMovie.Genre}</p>
                <p><b>Director:</b> {selectedMovie.Director}</p>
                <p><b>Writer:</b> {selectedMovie.Writer}</p>
                <p><b>Actors:</b> {selectedMovie.Actors}</p>
                <p><b>Language:</b> {selectedMovie.Language}</p>
                <p><b>Country:</b> {selectedMovie.Country}</p>
                <p><b>Awards:</b> {selectedMovie.Awards}</p>

                <h3>Plot</h3>
                <p>{selectedMovie.Plot}</p>

                <h3>Ratings</h3>

                {selectedMovie.Ratings?.length > 0 ? (
                  selectedMovie.Ratings.map((rating) => (
                    <p key={rating.Source}>
                      <b>{rating.Source}:</b> {rating.Value}
                    </p>
                  ))
                ) : (
                  <p>Ratings not available.</p>
                )}

                <button
                  className="favorite-button"
                  onClick={() => toggleFavorite(selectedMovie)}
                >
                  {isFavorite(selectedMovie.imdbID)
                    ? "★ Remove from Favorites"
                    : "☆ Add to Favorites"}
                </button>

              </div>
            </div>
          </section>
        )}

        {/* Favorites */}
        {showFavorites && (
          <section className="results-section">
            <div className="section-heading">
              <h2>My Favorite Movies</h2>

              <button
                className="back-button"
                onClick={() => setShowFavorites(false)}
              >
                Back to Search
              </button>
            </div>

            {favorites.length === 0 ? (
              <p className="empty-message">
                You have not added any favorite movies yet.
              </p>
            ) : (
              <div className="movie-grid">
                {favorites.map((movie) => (
                  <div className="movie-card" key={movie.imdbID}>
                    <img
                      src={renderPoster(movie.Poster)}
                      alt={movie.Title}
                      onError={(e) => {
                        e.currentTarget.src = POSTER_FALLBACK;
                      }}
                    />

                    <div className="movie-info">
                      <h3>{movie.Title}</h3>
                      <p>{movie.Year}</p>

                      <button
                        onClick={() => selectFavorite(movie)}
                      >
                        View Details
                      </button>

                      <button
                        className="remove-button"
                        onClick={() => toggleFavorite(movie)}
                      >
                        Remove Favorite
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Search Results */}
        {!selectedMovie && !showFavorites && (
          <section className="results-section">

            <div className="section-heading">
              <h2>Search Results</h2>

              {totalResults > 0 && (
                <span>{totalResults} movies found</span>
              )}
            </div>

            {!loading && movies.length === 0 && !error && (
              <p className="empty-message">
                {debouncedSearch.length < 2
                  ? "Enter at least two characters to search."
                  : "No movies found."}
              </p>
            )}

            <div className="movie-grid">
              {movies.map((movie) => (
                <div className="movie-card" key={movie.imdbID}>

                  <img
                    src={renderPoster(movie.Poster)}
                    alt={movie.Title}
                    onError={(e) => {
                      e.currentTarget.src = POSTER_FALLBACK;
                    }}
                  />

                  <div className="movie-info">
                    <h3>{movie.Title}</h3>

                    <p>{movie.Year}</p>

                    <button
                      onClick={() => getMovieDetails(movie.imdbID)}
                      disabled={!apiKey.trim()}
                    >
                      View Details
                    </button>

                    <button
                      className="favorite-button"
                      onClick={() => toggleFavorite(movie)}
                    >
                      {isFavorite(movie.imdbID)
                        ? "★ Remove Favorite"
                        : "☆ Add Favorite"}
                    </button>
                  </div>

                </div>
              ))}
            </div>

            {/* Pagination */}
            {movies.length > 0 && (
              <div className="pagination">

                <button
                  disabled={page === 1 || loading}
                  onClick={() => changePage(page - 1)}
                >
                  ← Previous
                </button>

                <span>
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page >= totalPages || loading}
                  onClick={() => changePage(page + 1)}
                >
                  Next →
                </button>

              </div>
            )}

          </section>
        )}

      </main>

      <footer>
        <p>MovieVerse | React Assignment 10</p>
        <p>Created by Samadrita 2275</p>
      </footer>

    </div>
  );
}

export default App;
